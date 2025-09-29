import api from '@/lib/axios'
import { wait } from '@/lib/utils'
import { ApiResponse } from '@/types/common'
import { UseQueryOptions, useMutation, useQuery } from '@tanstack/react-query'
import { ChatGroupModel, ChatMessage, ChatMessageModel } from '../schemas'

export const useChatMessages = (
    chatGroupId: ChatGroupModel['id'],
    options?: Partial<UseQueryOptions<ApiResponse<ChatMessageModel[]>>>
) => {
    return useQuery({
        enabled: !!chatGroupId,
        queryKey: ['chat-messages', chatGroupId],
        queryFn: async () => {
            await wait(1000)
            const { data } = await api.get<ApiResponse<ChatMessageModel[]>>(`/chats/${chatGroupId}/messages`)

            return data
        },
        ...options
    })
}

export const useSendChatMessage = (chatGroupId: ChatGroupModel['id']) => {
    return useMutation({
        mutationFn: async (message: ChatMessage) => {
            const { data } = await api.post<ApiResponse<ChatMessageModel>>(`/chats/${chatGroupId}/messages`, message)
            return data
        },
        meta: {
            successMessage: 'Message sent',
            errorMessage: 'Could not send message'
            // invalidateQueries: ['chat-messages', chatGroupId]
        }
    })
}
