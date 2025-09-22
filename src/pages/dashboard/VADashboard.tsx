import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useTasks, useTaskCounts, useCreateTask } from '../../features/task-management/hooks/task-management-hooks';
import { Task } from '../../features/task-management/schemas/task-management.schema';
import TaskDetailModal from '../../features/task-management/components/modals/task-management-detail-modal';
import { Calendar, ChevronRight, Plus, FileText, AlertTriangle } from 'lucide-react';

// import cardImage from '../../../public/assets/images/cards.png'

export default function VADashboard() {
  const [selectedTask, setSelectedTask] = useState<Task | undefined>();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  // Get all tasks for the current VA
  const { data: tasksData, isLoading } = useTasks({
    status: undefined,
    priority: undefined,
    assignedTo: undefined, // Will be filtered by current VA user
    page: 1,
    limit: 50,
  });
  
  const { data: countsData } = useTaskCounts();
  const createTaskMutation = useCreateTask();

  const tasks = tasksData?.data || [];
  
  // Get recent tasks (last 4)
  const recentTasks = tasks.slice(0, 4);

  const handleCreateTask = () => {
    setSelectedTask(undefined);
    setIsCreateModalOpen(true);
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
  };

  const handleCloseModal = () => {
    setSelectedTask(undefined);
    setIsCreateModalOpen(false);
  };

  const handleSubmitTask = (data: Omit<Task, 'id'>) => {
    if (selectedTask && selectedTask.id) {
      // Update existing task logic would go here
      console.log('Updating task:', selectedTask.id, data);
    } else {
      createTaskMutation.mutate(data, {
        onSuccess: () => {
          setSelectedTask(undefined);
          setIsCreateModalOpen(false);
        }
      });
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-500 text-white';
      case 'urgent': return 'bg-green-600 text-white';
      case 'medium': return 'bg-blue-600 text-white';
      case 'low': return 'bg-purple-500 text-white';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: '2-digit', 
      day: '2-digit', 
      year: 'numeric' 
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">VA Dashboard</h1>
            <p className="text-gray-600">Manage tasks and support operations efficiently</p>
          </div>
          <Button 
            onClick={handleCreateTask}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium"
          >
            + New Task
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-6 mb-8">


          {/* Active Tasks */}
          <div className="bg-white rounded-lg p-6 shadow-sm border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-black text-sm font-bold">Active Tasks</h3>
            </div>
            <div className="flex">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center mr-4">
                {/* <img src={cardImage} alt="" className='w-10 h-10 rounded-md'/> */}
              </div>
              <div>
                <div className="text-3xl font-bold text-gray-900">
                  {(countsData?.data.todo || 0) + (countsData?.data.in_progress || 0)}
                </div>
                <div className="text-xs text-gray-500">Tasks in Progress</div>
              </div>
            </div>
          </div>

          {/* Pending Review */}
          <div className="bg-white rounded-lg p-6 shadow-sm border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-black text-sm font-bold">Pending Review</h3>
            </div>
            <div className="flex">
              <div className="w-12 h-12 flex items-center justify-center mr-4">
                <div className="w-10 h-10 bg-blue-600 rounded-md flex items-center justify-center">
                  <span className="text-white text-lg font-bold">★</span>
                </div>
              </div>
              <div>
                <div className="text-3xl font-bold text-gray-900">
                  {countsData?.data.completed || 0}
                </div>
                <div className="text-xs text-gray-500">Awaiting Approval</div>
              </div>
            </div>
          </div>

          {/* Overdue */}
          <div className="bg-white rounded-lg p-6 shadow-sm border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-black text-sm font-black">Overdue</h3>
            </div>
            <div className="flex items-center">
              <div className="w-10 h-10 bg-blue-600 rounded-md flex items-center justify-center mr-4">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-3xl font-bold text-gray-900">
                  {/* Calculate overdue tasks - tasks past due date */}
                  {tasks.filter(task => 
                    task.dueDate && new Date(task.dueDate) < new Date() && 
                    task.status !== 'completed' && task.status !== 'cancelled'
                  ).length}
                </div>
                <div className="text-xs text-gray-500">Need Attention</div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Tasks Section */}
        <div className="bg-white rounded-lg p-6 shadow-sm border mb-8">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center">
              <FileText className="w-5 h-5 text-blue-600 mr-2" />
              <h2 className="text-xl font-bold text-gray-900">Recent Tasks</h2>
            </div>
            <div className="flex items-center gap-2">
            <Button variant="outline" size="xs">
                <ChevronRight className="w-4 h-4 rotate-180 text-blue-600" />
              </Button>

              <Button variant="outline" size="xs">
                <ChevronRight className="w-4 h-4 text-blue-600"/>
              </Button>
              
            </div>
          </div>
          
          <p className="text-gray-500 text-xs mb-6">Your latest assignments and progress</p>

          {/* Task Cards Grid */}
          <div className="grid grid-cols-4 gap-6">
            {recentTasks.map((task) => (
              <div 
                key={task.id}
                className="bg-gray-50 rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => handleTaskClick(task)}
              >
                {/* Priority Badge */}
                <div className="flex justify-between items-start mb-3">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(task.priority)}`}>
                    {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                  </span>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    task.status === 'completed' ? 'bg-green-100 text-green-800' :
                    task.status === 'in_progress' ? 'bg-orange-100 text-orange-800' :
                    task.status === 'todo' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {task.status === 'in_progress' ? 'In Progress' :
                     task.status === 'todo' ? 'To Do' :
                     task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                  </span>
                </div>

                {/* Task Title */}
                <h3 className="font-bold text-gray-900 mb-2 line-clamp-2">
                  {task.title}
                </h3>

                {/* Task Description */}
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                  {task.description || 'No description provided'}
                </p>

                {/* Due Date */}
                <div className="flex flex-col text-sm font-bold text-black">
                  <div className='flex'>
                  <Calendar className="w-4 h-4 mr-1" />
                  <span>
                    {task.dueDate ? formatDate(task.dueDate) : 'No due date'}
                  </span>
                  </div>
                  <div className=''><span className="ml-auto text-xs text-gray-400">Due</span></div>
                </div>
              </div>
            ))}

            {/* Empty state if no tasks */}
            {recentTasks.length === 0 && (
              <div className="col-span-4 text-center py-12 text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p className="text-lg font-medium mb-2">No recent tasks</p>
                <p className="text-sm">Tasks assigned to you will appear here</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white items-center flex justify-between rounded-lg p-6 shadow-sm border">
          <div className=''>
          <div className="flex items-center mb-2">
            <div className="w-5 h-5 bg-blue-600 rounded mr-2"></div>
            <h2 className="text-xl font-bold text-gray-900">Quick Actions</h2>
          </div>
          <p className="text-gray-500 text-sm mb-6">Common tasks and shortcuts</p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {/* Create New Task */}
            <div 
              className="bg-blue-50 rounded-lg p-4 cursor-pointer hover:bg-blue-100 transition-colors border border-blue-200"
              onClick={handleCreateTask}
            >
              <div className="flex items-center mb-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
                  <Plus className="w-4 h-4 text-white" />
                </div>
                <h3 className="font-semibold text-blue-900">Create New Task</h3>
              </div>
              <p className="text-sm text-blue-700">Add a new task to your workflow</p>
            </div>

            {/* View All Tasks */}
            <div 
              className="bg-orange-50 rounded-lg p-4 cursor-pointer hover:bg-orange-100 transition-colors border border-orange-200"
              onClick={() => window.location.href = '/dashboard/tasks'}
            >
              <div className="flex items-center mb-3">
                <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center mr-3">
                  <FileText className="w-4 h-4 text-white" />
                </div>
                <h3 className="font-semibold text-orange-900">View All Tasks</h3>
              </div>
              <p className="text-sm text-orange-700">See your complete task list</p>
            </div>

            {/* Report Issue */}
            <div className="bg-yellow-50 rounded-lg p-4 cursor-pointer hover:bg-yellow-100 transition-colors border border-yellow-200">
              <div className="flex items-center mb-3">
                <div className="w-8 h-8 bg-yellow-600 rounded-lg flex items-center justify-center mr-3">
                  <AlertTriangle className="w-4 h-4 text-white" />
                </div>
                <h3 className="font-semibold text-yellow-900">Report Issue</h3>
              </div>
              <p className="text-sm text-yellow-700">Get help with any problems</p>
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
  );
} 