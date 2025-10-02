import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useAuth } from '@/contexts/AuthContext'
import { OPEN_EDIT_INBOX_GROUP_MODAL } from '@/features/inbox/events'
import { useUpdateChatGroup } from '@/features/inbox/hooks'
import { useInbox } from '@/features/inbox/hooks/use-inbox'
import { UpdateChatGroup, UpdateChatGroupSchema } from '@/features/inbox/schemas'
import { InboxContact } from '@/features/inbox/schemas/inbox-contact.schema'
import { useEvent } from '@/hooks'
import { Id } from '@/lib/schemas'
import { zodResolver } from '@/lib/utils'
import { useDisclosure } from '@mantine/hooks'
import { Loader2, Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'

export default function EditChatGroupModal() {
    const { user } = useAuth()
    const { on } = useEvent()
    const [opened, handlers] = useDisclosure(false)
    const [participants, setParticipants] = useState<(InboxContact & { added: boolean })[]>([])
    const { contacts, activeChat } = useInbox()
    const { mutate, isPending } = useUpdateChatGroup(activeChat?.id)

    const form = useForm<UpdateChatGroup>({
        resolver: zodResolver(UpdateChatGroupSchema),
        defaultValues: {
            name: '',
            participants: []
        }
    })

    // Handle opening the modal
    useEffect(() => {
        return on(OPEN_EDIT_INBOX_GROUP_MODAL, () => {
            handlers.open()
        })
    }, [on, handlers])

    // Initialize form and participants when modal opens or active chat changes
    useEffect(() => {
        if (activeChat) {
            // Set form values based on active chat
            form.setValue('name', activeChat.name || '')

            // Convert existing participants to form format
            const existingParticipants = activeChat.participants.map((participant) => ({
                id: participant.participantId,
                type: participant.participantType === 'user' ? ('user' as const) : ('client' as const)
            }))
            form.setValue('participants', existingParticipants)
        }
    }, [activeChat, form])

    // Convert contacts to participants when contacts are available
    useEffect(() => {
        if (contacts.length > 0) {
            const filteredContacts = contacts.filter((contact) => {
                // Exclude current user from participants
                if ('userId' in contact && contact.userId) {
                    return contact.userId !== user?.id
                }
                // Include clients (they don't have userId)
                return contact.role === 'client'
            })

            // Mark existing participants as added
            const participantsWithStatus = filteredContacts.map((contact) => {
                const isExistingParticipant = activeChat?.participants.some((participant) => {
                    if (contact.role === 'client') {
                        return participant.participantId === contact.id
                    } else {
                        return participant.participantId === (contact as InboxContact & { userId: string }).userId
                    }
                })

                return { ...contact, added: !!isExistingParticipant }
            })

            setParticipants(participantsWithStatus)
        }
    }, [contacts, user?.id, activeChat])

    useEffect(() => {
        form.setValue(
            'participants',
            participants
                .filter((participant) => participant.added)
                .map((participant) => ({
                    id:
                        participant.role === 'client'
                            ? participant.id
                            : (participant as InboxContact & { userId: string }).userId,
                    type: participant.role === 'client' ? 'client' : 'user'
                }))
        )
    }, [form, participants])

    const handleSubmit = (data: UpdateChatGroup) => {
        console.log('Updating group...')

        mutate(data, {
            onSuccess: (response) => {
                // Chat will be updated automatically by the chat groups refetch
                close()
            }
        })
    }

    const close = () => {
        if (isPending) {
            return
        }

        handlers.close()
        form.reset()
        setParticipants([])
    }

    const addParticipant = (participantId: Id) => {
        setParticipants(participants.map((p) => (p.id === participantId ? { ...p, added: true } : p)))
    }

    const removeParticipant = (participantId: Id) => {
        setParticipants(participants.map((p) => (p.id === participantId ? { ...p, added: false } : p)))
    }

    return (
        <Dialog open={opened} onOpenChange={(opened) => (opened ? handlers.open() : close())}>
            <DialogContent
                className="sm:max-w-[50vw] max-h-[70vh] overflow-y-auto custom-scrollbar"
                closeButton={false}
            >
                <DialogHeader className="flex flex-row justify-between items-center mb-4">
                    <DialogTitle className="text-3xl font-bold">Edit Group</DialogTitle>
                    <Button type="button" size="icon" onClick={close} className="p-0 rounded-full size-10">
                        <X className="!size-6" />
                    </Button>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-y-10">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Group Name</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Name" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="flex items-center gap-x-6 justify-between">
                            <span className="font-semibold text-sm">Add Participants</span>
                            <div className="relative flex grow bg-[#F5F8FF] border border-[#D1D5DB] items-center px-2 rounded-md h-11">
                                <Search className="absolute top-1/2 left-2 -translate-y-1/2 size-[1.125rem] text-muted-foreground shrink-0" />
                                <Input
                                    placeholder="Search participants..."
                                    // value={search}
                                    // onChange={(e) => setSearch(e.target.value)}
                                    className="bg-transparent text-sm border-none focus-visible:ring-0 focus-visible:ring-offset-0 rounded-none ml-4"
                                />
                                <Button
                                    className="shrink-0 py-0 px-2 w-20 h-7 rounded-sm"
                                    size="icon"
                                    // onClick={() => setUpdatedSearch(search)}
                                >
                                    Search
                                </Button>
                            </div>
                        </div>

                        <div className="flex flex-col gap-y-4">
                            <span className="font-semibold text-sm">Participants List</span>
                            {contacts.length === 0 ? (
                                <Skeleton className="w-full h-10" />
                            ) : (
                                <>
                                    {/* <ParticipantsTable participants={participants} setParticipants={setParticipants} /> */}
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
                                            {participants.map((participant, idx) => {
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
                                                                variant={participant.added ? 'destructive' : 'default'}
                                                                size="sm"
                                                                className="h-8 w-24 rounded-sm"
                                                                onClick={() =>
                                                                    participant.added
                                                                        ? removeParticipant(participant.id)
                                                                        : addParticipant(participant.id)
                                                                }
                                                            >
                                                                <span>{participant.added ? 'Remove' : 'Add'}</span>
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                )
                                            })}
                                        </TableBody>
                                    </Table>
                                    {form.formState.errors.participants && (
                                        <p className="text-sm text-destructive">
                                            {form.formState.errors.participants.message}
                                        </p>
                                    )}
                                </>
                            )}
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="secondary" onClick={close} disabled={isPending}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isPending}>
                                {isPending && <Loader2 className="size-4 animate-spin" />}
                                {isPending ? 'Updating...' : 'Update Group'}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
