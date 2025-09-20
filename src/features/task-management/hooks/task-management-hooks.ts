import { isAxiosError } from 'axios';
import axios from '@/lib/axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Task, TaskQuery, User } from '../schemas/task-management.schema';
import { ApiResponse, PaginatedResponse } from '@/types/common';





export const useTasks = (query: TaskQuery) => {
  return useQuery<PaginatedResponse<Task>>({
    queryKey: ['task-management', query],

    queryFn: async () => {
      try {
        const { data } = await axios.get<PaginatedResponse<Task>>('/task-management', { 
          params: { ...query, include: 'assignedUser' }
        });
        

        
        return data;
      } catch (error) {
        console.error('Error fetching tasks:', error);
        throw error;
      }
    },
    retry: 1,
  });
};

export const useTask = (id: string | null) => {
  return useQuery<ApiResponse<Task>>({
    queryKey: ['task-management', id],
    queryFn: async () => {
      try {
        const { data } = await axios.get<ApiResponse<Task>>(`/task-management/${id}`, {
          params: { include: 'assignedUser' }
        });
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

// export const useCreateTask = () => {
//   const queryClient = useQueryClient();
  
//   return useMutation<ApiResponse<Task>, unknown, Omit<Task, 'id'>>({
//     // mutationFn: async (task) => {
//     //   try {
//     //     // Process data to ensure proper format
//     //     const processedTask = {
//     //       ...task,
//     //       assignedTo: task.assignedTo === '' ? null : task.assignedTo,
//     //       relatedJobId: task.relatedJobId === '' ? null : task.relatedJobId,
//     //       relatedClientId: task.relatedClientId === '' ? null : task.relatedClientId,
//     //       dueDate: task.dueDate === '' ? null : task.dueDate,
//     //       description: task.description === '' ? null : task.description,
//     //       notes: task.notes === '' ? null : task.notes,
//     //     };
        
//     //     const { data } = await axios.post<ApiResponse<Task>>('/task-management', processedTask);
//     //     return data;
//     //   } catch (error) {
//     //     console.error('Error creating task:', error);
//     //     throw error;
//     //   }
//     // },
//     mutationFn: async (task) => {
//   try {
//     const processedTask = {
//       ...task,
//       assignedTo: task.assignedTo === '' ? null : task.assignedTo,
//       relatedJobId: task.relatedJobId === '' ? null : task.relatedJobId,
//       relatedClientId: task.relatedClientId === '' ? null : task.relatedClientId,
//       dueDate: task.dueDate === '' ? null : task.dueDate,
//       description: task.description === '' ? null : task.description,
//       notes: task.notes === '' ? null : task.notes,
//     };
    
//     console.log('Sending create request with:', processedTask);
    
//     const { data } = await axios.post<ApiResponse<Task>>('/task-management', processedTask);
//     return data;
//   } catch (error) {
//     console.error('Error creating task:', error);
//     if (isAxiosError(error)) {
//       console.error('Error response:', error.response?.data);
//       console.error('Error status:', error.response?.status);
//     }
//     throw error;
//   }
// },

//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ['task-management'] });
//       queryClient.invalidateQueries({ queryKey: ['task-management-counts'] });
//     },
//     meta: {
//       successMessage: 'Task created successfully',
//       errorMessage: 'Could not create task'
//     }
//   });
// };

export const useCreateTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation<ApiResponse<Task>, unknown, Omit<Task, 'id'>>({
    mutationFn: async (task) => {
      try {
        // Process data to ensure proper format
        const processedTask = {
          ...task,
          // Convert empty strings to null consistently
          assignedTo: task.assignedTo === '' || task.assignedTo === null || task.assignedTo === undefined ? null : task.assignedTo,
          relatedJobId: task.relatedJobId === '' || task.relatedJobId === null || task.relatedJobId === undefined ? null : task.relatedJobId,
          relatedClientId: task.relatedClientId === '' || task.relatedClientId === null || task.relatedClientId === undefined ? null : task.relatedClientId,
          dueDate: task.dueDate === '' || task.dueDate === null || task.dueDate === undefined ? null : task.dueDate,
          description: task.description === '' || task.description === undefined ? null : task.description,
          notes: task.notes === '' || task.notes === undefined ? null : task.notes,
        };

        // Remove undefined values to ensure clean data
        Object.keys(processedTask).forEach(key => {
          const value = processedTask[key as keyof Task];
          if (value === undefined) {
            delete processedTask[key as keyof Task];
          }
        });

        // Additional validation for assignedTo
        if (processedTask.assignedTo && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(processedTask.assignedTo)) {
          throw new Error('Invalid user ID format');
        }

        console.log('📤 Sending processed task data:', processedTask);
        
        const { data } = await axios.post<ApiResponse<Task>>('/task-management', processedTask);
        console.log('✅ Task created successfully:', data);
        return data;
        
      } catch (error) {
        console.error('❌ Error creating task:', error);
        
        if (isAxiosError(error)) {
          const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Failed to create task';
          console.error('Error response data:', error.response?.data);
          console.error('Error response status:', error.response?.status);
          
          // Re-throw with more specific error message
          throw new Error(errorMessage);
        }
        
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log('✅ Task creation successful, invalidating queries');
      queryClient.invalidateQueries({ queryKey: ['task-management'] });
      queryClient.invalidateQueries({ queryKey: ['task-management-counts'] });
    },
    onError: (error: unknown) => {
      console.error('💥 Task creation failed:', error);
    },
    meta: {
      successMessage: 'Task created successfully',
      errorMessage: 'Could not create task'
    }
  });
};


export const useUpdateTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation<ApiResponse<Task>, unknown, Partial<Task> & { id: string }>({
    mutationFn: async ({ id, ...task }) => {
      try {
        console.log('🔄 Updating task with ID:', id, 'Data:', task);
        
        const processedTask: Partial<Task> = {
          ...task,
          assignedTo: task.assignedTo === '' || task.assignedTo === undefined ? null : task.assignedTo,
          relatedJobId: task.relatedJobId === '' || task.relatedJobId === undefined ? null : task.relatedJobId,
          relatedClientId: task.relatedClientId === '' || task.relatedClientId === undefined ? null : task.relatedClientId,
          dueDate: task.dueDate === '' || task.dueDate === undefined ? null : task.dueDate,
          description: task.description === '' ? null : task.description,
          notes: task.notes === '' || task.notes === null ? undefined : task.notes,
        };



        Object.keys(processedTask).forEach(key => {
          if (processedTask[key as keyof Task] === undefined) {
            delete processedTask[key as keyof Task];
          }
        });

        console.log('📤 Sending processed data:', processedTask);
        
        const { data } = await axios.put<ApiResponse<Task>>(`/task-management/${id}`, processedTask);
        console.log('✅ Update successful - FULL RESPONSE:', data);
        console.log('✅ Status in response:', data.data?.status);
        return data;
      } catch (error: any) {
        console.error('❌ Error updating task:', error);
        if (isAxiosError(error)) {
          console.error('Error response:', error.response?.data);
          console.error('Error status:', error.response?.status);
        }
        throw error;
      }
    },
    onSuccess: (data, variables) => {
      console.log('✅ Update successful, updating cache');

      // Update list of tasks in cache
      queryClient.setQueriesData(
        { queryKey: ['task-management'] },
        (oldData: any) => {
          if (!oldData) return oldData;

          if ('data' in oldData && Array.isArray(oldData.data)) {
            return {
              ...oldData,
              data: oldData.data.map((task: Task) =>
                task.id === variables.id
                  ? { ...task, ...data.data, status: data.data.status ?? variables.status }
                  : task
              ),
            };
          }

          return oldData;
        }
      );

      // Update single task query
      queryClient.setQueryData<ApiResponse<Task>>(
        ['task-management', variables.id],
        (oldData) =>
          oldData
            ? {
                ...oldData,
                data: {
                  ...oldData.data,
                  ...data.data,
                  status: data.data.status ?? variables.status,
                },
              }
            : data
      );

      // Invalidate counts
      queryClient.invalidateQueries({ queryKey: ['task-management-counts'] });
    },
    onError: (error: unknown) => {
      console.error('💥 Update mutation failed:', error);
      if (isAxiosError(error)) {
        console.error('Error details:', error.response?.data);
      }
    },
    meta: {
      successMessage: 'Task updated successfully',
      errorMessage: 'Could not update task',
    },
  });
};


export const useUpdateTaskStatus = () => {
  const queryClient = useQueryClient();

  interface TaskMutationContext {
    previousTasks?: unknown;
    previousCounts?: unknown;
  }
  
  return useMutation<ApiResponse<Task>, unknown, { id: string; status: Task['status'] }>({
    mutationFn: async ({ id, status }) => {
      try {
        console.log('🔄 Updating task status:', id, status);
        const { data } = await axios.patch<ApiResponse<Task>>(`/task-management/${id}/status`, { status });
        return data;
      } catch (error) {
        console.error('Error updating task status:', error);
        throw error;
      }
    },
    // Optimistic update - update UI immediately before API call
    onMutate: async ({ id, status }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['task-management'] });
      await queryClient.cancelQueries({ queryKey: ['task-management-counts'] });

      
      
      // Snapshot the previous value
      const previousTasks = queryClient.getQueryData(['task-management']);
      const previousCounts = queryClient.getQueryData(['task-management-counts']);
      
      // Get the old status for count calculation
      let oldStatus: Task['status'] | null = null;
      const currentTasksData = queryClient.getQueryData(['task-management']) as any;
      if (currentTasksData?.data && Array.isArray(currentTasksData.data)) {
        const task = currentTasksData.data.find((t: Task) => t.id === id);
        if (task) oldStatus = task.status;
      }

      // Optimistically update the task status
      queryClient.setQueriesData(
        { queryKey: ['task-management'] },
        (oldData: unknown) => {
          if (!oldData || typeof oldData !== 'object') return oldData;
          
          if ('data' in oldData && Array.isArray((oldData as any).data)) {
            const paginatedData = oldData as PaginatedResponse<Task>;
            return {
              ...paginatedData,
              data: paginatedData.data.map(task => 
                task.id === id ? { ...task, status: status } : task
              )
            };
          }
          
          return oldData;
        }
      );
      

      // Optimistically update the counts
      if (oldStatus && oldStatus !== status) {
        queryClient.setQueryData(['task-management-counts'], (oldCountsData: any) => {
          if (!oldCountsData?.data) return oldCountsData;
          
          const newCounts = { ...oldCountsData.data };
          // Decrease old status count
          if (newCounts[oldStatus] > 0) {
            newCounts[oldStatus] -= 1;
          }
          // Increase new status count
          newCounts[status] = (newCounts[status] || 0) + 1;
          
          return { ...oldCountsData, data: newCounts };
        });
      }
      
      // Return context for rollback
      return { previousTasks, previousCounts };
    },

 
    

    // If mutation fails, rollback the optimistic update
    // onError: (err, variables, context) => {
    //   if (context?.previousTasks) {
    //     queryClient.setQueryData(['task-management'], context.previousTasks);
    //   }
    //   if (context?.previousCounts) {
    //     queryClient.setQueryData(['task-management-counts'], context.previousCounts);
    //   }
    // },

    onError: (err: unknown, variables: unknown, context: TaskMutationContext | undefined) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(['task-management'], context.previousTasks);
      }
      if (context?.previousCounts) {
        queryClient.setQueryData(['task-management-counts'], context.previousCounts);
      }
    },

    onSuccess: (data, variables) => {
      // Update the specific task in the tasks list
      queryClient.setQueriesData(
        { queryKey: ['task-management'] },
        (oldData: unknown) => {
          // Handle different possible cache structures
          if (!oldData || typeof oldData !== 'object') return oldData;
          
          // Handle PaginatedResponse structure
          if ('data' in oldData && Array.isArray((oldData as any).data)) {
            const paginatedData = oldData as PaginatedResponse<Task>;
            return {
              ...paginatedData,
              data: paginatedData.data.map(task => 
                task.id === variables.id ? { ...task, status: variables.status } : task
              )
            };
          }
          
          // Handle single task response structure
          if ('data' in oldData && typeof (oldData as any).data === 'object') {
            const singleData = oldData as ApiResponse<Task>;
            if (singleData.data.id === variables.id) {
              return { ...singleData, data: { ...singleData.data, status: variables.status } };
            }
            return singleData;
          }
          
          // Handle array structure directly
          if (Array.isArray(oldData)) {
            return oldData.map(task => 
              task.id === variables.id ? { ...task, status: variables.status } : task
            );
          }
          
          return oldData;
        }
      );
      
      // Invalidate counts
      queryClient.invalidateQueries({ queryKey: ['task-management-counts'] });
      
      // Update individual task query
      queryClient.setQueryData<ApiResponse<Task>>(
        ['task-management', variables.id],
        (oldData) => {
          if (!oldData) return { success: true, data: data.data };
          return { ...oldData, data: { ...oldData.data, status: variables.status } };
        }
      );
    },
    meta: {
      successMessage: 'Task status updated',
      errorMessage: 'Could not update task status'
    }
  });
};

export const useDeleteTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation<ApiResponse<void>, unknown, string>({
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
    onError: (error: unknown) => {
      console.error('💥 Delete mutation failed:', error);
      if (isAxiosError(error)) {
        console.error('Error details:', error.response?.data);
      }
    },
    meta: {
      successMessage: 'Task deleted successfully',
      errorMessage: 'Could not delete task'
    }
  });
};


// export const useVirtualAssistants = () => {
//   return useQuery<ApiResponse<User[]>>({
//     queryKey: ['virtual-assistants'],
//     queryFn: async () => {
//       try {
//         // Use the correct endpoint that already exists
//         const { data } = await axios.get<ApiResponse<any>>('/va');
        
//         // Transform the response to match your User type
//         // Your backend returns: { success: true, data: { va_assistants: [...] } }
//         const transformedData = {
//           success: data.success,
//           data: data.data.va_assistants.map((va: any) => ({
//             id: va.id,
//             name: `${va.first_name || ''} ${va.last_name || ''}`.trim() || va.email,
//             email: va.email,
//             avatar: va.avatar_url || null,
//             role: 'virtual_assistant'
//           }))
//         };
        
//         return transformedData;
//       } catch (error) {
//         console.error('Error fetching virtual assistants:', error);
//         // Return empty array instead of throwing error to prevent UI breakage
//         return { success: true, data: [] };
//       }
//     },
//     retry: 1,
//   });
// };

export const useVirtualAssistants = () => {
  return useQuery<ApiResponse<User[]>>({
    queryKey: ['virtual-assistants'],
    queryFn: async () => {
      try {
        // Use the correct endpoint - remove the extra /api
        const { data } = await axios.get<ApiResponse<any>>('/va');
        
        console.log('VA API response:', data);
        
        // Your backend returns empty array when no VAs exist
        if (data.success) {
          const transformedData = {
            success: data.success,
            data: data.data.map((va: any) => ({
              id: va.id,
              name: `${va.first_name || ''} ${va.last_name || ''}`.trim() || va.email,
              email: va.email,
              avatar: va.avatar_url || null,
              role: 'virtual_assistant'
            }))
          };
          return transformedData;
        }
        
        return { success: true, data: [] };
      } catch (error) {
        console.error('Error fetching virtual assistants:', error);
        return { success: true, data: [] };
      }
    },
    retry: 1,
  });
};



export const useUser = (id: string | null) => {
  return useQuery<ApiResponse<User>>({
    queryKey: ['user', id],
    queryFn: async () => {
      try {
        const { data } = await axios.get<ApiResponse<User>>(`/users/${id}`);
        return data;
      } catch (error) {
        console.error('Error fetching user:', error);
        throw error;
      }
    },
    enabled: !!id,
    retry: 1,
  });
};

// Hook to get tasks assigned to a specific user
export const useUserTasks = (userId: string | null) => {
  return useQuery<PaginatedResponse<Task>>({
    queryKey: ['user-tasks', userId],
    queryFn: async () => {
      try {
        const { data } = await axios.get<PaginatedResponse<Task>>('/task-management', {
          params: { 
            assignedTo: userId,
            include: 'assignedUser'
          }
        });
        return data;
      } catch (error) {
        console.error('Error fetching user tasks:', error);
        throw error;
      }
    },
    enabled: !!userId,
    retry: 1,
  });
};

// Hook to search virtual assistants
export const useSearchVirtualAssistants = (searchTerm: string) => {
  return useQuery<ApiResponse<User[]>>({
    queryKey: ['search-virtual-assistants', searchTerm],
    queryFn: async () => {
      try {
        const { data } = await axios.get<ApiResponse<User[]>>('/users/virtual-assistants/search', {
          params: { q: searchTerm }
        });
        return data;
      } catch (error) {
        console.error('Error searching virtual assistants:', error);
        throw error;
      }
    },
    enabled: searchTerm.length > 2, // Only search when term has at least 3 characters
    retry: 1,
  });
};

// Hook to get task statistics by user
export const useUserTaskStats = (userId: string | null) => {
  return useQuery<ApiResponse<{
    total: number;
    todo: number;
    in_progress: number;
    completed: number;
    overdue: number;
  }>>({
    queryKey: ['user-task-stats', userId],
    queryFn: async () => {
      try {
        const { data } = await axios.get<ApiResponse<any>>(`/users/${userId}/task-stats`);
        return data;
      } catch (error) {
        console.error('Error fetching user task stats:', error);
        throw error;
      }
    },
    enabled: !!userId,
    retry: 1,
  });
};

// Hook to bulk update task assignments
export const useBulkAssignTasks = () => {
  const queryClient = useQueryClient();
  
  return useMutation<ApiResponse<void>, unknown, { taskIds: string[]; userId: string | null }>({
    mutationFn: async ({ taskIds, userId }) => {
      try {
        const { data } = await axios.patch<ApiResponse<void>>('/task-management/bulk-assign', {
          taskIds,
          assignedTo: userId
        });
        return data;
      } catch (error) {
        console.error('Error bulk assigning tasks:', error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task-management'] });
      queryClient.invalidateQueries({ queryKey: ['task-management-counts'] });
    },
    meta: {
      successMessage: 'Tasks assigned successfully',
      errorMessage: 'Could not assign tasks'
    }
  });
};

// Hook to get tasks due soon
export const useDueSoonTasks = (days: number = 7) => {
  return useQuery<PaginatedResponse<Task>>({
    queryKey: ['due-soon-tasks', days],
    queryFn: async () => {
      try {
        const { data } = await axios.get<PaginatedResponse<Task>>('/task-management/due-soon', {
          params: { 
            days,
            include: 'assignedUser'
          }
        });
        return data;
      } catch (error) {
        console.error('Error fetching due soon tasks:', error);
        throw error;
      }
    },
    retry: 1,
  });
};