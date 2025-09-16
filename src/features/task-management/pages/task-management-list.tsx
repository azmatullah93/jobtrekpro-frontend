// pages/task-list.tsx
import { useState } from 'react';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { useTasks, useTaskCounts, useUpdateTaskStatus, useCreateTask, useUpdateTask  } from '../hooks/task-management-hooks';
import TaskBoard from '../components/task-management-board';
import TaskDetailModal from '../components/modals/task-management-detail-modal';
import { Button } from '@/components/ui/button';
import { Task } from '../schemas/task-management.schema';
import { useQueryClient } from '@tanstack/react-query';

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

  const queryClient = useQueryClient(); 

  const updateTaskMutation = useUpdateTask();

  const { data: tasksData, isLoading, refetch } = useTasks(filters);
  const { data: countsData, refetch: refetchCounts } = useTaskCounts();
  const updateStatusMutation = useUpdateTaskStatus();
  const createTaskMutation = useCreateTask();

  const columns = [
    { id: 'todo', title: 'To Do', status: 'todo' as const, count: countsData?.data.todo || 0 },
    { id: 'in_progress', title: 'In Progress', status: 'in_progress' as const, count: countsData?.data.in_progress || 0 },
    { id: 'completed', title: 'Completed', status: 'completed' as const, count: countsData?.data.completed || 0 },
    { id: 'cancelled', title: 'Cancelled', status: 'cancelled' as const, count: countsData?.data.cancelled || 0 },
  ];

//   const handleDragEnd = (result: DropResult) => {
//     if (!result.destination) return;

//     const taskId = result.draggableId;
//     const newStatus = result.destination.droppableId as Task['status'];

//     updateStatusMutation.mutate(
//       { id: taskId, status: newStatus },
//       {
//         onSuccess: () => {
//           refetch();
//           refetchCounts();
//         }
//       }
//     );
//   };

const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const taskId = result.draggableId;
    const newStatus = result.destination.droppableId as Task['status'];

    updateStatusMutation.mutate(
      { id: taskId, status: newStatus },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['task-management'] });
          queryClient.invalidateQueries({ queryKey: ['task-management-counts'] });
          refetch();
          refetchCounts();
        }
      }
    );
  };
  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
  };

  const handleCreateTask = () => {
    setIsCreateModalOpen(true);
  };

//   const handleSubmitTask = (data: Omit<Task, 'id'>) => {
//     if (selectedTask) {
//       // Handle update if we have a selected task
//       // You'll need to implement update functionality
//       console.log('Update task:', selectedTask.id, data);
//     } else {
//       // Handle create new task
//       createTaskMutation.mutate(data, {
//         onSuccess: () => {
//           refetch();
//           refetchCounts();
//           setSelectedTask(undefined);
//           setIsCreateModalOpen(false);
//         }
//       });
//     }
//   };

const handleSubmitTask = (data: Omit<Task, 'id'>) => {
    if (selectedTask) {
      updateTaskMutation.mutate(
        { id: selectedTask.id, ...data },
        {
          onSuccess: () => {
            // Force immediate cache invalidation
            queryClient.invalidateQueries({ queryKey: ['task-management'] });
            queryClient.invalidateQueries({ queryKey: ['task-management-counts'] });
            refetch();
            refetchCounts();
            setSelectedTask(undefined);
            setIsCreateModalOpen(false);
          }
        }
      );
    } else {
      createTaskMutation.mutate(data, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['task-management'] });
          queryClient.invalidateQueries({ queryKey: ['task-management-counts'] });
          refetch();
          refetchCounts();
          setSelectedTask(undefined);
          setIsCreateModalOpen(false);
        }
      });
    }
  };
  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Task Management</h1>
          <p className="text-gray-600">Organize, assign, and track team tasks efficiently</p>
        </div>
        <Button onClick={handleCreateTask} disabled={isLoading}>
          Create Task
        </Button>
      </div>

      <div className="mb-6">
        <div className="bg-white rounded-lg shadow p-4">
          <h2 className="text-lg font-semibold mb-2">Total Tasks: {countsData?.data.total || 0}</h2>
          <div className="grid grid-cols-4 gap-4">
            {columns.map((column) => (
              <div key={column.id} className="text-center">
                <div className="text-2xl font-bold text-gray-900">{column.count}</div>
                <div className="text-sm text-gray-600">{column.title}</div>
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

      {/* <TaskDetailModal
        isOpen={!!selectedTask || isCreateModalOpen}
        onClose={() => {
          setSelectedTask(undefined);
          setIsCreateModalOpen(false);
        }}
        task={selectedTask}
        onSubmit={handleSubmitTask}
        isLoading={createTaskMutation.isPending}
      /> */}

<TaskDetailModal
  isOpen={!!selectedTask || isCreateModalOpen}
  onClose={() => {
    setSelectedTask(undefined);
    setIsCreateModalOpen(false);
  }}
  task={selectedTask}
  onSubmit={handleSubmitTask}
  isLoading={createTaskMutation.isPending || updateTaskMutation.isPending} // ← Update this
/>


    </div>
  );
}