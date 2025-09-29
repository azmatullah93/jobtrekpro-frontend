import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useAuth } from '@/contexts/AuthContext'
import { useBusinessDirectory } from '@/features/business/hooks'
import { AdminUser, ContractorUser, MixedBusinessDirectory, VAUser } from '@/features/business/schemas'
import { OPEN_CREATE_INBOX_MESSAGE_MODAL } from '@/features/inbox/events'
import { useCreateIndividualChatGroup } from '@/features/inbox/hooks'
import { useEvent } from '@/hooks'
import { useDisclosure } from '@mantine/hooks'
import { X } from 'lucide-react'
import { useEffect, useState } from 'react'

export default function CreateIndividualChatModal() {
    const { user } = useAuth()
    const { on } = useEvent()
    const [opened, handlers] = useDisclosure(false)
    const [members, setMembers] = useState<MixedBusinessDirectory[]>([])
    const { mutate, isPending } = useCreateIndividualChatGroup()
    const userMembers = members.filter((member) => member.role !== 'client') as (AdminUser | VAUser | ContractorUser)[]

    const {
        data: businessDirectory,
        isLoading: isLoadingBusinessDirectory,
        refetch: refetchBusinessDirectory
    } = useBusinessDirectory()

    // Handle opening the modal
    useEffect(() => {
        return on(OPEN_CREATE_INBOX_MESSAGE_MODAL, () => {
            handlers.open()

            if (!isLoadingBusinessDirectory) {
                refetchBusinessDirectory()
            }
        })
    }, [on, handlers, isLoadingBusinessDirectory, refetchBusinessDirectory])

    useEffect(() => {
        if (businessDirectory && !isLoadingBusinessDirectory) {
            setMembers(
                [
                    businessDirectory.data.admin,
                    ...businessDirectory.data.vas,
                    ...businessDirectory.data.contractors,
                    ...businessDirectory.data.clients
                ].filter((participant) => (participant.role !== 'client' ? participant.userId !== user?.id : true))
            )
        }
    }, [businessDirectory, isLoadingBusinessDirectory, user?.id])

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
                    {isLoadingBusinessDirectory ? (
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
                                                            mutate(participant.userId, {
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
