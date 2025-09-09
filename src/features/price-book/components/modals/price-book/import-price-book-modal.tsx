import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog'
import { OPEN_IMPORT_PRICE_BOOK_MODAL, PRICE_BOOKS_IMPORTED } from '@/features/price-book/events'
import { useEvent } from '@/hooks'
import { useDisclosure } from '@mantine/hooks'
import { X } from 'lucide-react'
import { useCallback, useEffect } from 'react'
import UploadPriceBook from '../../upload-price-book'

export default function ImportPriceBookModal() {
  const [opened, handlers] = useDisclosure(false)
  const { on } = useEvent()

  const close = useCallback(() => handlers.close(), [handlers])

  useEffect(() => {
    return on(OPEN_IMPORT_PRICE_BOOK_MODAL, () => {
      handlers.open()
    })
  }, [on, handlers])

  useEffect(() => {
    return on(PRICE_BOOKS_IMPORTED, close)
  }, [on, close])

  return (
    <Dialog open={opened} onOpenChange={(opened) => (opened ? handlers.open() : handlers.close())}>
      <DialogContent className="sm:max-w-[50vw] max-h-[70vh] overflow-y-auto custom-scrollbar p-0" closeButton={false}>
        <DialogHeader className="relative">
          <Button type="button" size="icon" onClick={close} className="absolute right-8 top-8 p-0 rounded-full size-10">
            <X className="!size-6" />
          </Button>
        </DialogHeader>
        <UploadPriceBook className="mt-0" />
      </DialogContent>
    </Dialog>
  )
}
