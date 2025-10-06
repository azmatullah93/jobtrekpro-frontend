import { Fragment } from 'react'
import { ChatContact } from '.'
import { useInbox } from '../hooks/use-inbox'
import { ChatGroupModel } from '../schemas'

interface Props {
    activeChatGroupId: ChatGroupModel['id']
    setActiveChatGroupId: (chatGroupId: ChatGroupModel['id']) => void
}

export default function ChatGroupList() {
    const { chats } = useInbox()
    const { setActiveChatId } = useInbox()

    return (
        <Fragment>
            {chats.length === 0 && (
                <div className="grow flex items-center justify-center p-4 h-full">
                    <p className="text-sm text-muted-foreground">No chats yet 😢</p>
                </div>
            )}

            {chats.map((chatGroup) => {
                return (
                    <ChatContact
                        key={chatGroup.id}
                        chatGroup={chatGroup}
                        onClick={() => setActiveChatId(chatGroup.id)}
                    />
                )
            })}
        </Fragment>
    )
}
