import { Button } from '@/components/ui/button'
import { useEvent } from '@/hooks'
import { Plus } from 'lucide-react'
import { OPEN_CREATE_INBOX_GROUP_MODAL, OPEN_CREATE_INBOX_MESSAGE_MODAL } from '../events'

export default function InboxHeader() {
    const { emit } = useEvent()

    return (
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

                <Button
                    onClick={() => emit(OPEN_CREATE_INBOX_MESSAGE_MODAL)}
                    size="lg"
                    className="px-3.5 gap-x-2 font-bold"
                >
                    <Plus className="size-5" />
                    <span>New Message</span>
                </Button>
            </div>
        </div>
    )
}
