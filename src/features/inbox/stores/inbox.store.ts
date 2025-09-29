import { create } from 'zustand'
import { ChatGroupModel } from '../schemas'

interface InboxState {
    chats: ChatGroupModel[]
    activeChatId: ChatGroupModel['id'] | null
    setChats: (chats: ChatGroupModel[]) => void
    setActiveChatId: (activeChatId: ChatGroupModel['id'] | null) => void
}

export const useInboxStore = create<InboxState>((set) => ({
    chats: [],
    activeChatId: null,
    setChats: (chats) => set({ chats }),
    setActiveChatId: (activeChatId) => set({ activeChatId })
}))
