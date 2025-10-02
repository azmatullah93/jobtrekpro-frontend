import api from '@/lib/axios'
import { ApiResponse } from '@/types/common'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Upload, UploadModel } from '../schemas/upload.schema'

export function useCreateUpload() {
    return useMutation<ApiResponse<UploadModel>, Error, Upload>({
        mutationFn: async ({ file, attachableType, attachableId }) => {
            const formData = new FormData()
            formData.append('file', file)
            if (attachableType) {
                formData.append('attachableType', attachableType)
            }
            if (attachableId) {
                formData.append('attachableId', attachableId)
            }

            const { data } = await api.post<ApiResponse<UploadModel>>('/uploads', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })

            return data
        },
        meta: {
            successMessage: 'File uploaded successfully',
            errorMessage: 'Failed to upload file'
        }
    })
}

export function useUpload(id?: UploadModel['id']) {
    return useQuery<ApiResponse<UploadModel>>({
        queryKey: ['uploads', id],
        queryFn: async () => {
            const { data } = await api.get<ApiResponse<UploadModel>>(`/uploads/${id}`)
            return data
        },
        enabled: !!id
    })
}

export function useDeleteUpload() {
    return useMutation<ApiResponse<void>, Error, string>({
        mutationFn: async (id: UploadModel['id']) => {
            const { data } = await api.delete<ApiResponse<void>>(`/uploads/${id}`)
            return data
        },
        meta: {
            successMessage: 'File deleted successfully',
            errorMessage: 'Failed to delete file',
            invalidateQueries: ['uploads']
        }
    })
}
