import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/utils'
import moment from 'moment'
import { ComponentProps } from 'react'
import { ChatMessage, ChatMessageSkeleton } from '.'
import { useChatMessages } from '../hooks'
import { ChatGroupModel } from '../schemas'

interface Props extends ComponentProps<'div'> {
  chatGroupId: ChatGroupModel['id']
}

export default function ChatMessageArea({ chatGroupId, className, ...props }: Props) {
  const { data: messages, isLoading } = useChatMessages(chatGroupId)
  const { user } = useAuth()

  console.log({ messages })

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
          {messages.data.map((message) => {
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
          {/* <ChatMessage name="Bella Alex" time="2:32 AM">
            Hi Tom, I hope you’re doing good.
            <br />I hope you’re available at 2:00 PM.
          </ChatMessage>

          <ChatMessage name="Tom" time="2:30 AM" sent>
            Hi, I’m doing great. I hope you’re doing good. I have read your project details and I’m looking forward to
            work on this project.
            <br />
            <br />
            I’m available between 3AM to 4PM.
            <br />
            <br />
            Thank you
          </ChatMessage>

          <ChatMessage name="Bella Alex" time="2:32 AM">
            Okay, That’s great! I’m sending the invoice, please check.
          </ChatMessage>

          <ChatMessage name="Bella Alex" time="2:33 AM" system>
            <strong>Bella</strong> has made the milestone payments. Now, it's your turn to ensure the job is completed
            on time and with high quality.
            <br />
            <br />
            <strong>Title</strong>: ‘Full Work Payment’
            <br />
            <strong>Amount</strong>: $350 AUD
          </ChatMessage> */}
        </>
      )}
    </div>
  )
}
