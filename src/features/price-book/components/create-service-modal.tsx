import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { zodResolver } from '@/lib/utils'
import { X } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { PriceBook, PriceBookSchema } from '../schema'
import PriceBookDropzone from './price-book-dropzone'

interface Props {
  opened?: boolean
  close: () => void
}

export default function CreateServiceModal({ close, opened }: Props) {
  const form = useForm<PriceBook>({
    resolver: zodResolver(PriceBookSchema)
  })

  const handleSubmit = (data: PriceBook) => {
    console.log(data)
  }

  return (
    <Dialog open={opened} onOpenChange={(opened) => !opened && close()}>
      <DialogContent className="sm:max-w-[50vw] max-h-[70vh]" closeButton={false}>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-y-6">
            <DialogHeader className="flex flex-row justify-between items-center">
              <DialogTitle className="text-3xl font-bold">Create Service</DialogTitle>
              <Button size="icon" onClick={close} className="p-0 rounded-full size-10">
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

            <PriceBookDropzone />

            <DialogFooter>
              <Button type="submit">Submit</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
