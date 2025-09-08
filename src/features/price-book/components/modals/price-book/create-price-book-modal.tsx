import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { OPEN_CREATE_PRICE_BOOK_MODAL } from '@/features/price-book/events'
import { useCreatePriceBook } from '@/features/price-book/hooks'
import { PriceBook, PriceBookSchema } from '@/features/price-book/schemas'
import { useEvent } from '@/hooks'
import { zodResolver } from '@/lib/utils'
import { useDisclosure } from '@mantine/hooks'
import { Loader2, X } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import PriceBookImageDropzone from '../../price-book-image-dropzone'

export default function CreatePriceBookModal() {
  const [opened, handlers] = useDisclosure(false)
  const { on } = useEvent()
  const { mutate, isPending } = useCreatePriceBook()

  const form = useForm<PriceBook>({
    resolver: zodResolver(PriceBookSchema),
    defaultValues: {
      name: '',
      image: null
    }
  })

  useEffect(() => {
    return on(OPEN_CREATE_PRICE_BOOK_MODAL, () => {
      handlers.open()
    })
  }, [on, handlers])

  const handleSubmit = (data: PriceBook) => {
    mutate(data, {
      onSuccess: () => {
        close()
      }
    })
  }

  const close = () => {
    handlers.close()
    form.reset()
  }

  const handleImageChange = (id: string | null) => {
    form.setValue('image', id || null)
  }

  return (
    <Dialog open={opened} onOpenChange={(opened) => (opened ? handlers.open() : handlers.close())}>
      <DialogContent className="sm:max-w-[50vw] max-h-[70vh] overflow-y-auto custom-scrollbar" closeButton={false}>
        <DialogHeader className="flex flex-row justify-between items-center mb-4">
          <DialogTitle className="text-3xl font-bold">Create Price Book</DialogTitle>
          <Button type="button" size="icon" onClick={close} className="p-0 rounded-full size-10">
            <X className="!size-6" />
          </Button>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <PriceBookImageDropzone onChange={handleImageChange} />

            <DialogFooter>
              <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="size-4 animate-spin" />}
                {isPending ? 'Creating' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
