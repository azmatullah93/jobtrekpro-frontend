import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/utils'
import { ComponentProps, useEffect, useRef } from 'react'
import { ChatMessage, ChatMessageSkeleton } from '.'
import { useChatMessages, useMessageStore } from '../hooks'
import { useInbox } from '../hooks/use-inbox'
import { ChatGroupModel, ChatMessageModel } from '../schemas'

interface Props extends ComponentProps<'div'> {
    chatGroupId: ChatGroupModel['id']
}

export default function ChatMessageArea({ chatGroupId, className, ...props }: Props) {
    const { user } = useAuth()
    const { chatChannel } = useInbox()
    const { push, pushMany, messages, clear } = useMessageStore([])
    const hasInitiallyFetched = useRef(false)

    // Only fetch messages once when chatGroupId changes
    const { data, isLoading, isSuccess } = useChatMessages(chatGroupId, {
        enabled: !!chatGroupId && !hasInitiallyFetched.current,
        refetchOnMount: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false
    })

    // Handle initial message fetch
    useEffect(() => {
        if (isSuccess && data && !hasInitiallyFetched.current) {
            pushMany(data.data)
            hasInitiallyFetched.current = true
        }
    }, [data, isSuccess, pushMany])

    // Reset fetch flag when chatGroupId changes
    useEffect(() => {
        hasInitiallyFetched.current = false
        clear()
    }, [chatGroupId, clear])

    // Bind to message creation events using the channel directly
    useEffect(() => {
        console.log('chatChannel', chatChannel)

        if (!chatChannel) return

        const handleMessageCreated = (data: ChatMessageModel) => {
            push(data)
        }

        // Manually bind to the message creation event
        chatChannel.bind('message:created', handleMessageCreated)

        return () => {
            // Unbind when component unmounts or channel changes
            chatChannel.unbind('message:created', handleMessageCreated)
        }
    }, [chatChannel, push])

    return (
        <div className={cn('flex-col overflow-y-auto px-6 py-10', className)} {...props}>
            {isLoading ? (
                <>
                    <ChatMessageSkeleton />
                    <ChatMessageSkeleton sent className="h-40" />
                    <ChatMessageSkeleton className="h-20" />
                </>
            ) : (
                <>
                    {Array.from(messages).map((message) => {
                        let name = ''

                        if (message.type !== 'System') {
                            if (message.participant.participantType === 'user') {
                                const { profile } = message.participant.user

                                name = profile.fullName || `${profile.firstName} ${profile.lastName}`
                            } else {
                                name = message.participant.client.name
                            }
                        }

                        return <ChatMessage key={message.id} message={message} />
                    })}
                </>
            )}
        </div>
    )
}
