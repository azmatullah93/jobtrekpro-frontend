import { Dialog, DialogContent } from '@/components/ui/dialog'
import { UploadPriceBook } from '.'

interface Props {
  opened?: boolean
  close: () => void
}

export default function PriceBookImportModal({ close, opened }: Props) {
  return (
    <Dialog open={opened}>
      <DialogContent className="sm:max-w-[50vw] max-h-[70vh] overflow-y-auto custom-scrollbar p-0" closeButton={false}>
        <UploadPriceBook className="mt-0" />
      </DialogContent>
    </Dialog>
  )
}
