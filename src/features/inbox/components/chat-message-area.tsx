import { useAuth } from '@/contexts/AuthContext'
import pusher from '@/lib/pusher'
import { cn } from '@/lib/utils'
import moment from 'moment'
import { ComponentProps, useEffect } from 'react'
import { ChatMessage, ChatMessageSkeleton } from '.'
import { useChatMessages, useMessageStore } from '../hooks'
import { ChatGroupModel, ChatMessageModel } from '../schemas'

interface Props extends ComponentProps<'div'> {
  chatGroupId: ChatGroupModel['id']
}

export default function ChatMessageArea({ chatGroupId, className, ...props }: Props) {
  const { user } = useAuth()
  const { data, isLoading, isSuccess, refetch } = useChatMessages(chatGroupId, {
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false
  })
  const { push, pushMany, messages, clear } = useMessageStore([])

  useEffect(() => {
    if (isSuccess && data) {
      pushMany(data.data)
    }
  }, [data, isSuccess, pushMany])

  useEffect(() => {
    const channelId = `private-chat-group-${chatGroupId}`
    const channel = pusher.subscribe(channelId)

    channel.bind('message:created', (data: ChatMessageModel) => {
      push(data)
    })

    return () => {
      pusher.unsubscribe(channelId)
      clear()
    }
  }, [chatGroupId, clear, push])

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

            if (message.participant.participantType === 'user') {
              const { profile } = message.participant.user

              name = profile.fullName || `${profile.firstName} ${profile.lastName}`
            } else {
              name = message.participant.client.name
            }

            return (
              <ChatMessage
                key={message.id}
                name={name}
                time={moment(message.createdAt).format('h:mm A')}
                sent={message.participant.participantType === 'user' && user.id === message.participant.user.id}
              >
                {message.content}
              </ChatMessage>
            )
          })}
        </>
      )}
    </div>
  )
}
