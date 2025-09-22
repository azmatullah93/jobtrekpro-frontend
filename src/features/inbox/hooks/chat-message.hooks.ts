import api from '@/lib/axios'
import { ApiResponse } from '@/types/common'
import { useMutation, useQuery } from '@tanstack/react-query'
import { ChatGroupModel, ChatMessage, ChatMessageModel } from '../schemas'

export const useChatMessages = (chatGroupId: ChatGroupModel['id']) => {
  return useQuery({
    enabled: !!chatGroupId,
    queryKey: ['chat-messages', chatGroupId],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<ChatMessageModel[]>>(`/chats/${chatGroupId}/messages`)

      return data
    }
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
      errorMessage: 'Could not send message',
      invalidateQueries: ['chat-messages', chatGroupId]
    }
  })
}
