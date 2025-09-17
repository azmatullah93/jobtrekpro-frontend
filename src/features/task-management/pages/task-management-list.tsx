import { useState } from 'react';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { useTasks, useTaskCounts, useUpdateTaskStatus, useCreateTask, useUpdateTask } from '../hooks/task-management-hooks';
import TaskBoard from '../components/task-management-board';
import TaskDetailModal from '../components/modals/task-management-detail-modal';
import { Button } from '@/components/ui/button';
import { Task } from '../schemas/task-management.schema';
import cardImage from '../../..//../public/assets/images/cards.png'

export default function TaskListPage() {
  const [selectedTask, setSelectedTask] = useState<Task | undefined>();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [filters, setFilters] = useState({
    status: undefined,
    priority: undefined,
    assignedTo: undefined,
    page: 1,
    limit: 50,
  });

  const { data: tasksData, isLoading } = useTasks(filters);
  const { data: countsData } = useTaskCounts();
  const updateStatusMutation = useUpdateTaskStatus();
  const createTaskMutation = useCreateTask();
  const updateTaskMutation = useUpdateTask();

  const columns = [
    { id: 'todo', title: 'To Do', status: 'todo' as const, count: countsData?.data.todo || 0 },
    { id: 'in_progress', title: 'In Progress', status: 'in_progress' as const, count: countsData?.data.in_progress || 0 },
    { id: 'completed', title: 'Completed', status: 'completed' as const, count: countsData?.data.completed || 0 },
    { id: 'cancelled', title: 'Cancelled', status: 'cancelled' as const, count: countsData?.data.cancelled || 0 },
  ];

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const taskId = result.draggableId;
    const newStatus = result.destination.droppableId as Task['status'];

    updateStatusMutation.mutate({ id: taskId, status: newStatus });
  };

  const handleTaskClick = (task: Task) => {
    console.log('Task clicked:', task);
    setSelectedTask(task);
  };

  const handleCreateTask = () => {
    console.log('Creating new task');
    setSelectedTask(undefined);
    setIsCreateModalOpen(true);
  };

  const handleSubmitTask = (data: Omit<Task, 'id'>) => {
    console.log('Submitting task data:', data);
    
    if (selectedTask && selectedTask.id) {
      console.log('Updating existing task:', selectedTask.id);
      updateTaskMutation.mutate(
        { id: selectedTask.id, ...data },
        {
          onSuccess: (response) => {
            console.log('Task update successful:', response);
            setSelectedTask(undefined);
            setIsCreateModalOpen(false);
          },
          onError: (error) => {
            console.error('Task update failed:', error);
          }
        }
      );
    } else {
      console.log('Creating new task');
      createTaskMutation.mutate(data, {
        onSuccess: (response) => {
          console.log('Task creation successful:', response);
          setSelectedTask(undefined);
          setIsCreateModalOpen(false);
        },
        onError: (error) => {
          console.error('Task creation failed:', error);
        }
      });
    }
  };

  const handleCloseModal = () => {
    console.log('Closing modal');
    setSelectedTask(undefined);
    setIsCreateModalOpen(false);
  };

  // Log current state for debugging
  console.log('Current state:', {
    selectedTask,
    isCreateModalOpen,
    tasksCount: tasksData?.data?.length || 0,
    isUpdatePending: updateTaskMutation.isPending,
    isCreatePending: createTaskMutation.isPending
  });

  return (
    <div className="mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Task Management</h1>
          <p className="text-gray-600 text-sm">Organize, assign, and track team tasks efficiently</p>
        </div>
        <Button 
          onClick={handleCreateTask} 
          disabled={isLoading}
          className="bg-blue-600 hover:bg-blue-700"
        >
          + Create Task
        </Button>
      </div>

      <div className="mb-6">
        <div className=" rounded-lg p-4">
          <h2 className="text-lg font-semibold mb-6">Total Tasks: {countsData?.data.total || 0}</h2>
          <div className="grid grid-cols-4 gap-5">
            {columns.map((column) => (
              <div key={column.id} className="text-center bg-white rounded-lg">
                <div className="text-2xl font-bold text-gray-900">
                  <p className='text-start px-4 py-4'>{column.status}</p>

                  <div className='flex text-start px-6 py-6 gap-2 items-center'>
                  <img src={cardImage} alt=""  className='w-8 h-8'/>
                  <p className='font-bold text-4xl'>{column.count}</p>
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
  );
}