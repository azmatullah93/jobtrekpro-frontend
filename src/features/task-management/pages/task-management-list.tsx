import { Button } from '@/components/ui/button'
import { DragDropContext, DropResult } from '@hello-pangea/dnd'
import { ChevronDown, Filter, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import TaskDetailModal from '../components/modals/task-management-detail-modal'
import TaskBoard from '../components/task-management-board'
import {
    useCreateTask,
    useTaskCounts,
    useTasks,
    useUpdateTask,
    useUpdateTaskStatus,
    useVirtualAssistants
} from '../hooks/task-management-hooks'
import { Task } from '../schemas/task-management.schema'

export default function TaskListPage() {
    const [selectedTask, setSelectedTask] = useState<Task | undefined>()
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
    const [showVAFilter, setShowVAFilter] = useState(false)
    const vaFilterRef = useRef<HTMLDivElement>(null)
    const [filters, setFilters] = useState({
        status: undefined,
        priority: undefined,
        assignedTo: undefined,
        page: 1,
        limit: 50
    })

    const { data: tasksData, isLoading } = useTasks(filters)
    const { data: countsData } = useTaskCounts()
    const { data: vasData } = useVirtualAssistants()
    const virtualAssistants = vasData?.data || []
    const updateStatusMutation = useUpdateTaskStatus()
    const createTaskMutation = useCreateTask()
    const updateTaskMutation = useUpdateTask()

    const columns = [
        { id: 'todo', title: 'To Do', status: 'todo' as const, count: countsData?.data.todo || 0 },
        {
            id: 'in_progress',
            title: 'In Progress',
            status: 'in_progress' as const,
            count: countsData?.data.in_progress || 0
        },
        { id: 'completed', title: 'Completed', status: 'completed' as const, count: countsData?.data.completed || 0 },
        { id: 'cancelled', title: 'Cancelled', status: 'cancelled' as const, count: countsData?.data.cancelled || 0 }
    ]

    type CardType = {
        id: string
        title: string
        status: string
        count: number
        isTotal?: boolean
    }

    const allCards: CardType[] = [
        { id: 'total', title: 'Total Tasks', status: 'total', count: countsData?.data.total || 0, isTotal: true },
        { id: 'todo', title: 'To Do', status: 'todo', count: countsData?.data.todo || 0, isTotal: false },
        {
            id: 'in_progress',
            title: 'In Progress',
            status: 'in_progress',
            count: countsData?.data.in_progress || 0,
            isTotal: false
        },
        {
            id: 'completed',
            title: 'Completed',
            status: 'completed',
            count: countsData?.data.completed || 0,
            isTotal: false
        },
        {
            id: 'cancelled',
            title: 'Cancelled',
            status: 'cancelled',
            count: countsData?.data.cancelled || 0,
            isTotal: false
        }
    ]

    const handleDragEnd = (result: DropResult) => {
        if (!result.destination) return

        const taskId = result.draggableId
        const newStatus = result.destination.droppableId as Task['status']

        updateStatusMutation.mutate({ id: taskId, status: newStatus })
    }

    const handleTaskClick = (task: Task) => {
        console.log('Task clicked:', task)
        setSelectedTask(task)
    }

    const handleCreateTask = () => {
        console.log('Creating new task')
        setSelectedTask(undefined)
        setIsCreateModalOpen(true)
    }

    const handleSubmitTask = (data: Omit<Task, 'id'>) => {
        console.log('Submitting task data:', data)

        if (selectedTask && selectedTask.id) {
            console.log('Updating existing task:', selectedTask.id)
            updateTaskMutation.mutate(
                { id: selectedTask.id, ...data },
                {
                    onSuccess: (response) => {
                        console.log('Task update successful:', response)
                        setSelectedTask(undefined)
                        setIsCreateModalOpen(false)
                    },
                    onError: (error) => {
                        console.error('Task update failed:', error)
                    }
                }
            )
        } else {
            console.log('Creating new task')
            createTaskMutation.mutate(data, {
                onSuccess: (response) => {
                    console.log('Task creation successful:', response)
                    setSelectedTask(undefined)
                    setIsCreateModalOpen(false)
                },
                onError: (error) => {
                    console.error('Task creation failed:', error)
                }
            })
        }
    }

    const handleCloseModal = () => {
        console.log('Closing modal')
        setSelectedTask(undefined)
        setIsCreateModalOpen(false)
    }

    // Filter handlers
    const handleVAFilter = (vaId: string | null) => {
        setFilters((prev) => ({
            ...prev,
            assignedTo: vaId || undefined,
            page: 1 // Reset to first page when filtering
        }))
        setShowVAFilter(false)
    }

    const clearFilters = () => {
        setFilters((prev) => ({
            ...prev,
            assignedTo: undefined,
            page: 1
        }))
    }

    // Get selected VA info for display
    const selectedVA = filters.assignedTo ? virtualAssistants.find((va) => va.id === filters.assignedTo) : null

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (vaFilterRef.current && !vaFilterRef.current.contains(event.target as Node)) {
                setShowVAFilter(false)
            }
        }

        document.addEventListener('mousedown', handleClickOutside)
        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [])

    // Log current state for debugging
    console.log('Current state:', {
        selectedTask,
        isCreateModalOpen,
        tasksCount: tasksData?.data?.length || 0,
        isUpdatePending: updateTaskMutation.isPending,
        isCreatePending: createTaskMutation.isPending
    })

    return (
        <div className="mx-auto">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between mb-6">
                <div>
                    <h1 className="lg:text-[30px] text-[24px] font-bold text-[#000000] mb-[8px]">Task Management</h1>
                    <p className="text-[#6B7280] font-regularS text-sm">
                        Organize, assign, and track team tasks efficiently
                    </p>
                </div>
                <Button
                    onClick={handleCreateTask}
                    disabled={isLoading}
                    className="mt-2 lg:mt-0 self-start lg:self-auto bg-[#0051FE] text-sm font-bold text-[#FFFFFF] w-[125px] h-[41px] rounded-[8px] hover:bg-blue-700"
                >
                    + Create Task
                </Button>
            </div>

            {/* Filter Section */}
            <div className="mb-6">
                <div className="bg-white rounded-lg p-4 shadow-sm border">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
                        {selectedVA && (
                            <Button
                                onClick={clearFilters}
                                variant="outline"
                                size="sm"
                                className="text-gray-600 hover:text-gray-800"
                            >
                                <X className="w-4 h-4 mr-1" />
                                Clear Filters
                            </Button>
                        )}
                    </div>

                    <div className="flex gap-4 items-center">
                        {/* VA Filter Dropdown */}
                        <div className="relative" ref={vaFilterRef}>
                            <div
                                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg cursor-pointer hover:border-gray-400 transition-colors bg-white min-w-[200px]"
                                onClick={() => setShowVAFilter(!showVAFilter)}
                            >
                                <Filter className="w-4 h-4 text-gray-500" />
                                <span className="flex-1 text-sm">
                                    {selectedVA ? `Tasks by: ${selectedVA.name}` : 'Filter by Virtual Assistant'}
                                </span>
                                <ChevronDown className="w-4 h-4 text-gray-400" />
                            </div>

                            {showVAFilter && (
                                <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-auto">
                                    <div
                                        className="flex items-center px-4 py-3 hover:bg-gray-50 cursor-pointer text-sm border-b border-gray-100"
                                        onClick={() => handleVAFilter(null)}
                                    >
                                        <span className="text-gray-700">All Tasks</span>
                                    </div>
                                    {virtualAssistants.map((va) => (
                                        <div
                                            key={va.id}
                                            className={`flex items-center px-4 py-3 hover:bg-gray-50 cursor-pointer text-sm border-b border-gray-100 last:border-b-0 ${
                                                filters.assignedTo === va.id
                                                    ? 'bg-blue-50 text-blue-700'
                                                    : 'text-gray-700'
                                            }`}
                                            onClick={() => handleVAFilter(va.id)}
                                        >
                                            <div className="flex items-center">
                                                {va.avatar ? (
                                                    <img
                                                        src={va.avatar}
                                                        alt={va.name}
                                                        className="w-6 h-6 rounded-full object-cover mr-3"
                                                    />
                                                ) : (
                                                    <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center mr-3">
                                                        <span className="text-xs text-white font-semibold">
                                                            {va.name.charAt(0).toUpperCase()}
                                                        </span>
                                                    </div>
                                                )}
                                                <div>
                                                    <div className="font-medium">{va.name}</div>
                                                    <div className="text-xs text-gray-500">{va.email}</div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Active Filter Display */}
                        {selectedVA && (
                            <div className="flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                                <span>Showing tasks for: {selectedVA.name}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="mb-6">
                <div className="rounded-lg p-4">
                    <div className="grid lg:grid-cols-5 grid-cols-2 lg:gap-[13px] gap-[10px]">
                        {allCards.map((card) => (
                            <div key={card.id} className="text-center bg-white rounded-[12px] h-[129px]">
                                <div className="text-2xl font-bold text-gray-900">
                                    <p className="text-start px-6 py-6 text-sm font-semibold capitalize text-[#000000]">
                                        {card.isTotal ? card.title : card.status.replace('_', ' ')}
                                    </p>

                                    <div className="flex text-start px-6 py-1 lg:gap-2 gap-[12px] items-center">
                                        <img
                                            src="../assets/images/card-image.png"
                                            alt=""
                                            className="lg:w-[36px] lg:h-[36px] w-[32px] h-[32px]"
                                        />
                                        <p className="text-[32px] font-bold text-[#000000]">{card.count}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <DragDropContext onDragEnd={handleDragEnd}>
                <TaskBoard
                    columns={columns}
                    tasks={tasksData?.data || []}
                    onTaskClick={handleTaskClick}
                    isLoading={isLoading}
                />
            </DragDropContext>

            <TaskDetailModal
                isOpen={!!selectedTask || isCreateModalOpen}
                onClose={handleCloseModal}
                task={selectedTask}
                onSubmit={handleSubmitTask}
                isLoading={createTaskMutation.isPending || updateTaskMutation.isPending}
            />
        </div>
    )
}
