import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DeletePriceBookModelPayload, OPEN_DELETE_PRICE_BOOK_MODAL } from '@/features/price-book/events'
import { useDeletePriceBook } from '@/features/price-book/hooks'
import { PriceBookModel } from '@/features/price-book/schemas'
import { useEvent } from '@/hooks'
import { useDisclosure } from '@mantine/hooks'
import { Loader2, X } from 'lucide-react'
import { MouseEvent, useEffect, useState } from 'react'

export default function DeletePriceBookModal() {
  const [opened, handlers] = useDisclosure(false)
  const { on } = useEvent()
  const { mutate, isPending } = useDeletePriceBook()
  const [priceBookId, setPriceBookId] = useState<PriceBookModel['id'] | null>(null)

  useEffect(() => {
    return on<DeletePriceBookModelPayload>(OPEN_DELETE_PRICE_BOOK_MODAL, ({ id }) => {
      setPriceBookId(id)
      handlers.open()
    })
  }, [on, handlers])

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()

    mutate(priceBookId, {
      onSuccess: () => {
        close()
      }
    })
  }

  const close = () => {
    handlers.close()
    setPriceBookId(null)
  }

  return (
    <Dialog open={opened} onOpenChange={(opened) => (opened ? handlers.open() : handlers.close())}>
      <DialogContent className="sm:max-w-[50vw] max-h-[70vh] overflow-y-auto custom-scrollbar" closeButton={false}>
        <DialogHeader className="flex flex-row justify-between items-center mb-4">
          <DialogTitle className="text-3xl font-bold">Delete Price Book</DialogTitle>
          <Button type="button" size="icon" onClick={close} className="p-0 rounded-full size-10">
            <X className="!size-6" />
          </Button>
        </DialogHeader>

        <DialogFooter>
          <Button type="button" disabled={isPending} onClick={handleClick}>
            {isPending && <Loader2 className="size-4 animate-spin" />}
            {isPending ? 'Deleting' : 'Delete'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
