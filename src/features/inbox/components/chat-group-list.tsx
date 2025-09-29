import { useAuth } from '@/contexts/AuthContext'
import { usePresence } from '@/hooks/use-presence'
import moment from 'moment'
import { Fragment } from 'react'
import { ChatContact } from '.'
import { useChatGroups } from '../hooks'
import { ChatGroupModel, ChatGroupUserParticipantModel } from '../schemas'
import { useInboxStore } from '../stores'

interface Props {
    activeChatGroupId: ChatGroupModel['id']
    setActiveChatGroupId: (chatGroupId: ChatGroupModel['id']) => void
}

export default function ChatGroupList() {
    const { user } = useAuth()
    const { data: chatGroups } = useChatGroups()
    const { setActiveChatId } = useInboxStore()
    const { isOnline } = usePresence()

    return (
        <Fragment>
            {chatGroups?.data.length === 0 && (
                <div className="grow flex items-center justify-center p-4 h-full">
                    <p className="text-sm text-muted-foreground">No chats yet 😢</p>
                </div>
            )}

            {chatGroups?.data.map((chatGroup) => {
                const otherParticipants = chatGroup.participants.filter(
                    (p) => p.participantType === 'user' && p.participantId !== user?.id
                )
                const otherUserParticipants = otherParticipants.filter(
                    (p) => p.participantType === 'user'
                ) as ChatGroupUserParticipantModel[]

                return (
                    <ChatContact
                        key={chatGroup.id}
                        id={chatGroup.id}
                        type={chatGroup.type}
                        name={
                            chatGroup.type === 'Individual'
                                ? otherUserParticipants[0].user.profile.firstName
                                : chatGroup.name
                        }
                        lastMessage="Last message"
                        lastMessageTime={moment(chatGroup.lastActivityAt).fromNow()}
                        onClick={() => setActiveChatId(chatGroup.id)}
                        online={isOnline(otherUserParticipants[0].user.id)}
                    />
                )
            })}
        </Fragment>
    )
}
