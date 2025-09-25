import api from '@/lib/axios'
import { ApiResponse } from '@/types/common'
import { useQuery } from '@tanstack/react-query'
import { VaModel } from '../schemas'

export const useVas = () => {
  return useQuery({
    queryKey: ['vas'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<VaModel[]>>('va')

      return data
    }
  })
}
