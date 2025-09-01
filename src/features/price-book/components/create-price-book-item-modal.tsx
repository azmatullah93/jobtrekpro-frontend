import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { zodResolver } from '@/lib/utils'
import { Loader2, X } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { useCreatePriceBookItem } from '../hooks'
import { PriceBookItem, PriceBookItemSchema } from '../schema'
import PriceBookImageDropzone from './price-book-image-dropzone'

interface Props {
  opened?: boolean
  close: () => void
  priceBookId: string
}

export default function CreatePriceBookItemModal({ close, opened, priceBookId }: Props) {
  const { mutate: createPriceBookItem, isPending } = useCreatePriceBookItem(priceBookId)

  const form = useForm<PriceBookItem>({
    resolver: zodResolver(PriceBookItemSchema),
    defaultValues: {
      name: '',
      description: '',
      imageId: null,
      duration: 0,
      basePrice: 0,
      materialsCost: 0,
      markup: 0,
      keywords: ''
    }
  })

  console.log(form.formState.errors)

  const handleSubmit = (data: PriceBookItem) => {
    createPriceBookItem(form.getValues(), {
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
      <DialogContent className="sm:max-w-[50vw] max-h-[70vh] overflow-y-auto custom-scrollbar" closeButton={false}>
        <DialogHeader className="flex flex-row justify-between items-center mb-4">
          <DialogTitle className="text-3xl font-bold">Create Service Item</DialogTitle>
          <Button type="button" size="icon" onClick={close} className="p-0 rounded-full size-10">
            <X className="!size-6" />
          </Button>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="grid grid-cols-2 gap-6">
            {/* Name */}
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

            {/* Duration */}
            <FormField
              control={form.control}
              name="duration"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Duration</FormLabel>
                  <FormControl>
                    <Input placeholder="Duration" {...field} type="number" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Base Price */}
            <FormField
              control={form.control}
              name="basePrice"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Base Price</FormLabel>
                  <FormControl>
                    <Input placeholder="Base Price" {...field} type="number" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Materials Cost */}
            <FormField
              control={form.control}
              name="materialsCost"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Materials Cost</FormLabel>
                  <FormControl>
                    <Input placeholder="Materials Cost" {...field} type="number" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Markup */}
            <FormField
              control={form.control}
              name="markup"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Markup</FormLabel>
                  <FormControl>
                    <Input placeholder="Markup" {...field} type="number" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Keywords */}
            <FormField
              control={form.control}
              name="keywords"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Keywords</FormLabel>
                  <FormControl>
                    <Input placeholder="Keywords" {...field} type="text" />
                  </FormControl>
                  <FormDescription>Separate keywords with commas</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Description */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem className="col-span-2">
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Description" {...field} rows={4} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <PriceBookImageDropzone onChange={handleImageChange} className="col-span-2" />

            <DialogFooter className="col-span-2">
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
