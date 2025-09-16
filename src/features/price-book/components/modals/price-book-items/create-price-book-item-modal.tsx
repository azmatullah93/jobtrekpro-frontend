import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { TagInput } from '@/components/ui/tag-input'
import { Textarea } from '@/components/ui/textarea'
import { OPEN_CREATE_PRICE_BOOK_ITEM_MODAL } from '@/features/price-book/events'
import { useCreatePriceBookItem } from '@/features/price-book/hooks'
import { PriceBookItem, PriceBookItemSchema, PriceBookModel } from '@/features/price-book/schemas'
import { useEvent } from '@/hooks'
import { zodResolver } from '@/lib/utils'
import { useDisclosure } from '@mantine/hooks'
import { Loader2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import PriceBookImageDropzone from '../../price-book-image-dropzone'
import { useRecentTags } from '@/hooks/use-recent-tags'

interface Props {
  priceBookId: PriceBookModel['id']
}

export default function CreatePriceBookItemModal({ priceBookId }: Props) {
  const [opened, handlers] = useDisclosure(false)
  const { on } = useEvent()
  const { mutate, isPending } = useCreatePriceBookItem(priceBookId)
  const { recentTags, addRecentTags } = useRecentTags()

  const form = useForm<PriceBookItem>({
    resolver: zodResolver(PriceBookItemSchema),
    defaultValues: {
      name: '',
      basePrice: 0,
      materialsCost: 0,
      markup: 0,
      keywords: '',
      duration: 0,
      description: '',
      image: null
    }
  })

  // Convert keywords between string and array for form handling
  const [keywordsArray, setKeywordsArray] = useState<string[]>([])

  useEffect(() => {
    return on(OPEN_CREATE_PRICE_BOOK_ITEM_MODAL, () => {
      handlers.open()
    })
  }, [on, handlers])

  const handleSubmit = (data: PriceBookItem) => {
    // Convert keywords array to comma-separated string for API
    const submitData = {
      ...data,
      keywords: keywordsArray.join(', ')
    }
    
    mutate(submitData, {
      onSuccess: () => {
        // Add the tags to recent tags for future suggestions
        addRecentTags(keywordsArray)
        close()
      }
    })
  }

  const close = () => {
    handlers.close()
    form.reset()
    setKeywordsArray([])
  }

  const handleImageChange = (id: string | null) => {
    form.setValue('image', id || null)
  }

  return (
    <Dialog open={opened} onOpenChange={(opened) => (opened ? handlers.open() : handlers.close())}>
      <DialogContent className="sm:max-w-[50vw] max-h-[70vh] overflow-y-auto custom-scrollbar" closeButton={false}>
        <DialogHeader className="flex flex-row justify-between items-center mb-4">
          <DialogTitle className="text-3xl font-bold">Create Price Book Item</DialogTitle>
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
                    <TagInput
                      value={keywordsArray}
                      onChange={setKeywordsArray}
                      placeholder="Add keywords..."
                      maxTags={10}
                      suggestions={[
                        'plumbing', 'electrical', 'hvac', 'carpentry', 'painting',
                        'flooring', 'roofing', 'landscaping', 'cleaning', 'repair',
                        'installation', 'maintenance', 'renovation', 'emergency'
                      ]}
                      recentTags={recentTags}
                      onEditTag={(oldTag, newTag) => {
                        // Update recent tags when editing
                        const updatedRecentTags = recentTags.map(tag => 
                          tag === oldTag ? newTag : tag
                        )
                        addRecentTags(updatedRecentTags)
                      }}
                      onDeleteTag={(tag) => {
                        // Remove from recent tags when deleting
                        const updatedRecentTags = recentTags.filter(t => t !== tag)
                        addRecentTags(updatedRecentTags)
                      }}
                    />
                  </FormControl>
                  <FormDescription>Add relevant keywords to help customers find this service</FormDescription>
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
