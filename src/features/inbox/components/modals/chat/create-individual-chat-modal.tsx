import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useAuth } from '@/contexts/AuthContext'
import { OPEN_CREATE_INBOX_MESSAGE_MODAL } from '@/features/inbox/events'
import { useCreateIndividualChatGroup } from '@/features/inbox/hooks'
import { useInbox } from '@/features/inbox/hooks/use-inbox'
import { InboxContact } from '@/features/inbox/schemas/inbox-contact.schema'
import { useEvent } from '@/hooks'
import { useDisclosure } from '@mantine/hooks'
import { X } from 'lucide-react'
import { useEffect } from 'react'

export default function CreateIndividualChatModal() {
    const { user } = useAuth()
    const { on } = useEvent()
    const [opened, handlers] = useDisclosure(false)
    const { mutate, isPending } = useCreateIndividualChatGroup()
    const { contacts } = useInbox()

    // Filter contacts to only show users (not clients) and exclude current user
    const userMembers = contacts.filter((contact): contact is InboxContact => {
        return contact.role !== 'client' && 'userId' in contact && contact.userId !== user?.id
    })

    // Handle opening the modal
    useEffect(() => {
        return on(OPEN_CREATE_INBOX_MESSAGE_MODAL, () => {
            handlers.open()
        })
    }, [on, handlers])

    return (
        <Dialog open={opened} onOpenChange={(opened) => (opened ? handlers.open() : handlers.close())}>
            <DialogContent
                className="sm:max-w-[50vw] max-h-[70vh] overflow-y-auto custom-scrollbar"
                closeButton={false}
            >
                <DialogHeader className="flex flex-row justify-between items-center mb-4">
                    <DialogTitle className="text-3xl font-bold">Start New Chat</DialogTitle>
                    <Button type="button" size="icon" onClick={handlers.close} className="p-0 rounded-full size-10">
                        <X className="!size-6" />
                    </Button>
                </DialogHeader>

                <div className="flex flex-col gap-y-4">
                    {contacts.length === 0 ? (
                        <Skeleton className="w-full h-10" />
                    ) : (
                        <>
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-[#F6F7F9] !border-0">
                                        <TableHead className="uppercase text-[#6B7280] font-bold text-xs">
                                            NAMES
                                        </TableHead>
                                        <TableHead className="uppercase text-[#6B7280] font-bold text-xs">
                                            ROLES
                                        </TableHead>
                                        <TableHead className="uppercase text-[#6B7280] font-bold text-xs">
                                            ACTIONS
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {userMembers.map((participant, idx) => {
                                        return (
                                            <TableRow className="border-0" key={idx}>
                                                <TableCell>{participant.name}</TableCell>
                                                <TableCell>
                                                    <div className="inline-flex h-8 w-28 items-center justify-center border-2 rounded-md border-[#6B7280] text-[#6B7280] font-bold">
                                                        {participant.role}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        className="h-8 w-24 rounded-sm"
                                                        disabled={isPending}
                                                        onClick={() =>
                                                            mutate((participant as any).userId, {
                                                                onSuccess: () => handlers.close()
                                                            })
                                                        }
                                                    >
                                                        <span>Chat</span>
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        )
                                    })}
                                </TableBody>
                            </Table>
                        </>
                    )}
                </div>

                <DialogFooter>
                    <Button type="button" variant="secondary" onClick={handlers.close}>
                        Cancel
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
