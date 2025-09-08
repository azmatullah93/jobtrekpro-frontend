import EditPencil from '@/components/icons/edit-pencil'
import TrashCan from '@/components/icons/trash-can'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import {
  DeletePriceBookModelPayload,
  OPEN_DELETE_PRICE_BOOK_MODAL,
  OPEN_MANAGE_PRICE_BOOK_MODAL,
  OPEN_UPDATE_PRICE_BOOK_MODAL,
  UpdatePriceBookModelPayload
} from '@/features/price-book/events'
import { usePriceBooks } from '@/features/price-book/hooks'
import { useEvent } from '@/hooks'
import { useDisclosure } from '@mantine/hooks'
import { X } from 'lucide-react'
import { useEffect } from 'react'

export default function ManagePriceBooksModal() {
  const [opened, handlers] = useDisclosure(false)
  const { emit, on } = useEvent()
  const { data: priceBooks, isPending } = usePriceBooks({
    perPage: 50,
    page: 1
  })

  useEffect(() => {
    return on(OPEN_MANAGE_PRICE_BOOK_MODAL, () => {
      handlers.open()
    })
  }, [on, handlers])

  return (
    <Dialog open={opened} onOpenChange={(opened) => (opened ? handlers.open() : handlers.close())}>
      <DialogContent className="sm:max-w-[50vw] max-h-[70vh] overflow-y-auto custom-scrollbar" closeButton={false}>
        <DialogHeader className="flex flex-row justify-between items-center mb-4">
          <DialogTitle className="text-3xl font-bold">Edit Categories</DialogTitle>
          <Button type="button" size="icon" onClick={handlers.close} className="p-0 rounded-full size-10">
            <X className="!size-6" />
          </Button>
        </DialogHeader>

        <div className="flex flex-col gap-y-4">
          {priceBooks?.data.map((priceBook) => (
            <div
              key={priceBook.id}
              className="bg-[#F6F7F9] border border-[#D1D5DB] rounded-md p-6 flex gap-x-8 items-center justify-between"
            >
              <div className="flex items-center gap-x-6">
                <div className="bg-muted-foreground/40 rounded-full overflow-hidden size-12">
                  {priceBook.image && (
                    <img
                      src={priceBook.image.url}
                      alt={priceBook.name}
                      className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-300"
                    />
                  )}
                </div>

                <div className="flex flex-col gap-y-2">
                  <p className="font-semibold text-sm">Category Name</p>
                  <p className="text-sm">{priceBook.name}</p>
                </div>
              </div>

              <div className="ml-auto rounded-md py-1 px-1.5 border border-[#D1D5DB] bg-white flex items-center gap-x-1">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="hover:bg-muted-foreground/10 size-8"
                      onClick={() => {
                        emit<UpdatePriceBookModelPayload>(OPEN_UPDATE_PRICE_BOOK_MODAL, {
                          id: priceBook.id
                        })
                      }}
                    >
                      <EditPencil className="!size-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Edit Price Book</p>
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="hover:bg-muted-foreground/10 size-8"
                      onClick={() => {
                        emit<DeletePriceBookModelPayload>(OPEN_DELETE_PRICE_BOOK_MODAL, {
                          id: priceBook.id
                        })
                      }}
                    >
                      <TrashCan className="!size-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Delete Price Book</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
