import { useEvent } from '@/hooks'
import { useState } from 'react'
import { ChatGroupList, ChatModals, ChatPreview, GroupModals, InboxHeader } from '../components'
import { ChatGroupModel } from '../schemas'

export default function Inbox() {
    const { emit } = useEvent()
    const [activeChatGroupId, setActiveChatGroupId] = useState<ChatGroupModel['id'] | null>(null)

    // const chats = useInboxStore()

    return (
        <div className="flex flex-col">
            <InboxHeader />

            <GroupModals />
            <ChatModals />

            <div className="bg-white rounded-2xl mt-10">
                <div className="flex h-[900px]">
                    <div className="w-[450px] border-r border-border shrink-0 py-10 h-full">
                        <div className="h-20 flex items-center px-6 border-b border-[#D1D5DB]">
                            <h2 className="font-semibold text-2xl">Messages</h2>
                        </div>

                        <ChatGroupList />
                    </div>
                    <div className="grow pt-10 flex flex-col">
                        <ChatPreview chatGroupId={activeChatGroupId} />
                    </div>
                </div>
            </div>
        </div>
    )
}
