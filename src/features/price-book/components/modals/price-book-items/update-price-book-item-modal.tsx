import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { TagInput } from '@/components/ui/tag-input'
import { Textarea } from '@/components/ui/textarea'
import { OPEN_UPDATE_PRICE_BOOK_ITEM_MODAL, UpdatePriceBookItemModelPayload } from '@/features/price-book/events'
import { usePriceBook, usePriceBookItem, useUpdatePriceBookItem } from '@/features/price-book/hooks'
import { PriceBookItem, PriceBookItemSchema, PriceBookModel } from '@/features/price-book/schemas'
import { UploadModel, useCreateUpload } from '@/features/upload'
import { useEvent } from '@/hooks'
import { useRecentTags } from '@/hooks/use-recent-tags'

import { zodResolver } from '@/lib/utils'
import { useDisclosure } from '@mantine/hooks'
import { Loader2, X } from 'lucide-react'
import { ChangeEvent, useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'

interface Props {
  priceBookId: PriceBookModel['id']
}

export default function UpdatePriceBookItemModal({ priceBookId }: Props) {
  const [opened, handlers] = useDisclosure(false)
  const { on } = useEvent()
  const { mutate, isPending } = useUpdatePriceBookItem(priceBookId)
  const [priceBookItemId, setPriceBookItemId] = useState<PriceBookModel['id'] | null>(null)
  const { data: priceBookItem, isLoading, isFetched } = usePriceBookItem(priceBookId, priceBookItemId)
  const { mutate: uploadFile, isPending: isUploading } = useCreateUpload()
  const { data: priceBook } = usePriceBook(priceBookId)
  const { recentTags, addRecentTags } = useRecentTags()

  const input = useRef<HTMLInputElement | null>(null)
  const [upload, setUpload] = useState<UploadModel | null>(null)
  const [keywordsArray, setKeywordsArray] = useState<string[]>([])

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

  useEffect(() => {
    return on<UpdatePriceBookItemModelPayload>(OPEN_UPDATE_PRICE_BOOK_ITEM_MODAL, ({ id }) => {
      setPriceBookItemId(id)
      handlers.open()
    })
  }, [on, handlers, priceBookItem, form])

  useEffect(() => {
    if (isFetched && priceBookItem) {
      form.setValue('name', priceBookItem.data.name)
      form.setValue('duration', priceBookItem.data.duration)
      form.setValue('basePrice', priceBookItem.data.basePrice)
      form.setValue('materialsCost', priceBookItem.data.materialsCost)
      form.setValue('markup', priceBookItem.data.markup)
      form.setValue('keywords', priceBookItem.data.keywords.join(', '))
      form.setValue('description', priceBookItem.data.description)

      // Set the keywords array for the TagInput
      setKeywordsArray(priceBookItem.data.keywords)

      if (priceBookItem.data.image) {
        setUpload(priceBookItem.data.image)
      }
    }
  }, [isFetched, priceBookItem, form])

  const handleSubmit = (data: PriceBookItem) => {
    mutate(
      { id: priceBookItemId, ...data },
      {
        onSuccess: () => {
          close()
        }
      }
    )
  }

  useEffect(() => {
    if (upload) {
      form.setValue('image', upload.id)
    }
  }, [upload, form])

  const close = () => {
    handlers.close()
    setPriceBookItemId(null)
  }

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    console.log({ files: event.target.files })

    if (event.target.files) {
      uploadFile(
        { file: event.target.files[0] },
        {
          onSuccess: (data) => {
            setUpload(data.data)
          }
        }
      )
    }
  }

  return (
    <Dialog open={opened} onOpenChange={(opened) => (opened ? handlers.open() : handlers.close())}>
      <DialogContent className="sm:max-w-[50vw] max-h-[70vh] overflow-y-auto custom-scrollbar" closeButton={false}>
        <DialogHeader className="flex flex-row justify-between items-center mb-4">
          <DialogTitle className="text-3xl font-bold">Update Price Book Item</DialogTitle>
          <Button type="button" size="icon" onClick={close} className="p-0 rounded-full size-10">
            <X className="!size-6" />
          </Button>
        </DialogHeader>

        {isLoading ? (
          <div className="flex justify-center items-center h-40">
            <Loader2 className="size-10 animate-spin" />
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="grid grid-cols-3 gap-6">
              <input
                type="file"
                accept="image/*"
                className="hidden opacity-0"
                ref={input}
                onChange={handleImageChange}
              />

              <div className="flex gap-x-4 col-span-full">
                <div className="size-12 rounded-full overflow-hidden bg-muted-foreground/40">
                  {upload && <img src={upload.url} alt={upload.name} className="w-full h-full object-cover" />}
                </div>

                <Button
                  size="lg"
                  type="button"
                  className="px-3.5 gap-x-2 font-bold text-black bg-blue-100 border-2 border-primary hover:bg-blue-100 hover:border-transparent"
                  onClick={() => input.current?.click()}
                  disabled={isUploading || isPending}
                >
                  <span>{upload ? 'Change Image' : 'Add Image'}</span>
                </Button>
              </div>

              {/* Name */}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="col-span-full">
                    <FormLabel>Service Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Service Name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Description */}
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem className="col-span-full">
                    <FormLabel>Add Notes (Optional)</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Add notes content here" {...field} rows={4} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-2">
                <FormLabel>Category</FormLabel>

                <Input value={priceBook?.data.name} disabled />
              </div>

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

              {/* Keyword */}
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
                    <FormLabel>Labor Hours</FormLabel>
                    <FormControl>
                      <Input placeholder="Duration" {...field} type="number" />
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
                    <FormLabel>Markup %</FormLabel>
                    <FormControl>
                      <Input placeholder="Markup" {...field} type="number" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter className="col-span-2">
                <Button type="submit" disabled={isPending || isUploading}>
                  {isPending || (isUploading && <Loader2 className="size-4 animate-spin" />)}
                  {isUploading ? 'Uploading' : isPending ? 'Saving' : 'Save Changes'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  )
}
