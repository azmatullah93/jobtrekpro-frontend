import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { OPEN_UPDATE_PRICE_BOOK_MODAL, UpdatePriceBookModelPayload } from '@/features/price-book/events'
import { usePriceBook, useUpdatePriceBook } from '@/features/price-book/hooks'
import { PriceBook, PriceBookModel, PriceBookSchema } from '@/features/price-book/schemas'
import { UploadModel, useCreateUpload } from '@/features/upload'
import { useEvent } from '@/hooks'
import { zodResolver } from '@/lib/utils'
import { useDisclosure } from '@mantine/hooks'
import { Loader2, X } from 'lucide-react'
import { ChangeEvent, useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'

export default function UpdatePriceBookModal() {
  const [opened, handlers] = useDisclosure(false)
  const { on } = useEvent()
  const { mutate, isPending } = useUpdatePriceBook()
  const [priceBookId, setPriceBookId] = useState<PriceBookModel['id'] | null>(null)
  const { data: priceBook, isLoading, isFetched } = usePriceBook(priceBookId)
  const { mutate: uploadFile, isPending: isUploading } = useCreateUpload()

  const input = useRef<HTMLInputElement | null>(null)
  const [upload, setUpload] = useState<UploadModel | null>(null)

  const form = useForm<PriceBook>({
    resolver: zodResolver(PriceBookSchema),
    defaultValues: {
      name: '',
      image: null
    }
  })

  useEffect(() => {
    return on<UpdatePriceBookModelPayload>(OPEN_UPDATE_PRICE_BOOK_MODAL, ({ id }) => {
      setPriceBookId(id)
      handlers.open()
    })
  }, [on, handlers, priceBook, form])

  useEffect(() => {
    if (isFetched && priceBook) {
      form.setValue('name', priceBook?.data.name || '')

      if (priceBook.data.image) {
        setUpload(priceBook.data.image)
      }
    }
  }, [isFetched, priceBook, form])

  useEffect(() => {
    if (upload) {
      form.setValue('image', upload.id)
    }
  }, [upload, form])

  const handleSubmit = (data: PriceBook) => {
    mutate(
      { id: priceBookId, ...data },
      {
        onSuccess: () => {
          close()
        }
      }
    )
  }

  const close = () => {
    handlers.close()
    setPriceBookId(null)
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
          <DialogTitle className="text-3xl font-bold">Edit Categories - {priceBook?.data.name}</DialogTitle>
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
            <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-y-6">
              <input
                type="file"
                accept="image/*"
                className="hidden opacity-0"
                ref={input}
                onChange={handleImageChange}
              />

              <div className="flex flex-col gap-y-2">
                <span className="text-sm font-semibold text-[#000000]">Profile</span>
                <div className="flex gap-x-4">
                  <div className="size-[84px] rounded-full overflow-hidden bg-muted-foreground/40">
                    {upload && <img src={upload.url} alt={upload.name} className="w-full h-full object-cover" />}
                  </div>

                  <Button
                    size="lg"
                    type="button"
                    className="px-3.5 gap-x-2 font-bold text-black text-sm w-[139px] h-[41px] bg-[#DFE9FF] border-2 border-primary hover:bg-blue-100 hover:border-transparent mt-6"
                    onClick={() => input.current?.click()}
                    disabled={isUploading || isPending}
                  >
                    <span>{upload ? 'Change Image' : 'Add Image'}</span>
                  </Button>
                </div>
              </div>

              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold text-[#000000]">Category Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Name"
                        {...field}
                        className="h-[40px] rounded-[8px] border-[1px] font-regular text-[14px] text-[#000000]"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* <PriceBookImageDropzone onChange={handleImageChange} upload={priceBook?.data.image} /> */}

              <DialogFooter>
                <Button type="submit" disabled={isPending || isUploading} className="mx-auto">
                  {isPending || (isUploading && <Loader2 className="size-4 animate-spin" />)}
                  {isUploading ? 'Uploading' : isPending ? 'Updating' : 'Save Changes'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  )
}
