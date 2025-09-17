import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { OPEN_CREATE_INBOX_GROUP_MODAL } from '@/features/inbox/events'
import { UserModelSchema } from '@/features/user/user.schema'
import { useEvent } from '@/hooks'
import { zodResolver } from '@/lib/utils'
import { useDisclosure } from '@mantine/hooks'
import { Search, X } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import z from 'zod'
import ParticipantsTable from './participants-table'

const CreateGroupSchema = z.object({
  name: z.string().min(3).max(255),
  participants: z.array(UserModelSchema.shape.id).min(1).max(10)
})

export type CreateGroup = z.infer<typeof CreateGroupSchema>

export default function CreateInboxGroupModal() {
  const { on } = useEvent()
  const [opened, handlers] = useDisclosure(false)

  useEffect(() => {
    on(OPEN_CREATE_INBOX_GROUP_MODAL, handlers.open)
  }, [on, handlers])

  const form = useForm<CreateGroup>({
    resolver: zodResolver(CreateGroupSchema),
    defaultValues: {
      name: '',
      participants: []
    }
  })

  const handleSubmit = (data: CreateGroup) => {
    toast.success('Creating group...')
    console.log({ data })
  }

  return (
    <Dialog open={opened} onOpenChange={(opened) => (opened ? handlers.open() : handlers.close())}>
      <DialogContent className="sm:max-w-[50vw] max-h-[70vh] overflow-y-auto custom-scrollbar" closeButton={false}>
        <DialogHeader className="flex flex-row justify-between items-center mb-4">
          <DialogTitle className="text-3xl font-bold">Create New Group Chat</DialogTitle>
          <Button type="button" size="icon" onClick={handlers.close} className="p-0 rounded-full size-10">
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
              <ParticipantsTable />
            </div>

            <DialogFooter>
              <Button type="button" variant="secondary">
                Cancel
              </Button>
              <Button type="submit">Create Group</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
