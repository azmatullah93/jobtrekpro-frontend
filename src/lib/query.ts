import { MutationCache, QueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

export const queryClient = new QueryClient({
  mutationCache: new MutationCache({
    onSuccess: (_data, _variables, _context, mutation) => {
      if (mutation.meta?.successMessage) {
        const message =
          mutation.meta.successMessage instanceof Function
            ? mutation.meta.successMessage(_data)
            : mutation.meta.successMessage

        toast.success(message)
      }
    },
    onError: (_error, _variables, _context, mutation) => {
      if (mutation.meta?.errorMessage) {
        const message =
          mutation.meta.errorMessage instanceof Function
            ? mutation.meta.errorMessage(_error)
            : mutation.meta.errorMessage

        toast.error(message || _error.message)
      }
    },
    onSettled: (_data, _error, _variables, _context, mutation) => {
      if (mutation.meta?.invalidateQueries) {
        const queryKey =
          mutation.meta.invalidateQueries instanceof Function
            ? mutation.meta.invalidateQueries(_data, _error)
            : mutation.meta.invalidateQueries

        queryClient.invalidateQueries({ queryKey })
      }
    }
  })
})
