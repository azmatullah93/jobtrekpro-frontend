import { UserModel } from '@/features/user/user.schema'
import api from '@/lib/axios'
import { ApiResponse } from '@/types/common'
import { useMutation, useQuery } from '@tanstack/react-query'
import { ChatGroupContact, ChatGroupModel, CreateChatGroup, UpdateChatGroup } from '../schemas'

export const useChatGroupContacts = () => {
    return useQuery({
        queryKey: ['chat-group-contacts'],
        queryFn: async () => {
            const { data } = await api.get<ApiResponse<ChatGroupContact[]>>('/chats/contacts')

            return data
        }
    })
}

export const useChatGroups = () => {
    return useQuery({
        queryKey: ['chat-groups'],
        queryFn: async () => {
            const { data } = await api.get<ApiResponse<ChatGroupModel[]>>('/chats')

            return data
        }
    })
}

export const useChatGroup = (chatGroupId: ChatGroupModel['id']) => {
    return useQuery({
        enabled: !!chatGroupId,
        queryKey: ['chat-group', chatGroupId],
        queryFn: async () => {
            const { data } = await api.get<ApiResponse<ChatGroupModel>>(`/chats/${chatGroupId}`)

            return data
        }
    })
}

export const useCreateChatGroup = () => {
    return useMutation({
        mutationFn: async (chatGroup: CreateChatGroup) => {
            const { data } = await api.post<ApiResponse<ChatGroupModel>>('/chats', chatGroup)

            return data
        },
        meta: {
            successMessage: 'Chat group created',
            errorMessage: 'Could not create chat group',
            invalidateQueries: ['chat-groups']
        }
    })
}

export const useUpdateChatGroup = (chatId?: string) => {
    return useMutation({
        mutationFn: async (chatGroup: UpdateChatGroup) => {
            const endpoint = chatId ? `/chats/${chatId}` : '/chats'
            const { data } = await api.put<ApiResponse<ChatGroupModel>>(endpoint, chatGroup)

            return data
        },
        meta: {
            successMessage: 'Chat group updated',
            errorMessage: 'Could not update chat group',
            invalidateQueries: ['chat-groups']
        }
    })
}

export const useCreateIndividualChatGroup = () => {
    return useMutation({
        mutationFn: async (userId: UserModel['id']) => {
            const { data } = await api.post<ApiResponse<ChatGroupModel>>(`/chats/start`, { userId })

            return data
        },
        meta: {
            errorMessage: 'Could not create chat group',
            invalidateQueries: ['chat-groups']
        }
    })
}
