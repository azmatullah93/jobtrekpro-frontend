import api from '@/lib/axios'
import { ApiResponse } from '@/types/common'
import { useQuery } from '@tanstack/react-query'
import { BusinessDirectory } from '../schemas'

export const useBusinessDirectory = () => {
    return useQuery({
        queryKey: ['business-directory'],
        queryFn: async () => {
            const { data } = await api.get<ApiResponse<BusinessDirectory>>('/business/directory')

            return data
        }
    })
}
