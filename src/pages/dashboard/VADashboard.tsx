import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ChevronRight, FileText } from 'lucide-react'
import { useEffect, useState } from 'react'
import TaskDetailModal from '../../features/task-management/components/modals/task-management-detail-modal'
import { useCreateTask, useTaskCounts, useTasks } from '../../features/task-management/hooks/task-management-hooks'
import { Task } from '../../features/task-management/schemas/task-management.schema'
import createNewTaskIcon from '/assets/images/create-new-task.png'
import reportIssueIcon from '/assets/images/report-issue.png'
import viewAllTasksIcon from '/assets/images/view-all-tasks.png'

export default function VADashboard() {
    const [selectedTask, setSelectedTask] = useState<Task | undefined>()
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

    // Get all tasks for the current VA
    const { data: tasksData, isLoading } = useTasks({
        status: undefined,
        priority: undefined,
        assignedTo: undefined, // Will be filtered by current VA user
        page: 1,
        limit: 50
    })

    const { data: countsData } = useTaskCounts()
    const createTaskMutation = useCreateTask()

    const tasks = tasksData?.data || []

    // Pagination for Recent Tasks (responsive page size)
    const [pageIndex, setPageIndex] = useState(0)
    const [pageSize, setPageSize] = useState(4)

    // Mobile card navigation (single card at a time)
    const [mobileCardIndex, setMobileCardIndex] = useState(0)
    const [isMobile, setIsMobile] = useState(false)

    const computePageSize = () => {
        const w = typeof window !== 'undefined' ? window.innerWidth : 1024
        // Tailwind breakpoints: md=768, lg=1024, xl=1280, 2xl=1536
        if (w >= 1536) return 5 // 2xl
        if (w >= 1280) return 3 // xl (large desktops)
        if (w >= 1024) return 3 // lg (iPad Pro, Next Hub - 3 columns)
        if (w >= 768) return 2 // md (tablets - 2 columns)
        return 2 // sm and below
    }

    useEffect(() => {
        const update = () => {
            setPageSize(computePageSize())
            setIsMobile(typeof window !== 'undefined' && window.innerWidth < 768)
        }
        update()
        window.addEventListener('resize', update)
        return () => window.removeEventListener('resize', update)
    }, [])

    useEffect(() => {
        // Clamp page index when tasks or page size changes
        const pages = Math.max(1, Math.ceil(tasks.length / pageSize))
        setPageIndex((p) => Math.min(p, pages - 1))
        // Reset mobile card index when tasks change
        setMobileCardIndex(0)
    }, [tasks.length, pageSize])

    const totalPages = Math.max(1, Math.ceil(tasks.length / pageSize))
    const start = pageIndex * pageSize
    const pagedTasks = tasks.slice(start, start + pageSize)

    // Mobile navigation handlers
    const handleMobilePrevious = () => {
        setMobileCardIndex((prev) => Math.max(0, prev - 1))
    }

    const handleMobileNext = () => {
        setMobileCardIndex((prev) => Math.min(tasks.length - 1, prev + 1))
    }

    // Desktop navigation handlers
    const handleDesktopPrevious = () => {
        setPageIndex((p) => Math.max(0, p - 1))
    }

    const handleDesktopNext = () => {
        setPageIndex((p) => Math.min(totalPages - 1, p + 1))
    }

    // Mobile tasks (show 2 cards starting from mobileCardIndex)
    const mobilePagedTasks = tasks.slice(mobileCardIndex, mobileCardIndex + 2)

    // Responsive navigation handlers
    const handlePrevious = () => {
        if (isMobile) {
            handleMobilePrevious()
        } else {
            handleDesktopPrevious()
        }
    }

    const handleNext = () => {
        if (isMobile) {
            handleMobileNext()
        } else {
            handleDesktopNext()
        }
    }

    // Get disabled states for navigation buttons
    const isPreviousDisabled = () => {
        return isMobile ? mobileCardIndex === 0 : pageIndex === 0
    }

    const isNextDisabled = () => {
        return isMobile ? mobileCardIndex >= tasks.length - 1 : pageIndex >= totalPages - 1
    }

    const handleCreateTask = () => {
        setSelectedTask(undefined)
        setIsCreateModalOpen(true)
    }

    const handleTaskClick = (task: Task) => {
        setSelectedTask(task)
    }

    const handleCloseModal = () => {
        setSelectedTask(undefined)
        setIsCreateModalOpen(false)
    }

    const handleSubmitTask = (data: Omit<Task, 'id'>) => {
        if (selectedTask && selectedTask.id) {
            // Update existing task logic would go here
            console.log('Updating task:', selectedTask.id, data)
        } else {
            createTaskMutation.mutate(data, {
                onSuccess: () => {
                    setSelectedTask(undefined)
                    setIsCreateModalOpen(false)
                }
            })
        }
    }

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'high':
                return 'bg-[#DA2323] text-white'
            case 'urgent':
                return 'bg-green-600 text-white'
            case 'medium':
                return 'bg-[#0051FE] text-white'
            case 'low':
                return 'bg-[#9F16FA] text-white'
            default:
                return 'bg-gray-100 text-gray-800'
        }
    }

    const formatDate = (dateString: string) => {
        const date = new Date(dateString)
        return date.toLocaleDateString('en-US', {
            month: '2-digit',
            day: '2-digit',
            year: 'numeric'
        })
    }

    return (
        <div className="min-h-screen bg-gray-50 lg:p-3">
            <div className="mx-auto">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-8 gap-4">
                    <div>
                        <h1 className="lg:text-[30px] text-[24px] font-bold text-[#000000] mb-[8px]">VA Dashboard</h1>
                        <p className="text-[#6B7280] text-sm font-regular ">
                            Manage tasks and support operations efficiently
                        </p>
                    </div>
                    <Button
                        onClick={handleCreateTask}
                        className="bg-[#0051FE] hover:bg-blue-700 rounded-[8px] mt-[20px] lg:mt-0 text-white px-6 py-3 text-sm font-bold w-[125px] h-[41px]"
                    >
                        + New Task
                    </Button>
                </div>

                {/* Stats Cards */}
                <div className="grid lg:grid-cols-3 grid-cols-2 gap-[13px] mb-[30px]">
                    {/* Active Tasks */}
                    <div className="bg-[#FFFFFF] rounded-[12px] p-6 shadow-sm h-[150px] border-none">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-black text-sm font-semibold">Active Tasks</h3>
                        </div>
                        <div className="flex">
                            <div className="w-12 h-12 rounded-lg flex items-center justify-center mr-[12px]">
                                <img
                                    src="../assets/images/card-image.png"
                                    alt=""
                                    className="lg:w-[36px] lg:h-[36px] w-[32px] h-[32px]"
                                />
                            </div>
                            <div>
                                <div className="text-[32px] font-bold text-[#000000]">
                                    {(countsData?.data.todo || 0) + (countsData?.data.in_progress || 0)}
                                </div>
                                <div className="text-xs font-medium whitespace-nowrap text-[#6B7280]">
                                    Tasks in Progress
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Pending Review */}
                    <div className="bg-[#FFFFFF] rounded-[12px] p-6 shadow-sm h-[150px] border-none">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-black text-sm font-semibold">Pending Review</h3>
                        </div>
                        <div className="flex">
                            <div className="w-12 h-12 rounded-lg flex items-center justify-center mr-[12px]">
                                <img
                                    src="../assets/images/pending-review.png"
                                    alt=""
                                    className="lg:w-[36px] lg:h-[36px] w-[32px] h-[32px]"
                                />
                            </div>
                            <div>
                                <div className="text-[32px] font-bold text-[#000000]">
                                    {countsData?.data.completed || 0}
                                </div>
                                <div className="text-xs font-medium whitespace-nowrap text-[#6B7280]">
                                    Awaiting Approval
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Overdue */}
                    <div className="bg-[#FFFFFF] rounded-[12px] p-6 shadow-sm h-[150px] border-none">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-black text-sm font-semibold">Overdue</h3>
                        </div>

                        <div className="flex">
                            <div className="w-12 h-12 rounded-lg flex items-center justify-center mr-[12px]">
                                <img
                                    src="../assets/images/overdue.png"
                                    alt=""
                                    className="lg:w-[36px] lg:h-[36px] w-[32px] h-[32px]"
                                />
                            </div>
                            <div>
                                <div className="text-[32px] font-bold text-[#000000]">
                                    {/* Calculate overdue tasks - tasks past due date */}
                                    {
                                        tasks.filter(
                                            (task) =>
                                                task.dueDate &&
                                                new Date(task.dueDate) < new Date() &&
                                                task.status !== 'completed' &&
                                                task.status !== 'cancelled'
                                        ).length
                                    }
                                </div>
                                <div className="text-xs font-medium whitespace-nowrap text-[#6B7280]">
                                    Need Attention
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recent Tasks Section */}
                <div className="bg-white rounded-[12px] p-6 shadow-sm border-none mb-8">
                    <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center">
                            <div className="border-[0.95px] rounded-[3.81px] border-[#D1D5DB] mr-2">
                                <img src="../assets/images/Work.svg" alt="" className="w-[18px] h-[18px]" />
                            </div>
                            <h2 className="lg:text-[24px] text-[22px] font-semibold text-[#000000]">Recent Tasks</h2>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="xs"
                                className="rounded-[8px] border-[1px] border-[#DCDDDF]"
                                onClick={handlePrevious}
                                disabled={isPreviousDisabled()}
                            >
                                <ChevronRight className="w-5 h-5 rotate-180 text-[#0051FE]" />
                            </Button>

                            <Button
                                variant="outline"
                                size="xs"
                                className="rounded-[8px] border-[1px] border-[#DCDDDF]"
                                onClick={handleNext}
                                disabled={isNextDisabled()}
                            >
                                <ChevronRight className="w-5 h-5 text-[#0051FE]" />
                            </Button>
                        </div>
                    </div>

                    <p className="text-[#6B7280] text-sm font-regular mb-[16px] ml-7">
                        Your latest assignments and progress
                    </p>

                    {/* Task Cards - Mobile Peek UI */}
                    <div className="md:hidden">
                        <div className="flex gap-[13px] overflow-x-hidden scrollbar-hide pb-2">
                            {mobilePagedTasks.map((task, index) => (
                                <div
                                    key={task.id}
                                    className={`bg-[#F6F7F9] rounded-[7.619px] border-[#D1D5DB] border-[0.95px] p-4 cursor-pointer hover:shadow-md transition-shadow flex-shrink-0 ${
                                        index === 0 ? 'w-[82%]' : 'w-[18%] min-w-[120px]'
                                    }`}
                                    onClick={() => handleTaskClick(task)}
                                >
                                    {/* Priority Badge */}
                                    <div className="flex gap-2 flex-wrap mb-[15.24px]">
                                        <Badge
                                            className={` rounded text-xs font-medium ${getPriorityColor(task.priority)}`}
                                        >
                                            {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                                        </Badge>
                                        <Badge
                                            className={` rounded text-xs font-medium ${
                                                task.status === 'completed'
                                                    ? 'bg-[#D0EEDB] text-[#0B9E59]'
                                                    : task.status === 'in_progress'
                                                      ? 'bg-[#FFECDB] text-[#FA7E16]'
                                                      : task.status === 'todo'
                                                        ? 'bg-[#F9EECE] text-[#B99504]'
                                                        : 'bg-red-100 text-red-800'
                                            }`}
                                        >
                                            {task.status === 'in_progress'
                                                ? 'In Progress'
                                                : task.status === 'todo'
                                                  ? 'To Do'
                                                  : task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                                        </Badge>
                                    </div>

                                    {/* Task Title */}
                                    <h3 className="font-semibold text-[#000000] text-base mb-[7.62px] line-clamp-2">
                                        {task.title}
                                    </h3>

                                    {/* Task Description */}
                                    <p className="text-xs font-regular text-[#6B7280] mb-[15.24px] line-clamp-2">
                                        {task.description || 'No description provided'}
                                    </p>

                                    {/* Due Date */}
                                    <div className="flex flex-col">
                                        <div className="flex">
                                            <img
                                                src="../assets/images/payment-history.png"
                                                alt=""
                                                className="w-[18px] h-[18px] mr-[8px]"
                                            />
                                            <span className="text-base font-bold text-black">
                                                {task.dueDate ? formatDate(task.dueDate) : 'No due date'}
                                            </span>
                                        </div>
                                        <div className="">
                                            <span className="text-xs text-gray-400 ml-7">Due</span>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {/* Empty state if no tasks - Mobile */}
                            {tasks.length === 0 && (
                                <div className="w-full text-center py-12 text-gray-500">
                                    <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                                    <p className="text-lg font-medium mb-2">No recent tasks</p>
                                    <p className="text-sm">Tasks assigned to you will appear here</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Task Cards Grid - Desktop */}
                    <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-5 gap-[13px]">
                        {pagedTasks.map((task) => (
                            <div
                                key={task.id}
                                className="bg-[#F6F7F9] rounded-[7.619px] border-[#D1D5DB] border-[0.95px] p-4 cursor-pointer hover:shadow-md transition-shadow"
                                onClick={() => handleTaskClick(task)}
                            >
                                {/* Priority Badge */}
                                <div className="flex gap-2 flex-wrap mb-[15.24px]">
                                    <Badge
                                        className={` rounded text-xs font-medium ${getPriorityColor(task.priority)}`}
                                    >
                                        {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                                    </Badge>
                                    <Badge
                                        className={` rounded text-xs font-medium ${
                                            task.status === 'completed'
                                                ? 'bg-[#D0EEDB] text-[#0B9E59]'
                                                : task.status === 'in_progress'
                                                  ? 'bg-[#FFECDB] text-[#FA7E16]'
                                                  : task.status === 'todo'
                                                    ? 'bg-[#F9EECE] text-[#B99504]'
                                                    : 'bg-red-100 text-red-800'
                                        }`}
                                    >
                                        {task.status === 'in_progress'
                                            ? 'In Progress'
                                            : task.status === 'todo'
                                              ? 'To Do'
                                              : task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                                    </Badge>
                                </div>

                                {/* Task Title */}
                                <h3 className="font-semibold text-[#000000] text-base mb-[7.62px] line-clamp-2">
                                    {task.title}
                                </h3>

                                {/* Task Description */}
                                <p className="text-xs font-regular text-[#6B7280] mb-[15.24px] line-clamp-2">
                                    {task.description || 'No description provided'}
                                </p>

                                {/* Due Date */}
                                <div className="flex flex-col">
                                    <div className="flex">
                                        <img
                                            src="../assets/images/payment-history.png"
                                            alt=""
                                            className="w-[18px] h-[18px] mr-[8px]"
                                        />
                                        <span className="text-base font-bold text-black">
                                            {task.dueDate ? formatDate(task.dueDate) : 'No due date'}
                                        </span>
                                    </div>
                                    <div className="">
                                        <span className="text-xs text-gray-400 ml-7">Due</span>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Empty state if no tasks - Desktop */}
                        {tasks.length === 0 && (
                            <div className="col-span-full text-center py-12 text-gray-500">
                                <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                                <p className="text-lg font-medium mb-2">No recent tasks</p>
                                <p className="text-sm">Tasks assigned to you will appear here</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white rounded-[12px] p-6 shadow-sm border-none">
                    {/* Mobile & Tablet Layout */}
                    <div className="block xl:hidden">
                        <div className="flex items-center mb-2">
                            <div className="mr-2">
                                <img
                                    src="../assets/images/quick-actions.png"
                                    alt=""
                                    className="w-[22.86px] h-[22.86px]"
                                />
                            </div>
                            <h2 className="2xl:text-[24px] text-[22px] font-semibold text-[#000000]">Quick Actions</h2>
                        </div>
                        <p className="text-[#6B7280] font-regular text-sm mb-[16px] ml-8">Common tasks and shortcuts</p>
                    </div>

                    {/* Desktop Layout */}
                    <div className="hidden xl:flex items-center justify-between">
                        <div className="">
                            <div className="flex items-center mb-2">
                                <div className="mr-2">
                                    <img
                                        src="../assets/images/quick-actions.png"
                                        alt=""
                                        className="w-[22.86px] h-[22.86px]"
                                    />
                                </div>
                                <h2 className="2xl:text-[24px] font-semibold text-[#000000]">Quick Actions</h2>
                            </div>
                            <p className="text-[#6B7280] font-regular 2xl:text-sm xl:text-xs mb-6 ml-8">
                                Common tasks and shortcuts
                            </p>
                        </div>

                        {/* Cards Grid - Desktop Only */}
                        <div className="grid grid-cols-3 gap-4">
                            {/* Create New Task */}
                            <div
                                className="bg-[#DFE9FF] rounded-[8px] border-[1px] p-4 gap-[8px] cursor-pointer hover:bg-blue-200 transition-colors border-[#0051FE]"
                                onClick={handleCreateTask}
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="font-semibold text-sm text-[#000000] mb-2">Create New Task</h3>
                                        <p className="text-xs font-regular text-[#000000]">
                                            Add a new task to your workflow
                                        </p>
                                    </div>
                                    <div className="mb-3">
                                        <img
                                            src={createNewTaskIcon}
                                            alt="Create Task"
                                            className="2xl:w-7 2xl:h-7 ml-4"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* View All Tasks */}
                            <div
                                className="bg-[#FFE3CC] rounded-[8px] border-[1px] p-4  gap-[8px] cursor-pointer hover:bg-orange-200 transition-colors border-[#FA7E16]"
                                onClick={() => (window.location.href = '/dashboard/tasks')}
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="font-semibold text-[#000000] mb-2">View All Tasks</h3>
                                        <p className="text-xs font-regular text-[#000000]">
                                            See your complete task list
                                        </p>
                                    </div>
                                    <div className="mb-3">
                                        <img src={viewAllTasksIcon} alt="View Tasks" className="2xl:w-7 2xl:h-7 ml-4" />
                                    </div>
                                </div>
                            </div>

                            {/* Report Issue */}
                            <div className="bg-[#FFF2CE] rounded-[8px] border-[1px] p-4 gap-[8px] cursor-pointer hover:bg-yellow-200 transition-colors border-[#FABE15]">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="font-semibold text-[#000000] mb-2">Report Issue</h3>
                                        <p className="text-xs font-regular text-[#000000]">
                                            Get help with any problems
                                        </p>
                                    </div>
                                    <div className="mb-3">
                                        <img
                                            src={reportIssueIcon}
                                            alt="Report Issue"
                                            className="2xl:w-7 2xl:h-7 ml-4"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Mobile & Tablet Cards Grid */}
                    <div className="grid grid-cols-1 gap-[10px] xl:hidden">
                        {/* Create New Task */}
                        <div
                            className="bg-[#DFE9FF] rounded-[8px] border-[1px] p-4 gap-[8px] cursor-pointer hover:bg-blue-200 transition-colors border-[#0051FE]"
                            onClick={handleCreateTask}
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="font-semibold text-sm text-[#000000] mb-2">Create New Task</h3>
                                    <p className="text-xs font-regular text-[#000000]">
                                        Add a new task to your workflow
                                    </p>
                                </div>
                                <div className="mb-3">
                                    <img src={createNewTaskIcon} alt="Create Task" className="2xl:w-7 2xl:h-7 ml-4" />
                                </div>
                            </div>
                        </div>

                        {/* View All Tasks */}
                        <div
                            className="bg-[#FFE3CC] rounded-[8px] border-[1px] p-4  gap-[8px] cursor-pointer hover:bg-orange-200 transition-colors border-[#FA7E16]"
                            onClick={() => (window.location.href = '/dashboard/tasks')}
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="font-semibold text-[#000000] mb-2">View All Tasks</h3>
                                    <p className="text-xs font-regular text-[#000000]">See your complete task list</p>
                                </div>
                                <div className="mb-3">
                                    <img src={viewAllTasksIcon} alt="View Tasks" className="2xl:w-7 2xl:h-7 ml-4" />
                                </div>
                            </div>
                        </div>

                        {/* Report Issue */}
                        <div className="bg-[#FFF2CE] rounded-[8px] border-[1px] p-4 gap-[8px] cursor-pointer hover:bg-yellow-200 transition-colors border-[#FABE15]">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="font-semibold text-[#000000] mb-2">Report Issue</h3>
                                    <p className="text-xs font-regular text-[#000000]">Get help with any problems</p>
                                </div>
                                <div className="mb-3">
                                    <img src={reportIssueIcon} alt="Report Issue" className="2xl:w-7 2xl:h-7 ml-4" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Task Detail Modal */}
            <TaskDetailModal
                isOpen={!!selectedTask || isCreateModalOpen}
                onClose={handleCloseModal}
                task={selectedTask}
                onSubmit={handleSubmitTask}
                isLoading={createTaskMutation.isPending}
            />
        </div>
    )
}
