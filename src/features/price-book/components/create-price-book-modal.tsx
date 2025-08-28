import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { zodResolver } from '@/lib/utils'
import { Loader2, X } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { useCreatePriceBook } from '../hooks'
import { PriceBook, PriceBookSchema } from '../schema'
import PriceBookImageDropzone from './price-book-image-dropzone'

interface Props {
  opened?: boolean
  close: () => void
}

export default function CreatePriceBookModal({ close, opened }: Props) {
  const { mutate: createPriceBook, isPending } = useCreatePriceBook()

  const form = useForm<PriceBook>({
    resolver: zodResolver(PriceBookSchema),
    defaultValues: {
      name: '',
      imageId: null,
      description: ''
    }
  })

  const handleSubmit = (data: PriceBook) => {
    createPriceBook(form.getValues(), {
      onSuccess: () => {
        close()
      }
    })
  }

  const handleImageChange = (id: string | null) => {
    form.setValue('imageId', id || null)
  }

  return (
    <Dialog open={opened}>
      <DialogContent className="sm:max-w-[50vw] max-h-[70vh]" closeButton={false}>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-y-6">
            <DialogHeader className="flex flex-row justify-between items-center">
              <DialogTitle className="text-3xl font-bold">Create Service</DialogTitle>
              <Button type="button" size="icon" onClick={close} className="p-0 rounded-full size-10">
                <X className="!size-6" />
              </Button>
            </DialogHeader>

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Service Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Service Name" {...field} />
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
