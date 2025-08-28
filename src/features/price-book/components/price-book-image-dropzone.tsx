import UploadIcon from '@/components/icons/upload-icon'
import { Button } from '@/components/ui/button'

export default function PriceBookImageDropzone() {
  return (
    <div className="p-10 border border-[#BFC5CE] py-8 flex flex-col items-center justify-center gap-y-4 rounded-md">
      <UploadIcon className="size-12" />
      <h2 className="text-xl font-bold">Drag and drop image here</h2>
      <span className="text-muted-foreground">- OR -</span>
      <Button type="button" size="lg" className="text-sm font-bold">
        Choose Image
      </Button>
    </div>
  )
}
