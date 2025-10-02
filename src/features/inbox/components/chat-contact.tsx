import { useAuth } from '@/contexts/AuthContext'
import { usePresence } from '@/hooks/use-presence'
import { cn, initials } from '@/lib/utils'
import moment from 'moment'
import { ComponentProps, useMemo } from 'react'
import { ChatGroupModel, ChatGroupUserParticipantModel } from '../schemas'
import { useInboxStore } from '../stores'

interface Props extends ComponentProps<'div'> {
    chatGroup: ChatGroupModel
}

export default function ChatContact({ chatGroup, ...props }: Props) {
    const { user } = useAuth()
    const { activeChatId } = useInboxStore()
    const { isOnline } = usePresence()

    const otherParticipants = chatGroup.participants.filter((p) => p.participantId !== user?.id)
    const otherUserParticipants = otherParticipants.filter(
        (p) => p.participantType === 'user'
    ) as ChatGroupUserParticipantModel[]

    const name = chatGroup.type === 'Individual' ? otherUserParticipants[0].user.profile.firstName : chatGroup.name
    const avatar = chatGroup.type === 'Individual' ? otherUserParticipants[0].user.profile.logoUrl : null
    const lastMessageTime = chatGroup.lastActivityAt ? moment(chatGroup.lastActivityAt).fromNow() : ''
    const online = isOnline(otherUserParticipants[0].user.id)

    const lastMessage = useMemo(() => {
        const message = chatGroup.messages?.[0]

        if (!message) return 'No messages yet'

        if (message.type === 'System') {
            if (!message.metadata) {
                return 'Unknown system message'
            }

            switch (message.metadata.type) {
                case 'group_created':
                    return 'Group created'
                case 'member_added':
                    return 'Member added'
                case 'member_removed':
                    return 'Member removed'
                case 'group_updated':
                    return 'Group updated'
                default:
                    return 'Unknown system message'
            }
        }

        const participant = otherParticipants.find(
            (p) =>
                p.participantId === message?.participant.participantId &&
                p.participantType === message?.participant.participantType
        )!

        const name =
            message.participant.participantType === 'user' && message.participant.participantId === user?.id
                ? 'You'
                : participant.participantType === 'user'
                  ? participant.user.profile.firstName
                  : participant.client.name

        return message.type === 'File' ? `${name} sent a file` : `${name}: ${message.content}`
    }, [chatGroup.messages, otherParticipants, user])

    return (
        <div
            className={cn(
                'h-20 flex items-stretch px-6 cursor-pointer transition-colors py-1 border-b border-[#D1D5DB]',
                activeChatId === chatGroup.id ? 'bg-[#F6F7F9]' : 'hover:bg-[#F6F7F9]'
            )}
            {...props}
        >
            <div className="flex items-center justify-between w-full">
                {/* Avatar */}
                <div className="relative size-14 shrink-0 bg-muted-foreground/40 rounded-full bg-blue-500">
                    {avatar ? (
                        <img src={avatar} alt={chatGroup.name} className="size-full object-cover object-center" />
                    ) : (
                        <span className="text-white font-medium text bg-blue-500 w-full h-full rounded-full flex items-center justify-center">
                            {initials(chatGroup.name)}
                        </span>
                    )}
                    {chatGroup.type === 'Individual' && (
                        <div
                            className={cn(
                                'absolute bottom-0 right-0 bg-muted-foreground/40 border-[3px] border-white size-4 rounded-full',
                                online ? 'bg-[#02B25F]' : 'bg-[#CECDCD]'
                            )}
                        />
                    )}
                </div>

                {/* Name */}
                <div className="flex flex-col ml-4 gap-y-1 grow">
                    <span className="text-lg font-semibold">{name}</span>
                    <span className="text-[#6B7280] line-clamp-1">{lastMessage}</span>
                </div>

                <div className="flex flex-col justify-between items-end shrink-0 h-full pb-2.5">
                    <span className="text-[#6B7280] font-medium text-sm">{lastMessageTime}</span>

                    {/* {unreadCount && unreadCount > 0 && (
                        <div className="h-6 w-10 inline-flex items-center justify-center rounded-full bg-primary">
                            <span className="fond-bold text-white text-sm">{unreadCount}</span>
                        </div>
                    )} */}
                </div>
            </div>
        </div>
    )
}
