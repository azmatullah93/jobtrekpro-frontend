import { Channel } from 'pusher-js'
import { createContext } from 'react'
import { ChatGroupModel } from '../schemas'
import { InboxContact } from '../schemas/inbox-contact.schema'

export interface InboxContextType {
    contacts: InboxContact[]
    setContacts: (contacts: InboxContact[]) => void
    addContact: (contact: InboxContact) => void
    removeContact: (contact: InboxContact) => void
    online: InboxContact[]
    isOnline: (id: InboxContact['id']) => boolean
    isOffline: (id: InboxContact['id']) => boolean
    lastSeen: Record<InboxContact['id'], string | null>
    chats: ChatGroupModel[]
    setChats: (chats: ChatGroupModel[]) => void
    addChat: (chat: ChatGroupModel) => void
    removeChat: (chat: ChatGroupModel) => void
    activeChatId: ChatGroupModel['id'] | null
    activeChat: ChatGroupModel | null
    setActiveChatId: (activeChatId: ChatGroupModel['id'] | null) => void
    // Channel binding functionality
    chatChannel: Channel | null
    // Typing indicators
    typingUsers: string[]
}

export const InboxContext = createContext<InboxContextType | null>(null)
