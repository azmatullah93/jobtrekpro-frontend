// hooks/task-management-hooks.ts
import axios from '@/lib/axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Task, TaskQuery } from '../schemas/task-management.schema';
import { ApiResponse, PaginatedResponse } from '@/types/common';

export const useTasks = (query: TaskQuery) => {
  return useQuery<PaginatedResponse<Task>>({
    queryKey: ['task-management', query],
    queryFn: async () => {
      try {
        const { data } = await axios.get<PaginatedResponse<Task>>('/task-management', { params: query });
        return data;
      } catch (error) {
        console.error('Error fetching tasks:', error);
        throw error;
      }
    },
    retry: 1, // Only retry once on failure
  });
};

export const useTask = (id: string | null) => {
  return useQuery<ApiResponse<Task>>({
    queryKey: ['task-management', id],
    queryFn: async () => {
      try {
        const { data } = await axios.get<ApiResponse<Task>>(`/task-management/${id}`);
        return data;
      } catch (error) {
        console.error('Error fetching task:', error);
        throw error;
      }
    },
    enabled: !!id,
    retry: 1,
  });
};

export const useTaskCounts = () => {
  return useQuery<ApiResponse<{ 
    todo: number; 
    in_progress: number; 
    completed: number; 
    cancelled: number; 
    total: number; 
  }>>({
    queryKey: ['task-management-counts'],
    queryFn: async () => {
      try {
        const { data } = await axios.get<ApiResponse<any>>('/task-management/counts');
        return data;
      } catch (error) {
        console.error('Error fetching task counts:', error);
        throw error;
      }
    },
    retry: 1,
  });
};

export const useCreateTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation<ApiResponse<Task>, Error, Omit<Task, 'id'>>({
    mutationFn: async (task) => {
      try {
        // Process data to ensure proper format
        const processedTask = {
          ...task,
          assignedTo: task.assignedTo === '' ? null : task.assignedTo,
          relatedJobId: task.relatedJobId === '' ? null : task.relatedJobId,
          relatedClientId: task.relatedClientId === '' ? null : task.relatedClientId,
        };
        
        const { data } = await axios.post<ApiResponse<Task>>('/task-management', processedTask);
        return data;
      } catch (error) {
        console.error('Error creating task:', error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task-management'] });
      queryClient.invalidateQueries({ queryKey: ['task-management-counts'] });
    },
    meta: {
      successMessage: 'Task created successfully',
      errorMessage: 'Could not create task'
    }
  });
};

export const useUpdateTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation<ApiResponse<Task>, Error, Partial<Task> & { id: string }>({
    mutationFn: async ({ id, ...task }) => {
      try {
        // Process data to ensure proper format
        const processedTask = {
          ...task,
          assignedTo: task.assignedTo === '' ? null : task.assignedTo,
          relatedJobId: task.relatedJobId === '' ? null : task.relatedJobId,
          relatedClientId: task.relatedClientId === '' ? null : task.relatedClientId,
        };
        
        const { data } = await axios.put<ApiResponse<Task>>(`/task-management/${id}`, processedTask);
        return data;
      } catch (error) {
        console.error('Error updating task:', error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task-management'] });
      queryClient.invalidateQueries({ queryKey: ['task-management-counts'] });
    },
    meta: {
      successMessage: 'Task updated successfully',
      errorMessage: 'Could not update task'
    }
  });
};

export const useUpdateTaskStatus = () => {
  const queryClient = useQueryClient();
  
  return useMutation<ApiResponse<Task>, Error, { id: string; status: Task['status'] }>({
    mutationFn: async ({ id, status }) => {
      try {
        const { data } = await axios.patch<ApiResponse<Task>>(`/task-management/${id}/status`, { status });
        return data;
      } catch (error) {
        console.error('Error updating task status:', error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task-management'] });
      queryClient.invalidateQueries({ queryKey: ['task-management-counts'] });
    },
    meta: {
      successMessage: 'Task status updated',
      errorMessage: 'Could not update task status'
    }
  });
};

export const useDeleteTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation<ApiResponse<void>, Error, string>({
    mutationFn: async (id) => {
      try {
        const { data } = await axios.delete<ApiResponse<void>>(`/task-management/${id}`);
        return data;
      } catch (error) {
        console.error('Error deleting task:', error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task-management'] });
      queryClient.invalidateQueries({ queryKey: ['task-management-counts'] });
    },
    meta: {
      successMessage: 'Task deleted successfully',
      errorMessage: 'Could not delete task'
    }
  });
};