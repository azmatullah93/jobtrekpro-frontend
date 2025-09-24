import { Skeleton } from '@/components/ui/skeleton'
import { initials } from '@/lib/utils'
import moment from 'moment'
import { ChatMessageComposer } from '.'
import { useChatGroup } from '../hooks'
import { ChatGroupModel } from '../schemas'
import ChatMessageArea from './chat-message-area'

interface Props {
  chatGroupId: ChatGroupModel['id']
}

export default function ChatPreview({ chatGroupId }: Props) {
  const { data: chatGroup, isLoading } = useChatGroup(chatGroupId)

  if (!chatGroupId) {
    return (
      <div className="grow flex items-center justify-center p-4 h-full">
        <p className="text-muted-foreground">Select a chat to start messaging 😊</p>
      </div>
    )
  }

  return (
    <>
      <div className="h-20 flex items-center gap-x-6 px-6 border-b border-[#D1D5DB] py-4">
        {isLoading ? (
          <Skeleton className="size-14 shrink-0 rounded-full" />
        ) : (
          <div className="relative size-14 shrink-0 bg-muted-foreground/40 rounded-full bg-blue-500">
            <span className="text-white font-medium text bg-blue-500 w-full h-full rounded-full flex items-center justify-center">
              {initials(chatGroup.data.name)}
            </span>
            <div className="absolute bottom-0 right-0 border-[3px] border-white size-4 rounded-full bg-[#CECDCD]" />
          </div>
        )}

        {/* Name */}
        <div className="flex flex-col gap-y-1 items-start">
          {isLoading ? (
            <>
              <Skeleton className="h-6 w-40 rounded" />
              <Skeleton className="h-4 w-36 rounded" />
            </>
          ) : (
            <>
              <span className="text-lg font-semibold">{chatGroup.data.name}</span>
              <span className="text-[#6B7280] line-clamp-1">
                Last seen {moment(chatGroup.data.lastActivityAt).fromNow()}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="h-14 px-10 flex items-center justify-between bg-[#F5F8FF]">
        {isLoading ? (
          <Skeleton className="h-8 w-28 rounded" />
        ) : (
          <div className="rounded-md bg-white inline-flex items-center justify-center w-28 h-8">
            <span className="font-medium">Wed 01, Aug</span>
          </div>
        )}

        <div className="flex items-center gap-x-2 divide-[#D1D5DB]">
          {isLoading ? (
            <Skeleton className="h-6 w-24 rounded shrink-0" />
          ) : (
            <span className="text-primary font-medium">View Job</span>
          )}
          <span className="w-px h-4 bg-[#D1D5DB]" />
          {isLoading ? (
            <Skeleton className="h-6 w-24 rounded shrink-0" />
          ) : (
            <span className="text-primary font-medium">Client Info</span>
          )}
        </div>
      </div>

      <ChatMessageArea chatGroupId={chatGroupId} className="grow" />

      <ChatMessageComposer chatGroupId={chatGroupId} className="border-t border-[#D1D5DB]" />
    </>
  )
}
