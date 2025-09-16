// components/task-management-form.tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { taskSchema, Task } from '../schemas/task-management.schema';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface TaskFormProps {
  task?: Task;
  onSubmit: (data: Omit<Task, 'id'>) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function TaskForm({ task, onSubmit, onCancel, isLoading }: TaskFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<Task>({
    resolver: zodResolver(taskSchema),
    defaultValues: task || {
      title: '',
      description: '',
      status: 'todo',
      priority: 'medium',
      dueDate: undefined,
      notes: '',
      assignedTo: null,
      relatedJobId: null,
      relatedClientId: null,
    },
  });

  // Process form data before submission
  const handleFormSubmit = (data: Task) => {
    const processedData = {
      ...data,
      assignedTo: data.assignedTo === '' ? null : data.assignedTo,
      relatedJobId: data.relatedJobId === '' ? null : data.relatedJobId,
      relatedClientId: data.relatedClientId === '' ? null : data.relatedClientId,
      dueDate: data.dueDate === '' ? null : data.dueDate,
    };
    
    onSubmit(processedData);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Title *
        </label>
        <Input
          {...register('title')}
          placeholder="Enter task title"
        />
        {errors.title?.message && (
          <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>
        )}
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          {...register('description')}
          placeholder="Enter task description"
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          rows={3}
        />
        {errors.description?.message && (
          <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>
        )}
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <select
            {...register('status')}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          {errors.status?.message && (
            <p className="text-red-500 text-sm mt-1">{errors.status.message}</p>
          )}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Priority
          </label>
          <select
            {...register('priority')}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
          {errors.priority?.message && (
            <p className="text-red-500 text-sm mt-1">{errors.priority.message}</p>
          )}
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Due Date
        </label>
        <Input
          type="date"
          {...register('dueDate')}
        />
        {errors.dueDate?.message && (
          <p className="text-red-500 text-sm mt-1">{errors.dueDate?.message as string}</p>
        )}
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Notes
        </label>
        <textarea
          {...register('notes')}
          placeholder="Additional notes"
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          rows={2}
        />
        {errors.notes?.message && (
          <p className="text-red-500 text-sm mt-1">{errors.notes.message}</p>
        )}
      </div>
      
      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Loading...' : (task ? 'Update Task' : 'Create Task')}
        </Button>
      </div>
    </form>
  );
}