import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { OPEN_CREATE_INBOX_GROUP_MODAL } from '@/features/inbox/events'
import { useChatGroupContacts, useCreateChatGroup } from '@/features/inbox/hooks'
import { ChatGroupContact, CreateChatGroup, CreateChatGroupSchema } from '@/features/inbox/schemas'
import { useEvent } from '@/hooks'
import { zodResolver } from '@/lib/utils'
import { useDisclosure } from '@mantine/hooks'
import { Loader2, Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import ParticipantsTable from './participants-table'

export default function CreateChatGroupModal() {
  const { on } = useEvent()
  const [opened, handlers] = useDisclosure(false)
  const [participants, setParticipants] = useState<(ChatGroupContact & { added: boolean })[]>([])
  const {
    data: chatGroupContacts,
    isLoading: isLoadingChatGroupContacts,
    refetch: refetchChatGroupContacts
  } = useChatGroupContacts()
  const { mutate, isPending } = useCreateChatGroup()

  useEffect(() => {
    on(OPEN_CREATE_INBOX_GROUP_MODAL, () => {
      handlers.open()

      if (participants.length === 0 && !isLoadingChatGroupContacts) {
        refetchChatGroupContacts()
      }
    })
  }, [on, handlers, participants, isLoadingChatGroupContacts, refetchChatGroupContacts])

  const form = useForm<CreateChatGroup>({
    resolver: zodResolver(CreateChatGroupSchema),
    defaultValues: {
      name: '',
      participants: []
    }
  })

  useEffect(() => {
    form.setValue(
      'participants',
      participants
        .filter((participant) => participant.added)
        .map(({ id, role }) => ({ id, type: role === 'client' ? 'client' : 'user' }))
    )
  }, [chatGroupContacts, form, participants])

  const handleSubmit = (data: CreateChatGroup) => {
    console.log('Creating group...')

    mutate(data, {
      onSuccess: () => {
        close()
      }
    })
  }

  useEffect(() => {
    if (chatGroupContacts) {
      setParticipants(chatGroupContacts.data.map((participant) => ({ ...participant, added: false })))
    }
  }, [chatGroupContacts])

  const close = () => {
    if (isPending) {
      return
    }

    handlers.close()
    form.reset()
    setParticipants(chatGroupContacts.data.map((participant) => ({ ...participant, added: false })))
  }

  return (
    <Dialog open={opened} onOpenChange={(opened) => (opened ? handlers.open() : close())}>
      <DialogContent className="sm:max-w-[50vw] max-h-[70vh] overflow-y-auto custom-scrollbar" closeButton={false}>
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
              {isLoadingChatGroupContacts ? (
                <Skeleton className="w-full h-10" />
              ) : (
                <>
                  <ParticipantsTable participants={participants} setParticipants={setParticipants} />
                  {form.formState.errors.participants && (
                    <p className="text-sm text-destructive">{form.formState.errors.participants.message}</p>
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
