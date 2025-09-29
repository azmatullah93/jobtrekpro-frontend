import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useAuth } from '@/contexts/AuthContext'
import { useBusinessDirectory } from '@/features/business/hooks'
import { MixedBusinessDirectory } from '@/features/business/schemas'
import { OPEN_CREATE_INBOX_GROUP_MODAL } from '@/features/inbox/events'
import { useCreateChatGroup } from '@/features/inbox/hooks'
import { CreateChatGroup, CreateChatGroupSchema } from '@/features/inbox/schemas'
import { useEvent } from '@/hooks'
import { Id } from '@/lib/schemas'
import { zodResolver } from '@/lib/utils'
import { useDisclosure } from '@mantine/hooks'
import { Loader2, Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'

export default function CreateChatGroupModal() {
    const { user } = useAuth()
    const { on } = useEvent()
    const [opened, handlers] = useDisclosure(false)
    const [participants, setParticipants] = useState<(MixedBusinessDirectory & { added: boolean })[]>([])
    const { mutate, isPending } = useCreateChatGroup()

    const {
        data: businessDirectory,
        isLoading: isLoadingBusinessDirectory,
        refetch: refetchBusinessDirectory
    } = useBusinessDirectory()

    const form = useForm<CreateChatGroup>({
        resolver: zodResolver(CreateChatGroupSchema),
        defaultValues: {
            name: '',
            participants: []
        }
    })

    // Handle opening the modal
    useEffect(() => {
        return on(OPEN_CREATE_INBOX_GROUP_MODAL, () => {
            handlers.open()

            if (!isLoadingBusinessDirectory) {
                refetchBusinessDirectory()
            }
        })
    }, [on, handlers, isLoadingBusinessDirectory, refetchBusinessDirectory])

    useEffect(() => {
        if (businessDirectory && !isLoadingBusinessDirectory) {
            setParticipants(() => {
                const participants = [
                    { ...businessDirectory.data.admin, added: false },
                    ...businessDirectory.data.vas.map((participant) => ({ ...participant, added: false })),
                    ...businessDirectory.data.contractors.map((participant) => ({ ...participant, added: false })),
                    ...businessDirectory.data.clients.map((participant) => ({ ...participant, added: false }))
                ]

                return participants.filter((participant) => {
                    if (participant.role !== 'client') {
                        return participant.userId !== user?.id
                    }

                    return true
                })
            })
        }
    }, [businessDirectory, isLoadingBusinessDirectory, user?.id])

    useEffect(() => {
        form.setValue(
            'participants',
            participants
                .filter((participant) => participant.added)
                .map((participant) => ({
                    id: participant.role === 'client' ? participant.id : participant.userId,
                    type: participant.role === 'client' ? 'client' : 'user'
                }))
        )
    }, [form, participants])

    const handleSubmit = (data: CreateChatGroup) => {
        console.log('Creating group...')

        mutate(data, {
            onSuccess: () => {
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
        // setParticipants([])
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
                    <DialogTitle className="text-3xl font-bold">Create New Group Chat</DialogTitle>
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
                            {isLoadingBusinessDirectory ? (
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
                                {isPending ? 'Creating...' : 'Create Group'}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
