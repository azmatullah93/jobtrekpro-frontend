import moment from 'moment'
import { Fragment } from 'react'
import { ChatContact } from '.'
import { useChatGroups } from '../hooks'
import { ChatGroupModel } from '../schemas'

interface Props {
  activeChatGroupId: ChatGroupModel['id']
  setActiveChatGroupId: (chatGroupId: ChatGroupModel['id']) => void
}

export default function ChatGroupList({ activeChatGroupId, setActiveChatGroupId }: Props) {
  const { data: chatGroups } = useChatGroups()

  return (
    <Fragment>
      {chatGroups?.data.length === 0 && (
        <div className="grow flex items-center justify-center p-4 h-full">
          <p className="text-sm text-muted-foreground">No chats yet 😢</p>
        </div>
      )}

      {chatGroups?.data.map((chatGroup) => (
        <ChatContact
          key={chatGroup.id}
          name={chatGroup.name}
          lastMessage="Last message"
          lastMessageTime={moment(chatGroup.lastActivityAt).fromNow()}
          onClick={() => setActiveChatGroupId(chatGroup.id)}
        />
      ))}
    </Fragment>
  )
}
