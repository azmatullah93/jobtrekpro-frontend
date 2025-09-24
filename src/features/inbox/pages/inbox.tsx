import { Button } from '@/components/ui/button'
import { useEvent } from '@/hooks'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { ChatGroupList, ChatPreview, GroupModals } from '../components'
import { OPEN_CREATE_INBOX_GROUP_MODAL } from '../events'
import { useChatGroups } from '../hooks'
import { ChatGroupModel } from '../schemas'

export default function Inbox() {
  const { emit } = useEvent()
  const { data: chatGroups } = useChatGroups()
  const [activeChatGroupId, setActiveChatGroupId] = useState<ChatGroupModel['id'] | null>(null)

  console.log({ chatGroups })

  return (
    <div className="flex flex-col">
      <div className="flex justify-between">
        <div className="flex flex-col gap-y-2.5">
          <h1 className="text-3xl font-bold">Inbox</h1>
        </div>

        <div className="flex gap-x-4">
          <Button
            onClick={() => emit(OPEN_CREATE_INBOX_GROUP_MODAL)}
            size="lg"
            className="px-3.5 gap-x-2 font-bold text-black bg-blue-100 border-2 border-primary hover:bg-blue-100 hover:border-transparent"
          >
            <Plus className="size-5" />
            <span>New Group Chat</span>
          </Button>

          <Button size="lg" className="px-3.5 gap-x-2 font-bold">
            <Plus className="size-5" />
            <span>New Message</span>
          </Button>
        </div>
      </div>

      <GroupModals />

      <div className="bg-white rounded-2xl mt-10">
        <div className="flex h-[900px]">
          <div className="w-[450px] border-r border-border shrink-0 py-10 h-full">
            <div className="h-20 flex items-center px-6 border-b border-[#D1D5DB]">
              <h2 className="font-semibold text-2xl">Messages</h2>
            </div>

            <ChatGroupList activeChatGroupId={activeChatGroupId} setActiveChatGroupId={setActiveChatGroupId} />
          </div>
          <div className="grow pt-10 flex flex-col">
            <ChatPreview chatGroupId={activeChatGroupId} />
          </div>
        </div>
      </div>
    </div>
  )
}
