import { useAuth } from '@/contexts/AuthContext'
import { useBusinessDirectory } from '@/features/business/hooks'
import { usePresence } from '@/hooks/use-presence'
import pusher from '@/lib/pusher'
import { Channel } from 'pusher-js'
import { ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { InboxContext, InboxContextType } from '../contexts/inbox-context'
import { useChatGroups } from '../hooks'
import { ChatGroupModel } from '../schemas'
import { InboxContact } from '../schemas/inbox-contact.schema'

interface InboxProviderProps {
    children: ReactNode
}

export default function InboxProvider({ children }: InboxProviderProps) {
    const [contacts, setContactsState] = useState<InboxContact[]>([])
    const [chats, setChatsState] = useState<ChatGroupModel[]>([])
    const [activeChatId, setActiveChatIdState] = useState<ChatGroupModel['id'] | null>(null)
    const [typingUsersMap, setTypingUsersMap] = useState<Record<string, number>>({})
    const activeChatChannelRef = useRef<Channel | null>(null)

    const { user } = useAuth()
    const { online: onlineUsers, isOnline: checkIsOnline, isOffline: checkIsOffline, lastSeen } = usePresence()
    const { data: chatGroupsData, isSuccess: chatGroupsSuccess } = useChatGroups()
    const { data: businessDirectoryData, isSuccess: businessDirectorySuccess } = useBusinessDirectory()

    useEffect(() => {
        if (chatGroupsSuccess && chatGroupsData) {
            setChatsState(chatGroupsData.data)
        }
    }, [chatGroupsData, chatGroupsSuccess])

    // Convert business directory to contacts
    useEffect(() => {
        if (businessDirectorySuccess && businessDirectoryData) {
            const { admin, vas, contractors, clients } = businessDirectoryData.data

            setContactsState([admin, ...vas, ...contractors, ...clients])

            console.log('Directory data', businessDirectoryData.data)
            console.log('Contacts', contacts)
        }
    }, [businessDirectoryData, businessDirectorySuccess])

    useEffect(() => {
        if (!activeChatId) {
            activeChatChannelRef.current = null
            setTypingUsersMap({})
            return
        }

        const channelId = `private-chat-group-${activeChatId}`
        const channel = pusher.subscribe(channelId)
        activeChatChannelRef.current = channel

        const handleTypingEvent = (data: { userId: string; firstName: string }) => {
            // Don't save typing events for the current user
            if (data.userId === user?.id) {
                return
            }

            setTypingUsersMap((prev) => ({
                ...prev,
                [data.userId]: Date.now()
            }))
        }

        channel.bind('client-typing', handleTypingEvent)

        return () => {
            channel.unbind('client-typing', handleTypingEvent)
            pusher.unsubscribe(channelId)
            activeChatChannelRef.current = null
            setTypingUsersMap({})
        }
    }, [activeChatId, user])

    // Cleanup old typing entries every second
    useEffect(() => {
        const cleanupInterval = setInterval(() => {
            const now = Date.now()
            const fiveSecondsAgo = now - 3000

            setTypingUsersMap((prev) => {
                const filtered = Object.entries(prev)
                    .filter(([_, timestamp]) => timestamp > fiveSecondsAgo)
                    .reduce(
                        (acc, [userId, timestamp]) => {
                            acc[userId] = timestamp
                            return acc
                        },
                        {} as Record<string, number>
                    )

                return filtered
            })
        }, 1000) // Run every second

        return () => clearInterval(cleanupInterval)
    }, [])

    const setContacts = useCallback((newContacts: InboxContact[]) => {
        setContactsState(newContacts)
    }, [])

    const addContact = useCallback((contact: InboxContact) => {
        setContactsState((prev) => {
            const exists = prev.some((c) => c.id === contact.id)
            if (exists) return prev
            return [...prev, contact]
        })
    }, [])

    const removeContact = useCallback((contact: InboxContact) => {
        setContactsState((prev) => prev.filter((c) => c.id !== contact.id))
    }, [])

    // Chat management methods
    const setChats = useCallback((newChats: ChatGroupModel[]) => {
        setChatsState(newChats)
    }, [])

    const addChat = useCallback((chat: ChatGroupModel) => {
        setChatsState((prev) => {
            const exists = prev.some((c) => c.id === chat.id)
            if (exists) return prev
            return [...prev, chat]
        })
    }, [])

    const removeChat = useCallback((chat: ChatGroupModel) => {
        setChatsState((prev) => prev.filter((c) => c.id !== chat.id))
        // Clear active chat if it's the one being removed
        setActiveChatIdState((prevActiveId) => (prevActiveId === chat.id ? null : prevActiveId))
    }, [])

    // Active chat management
    const setActiveChatId = useCallback((chatId: ChatGroupModel['id'] | null) => {
        setActiveChatIdState(chatId)
    }, [])

    // Computed values
    const online = useMemo(() => {
        return contacts.filter((contact) => {
            // For contacts with userId (admin, va, contractor), check their online status
            if ('userId' in contact && contact.userId) {
                return checkIsOnline(contact.userId)
            }
            // For client contacts without userId, we can't determine online status
            return false
        })
    }, [contacts, checkIsOnline])

    const isOnline = useCallback(
        (id: InboxContact['id']) => {
            const contact = contacts.find((c) => c.id === id)
            if (!contact) return false

            // For contacts with userId, check their online status
            if ('userId' in contact && contact.userId) {
                return checkIsOnline(contact.userId)
            }

            // For client contacts without userId, we can't determine online status
            return false
        },
        [contacts, checkIsOnline]
    )

    const isOffline = useCallback(
        (id: InboxContact['id']) => {
            return !isOnline(id)
        },
        [isOnline]
    )

    const activeChat = useMemo(() => {
        if (!activeChatId) return null
        return chats.find((chat) => chat.id === activeChatId) || null
    }, [chats, activeChatId])

    // Get typing users (users who have typed within the last 5 seconds)
    const typingUsers = useMemo(() => {
        const now = Date.now()
        const fiveSecondsAgo = now - 5000

        return Object.entries(typingUsersMap)
            .filter(([_, timestamp]) => timestamp > fiveSecondsAgo)
            .map(([userId, _]) => {
                // Find the contact by userId (for contacts that have userId property)
                const contact = contacts.find((c) => 'userId' in c && c.userId === userId)
                return contact?.name || ''
            })
            .filter(Boolean) // Remove empty strings
    }, [typingUsersMap, contacts])

    // Context value
    const value: InboxContextType = useMemo(
        () => ({
            contacts,
            setContacts,
            addContact,
            removeContact,
            online,
            isOnline,
            isOffline,
            lastSeen,
            chats,
            setChats,
            addChat,
            removeChat,
            activeChatId,
            activeChat,
            setActiveChatId,
            chatChannel: activeChatChannelRef.current,
            typingUsers
        }),
        [
            contacts,
            setContacts,
            addContact,
            removeContact,
            online,
            isOnline,
            isOffline,
            lastSeen,
            chats,
            setChats,
            addChat,
            removeChat,
            activeChatId,
            activeChat,
            setActiveChatId,
            typingUsers
        ]
    )

    return <InboxContext.Provider value={value}>{children}</InboxContext.Provider>
}
