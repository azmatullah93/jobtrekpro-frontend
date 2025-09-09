import UploadIcon from '@/components/icons/upload-icon'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { UploadModel, useCreateUpload, useDeleteUpload } from '@/features/upload'
import { cn } from '@/lib/utils'
import { Loader2, X } from 'lucide-react'
import { ComponentProps, useCallback, useEffect, useRef, useState } from 'react'
import { useDropzone } from 'react-dropzone'

type Props = Omit<ComponentProps<'div'>, 'onChange'> & {
  onChange: (id: string | null) => void
  upload?: UploadModel
}

export default function PriceBookImageDropzone({ onChange, upload: defaultUpload, ...props }: Props) {
  const { mutate: uploadFile, isPending } = useCreateUpload()
  const { mutate: deleteUpload, isPending: isDeleting } = useDeleteUpload()
  const input = useRef<HTMLInputElement | null>(null)

  const [upload, setUpload] = useState<UploadModel | null>(defaultUpload || null)

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (isPending) return

      uploadFile(
        { file: acceptedFiles[0] },
        {
          onSuccess: (data) => {
            setUpload(data.data)
          }
        }
      )
    },
    [uploadFile, isPending]
  )

  useEffect(() => {
    onChange(upload?.id || null)
  }, [onChange, upload])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop })

  const handleUploadDelete = useCallback(() => {
    if (!upload) return

    deleteUpload(upload.id, {
      onSuccess: () => setUpload(null)
    })
  }, [deleteUpload, upload])

  return (
    <div {...props}>
      {upload ? (
        <div className="flex size-20 relative">
          {isDeleting && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center rounded-md">
              <Loader2 className="size-8 text-white animate-spin" />
            </div>
          )}
          <img src={upload.url} alt={upload.name} className="size-20 object-cover rounded-md" />
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                size="icon"
                className="absolute top-1 right-1 transform translate-x-1/2 -translate-y-1/2 rounded-full size-6 disabled:hidden"
                onClick={handleUploadDelete}
                disabled={isDeleting}
              >
                <X className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Remove image</p>
            </TooltipContent>
          </Tooltip>
        </div>
      ) : (
        <div
          className={cn(
            'relative p-10 border border-[#BFC5CE] py-8 flex flex-col items-center justify-center gap-y-4 rounded-md',
            isDragActive && 'border-primary',
            isPending && 'opacity-50 pointer-events-none'
          )}
          {...getRootProps()}
        >
          <input {...getInputProps()} ref={input} />
          <UploadIcon className="size-12" />
          <h2 className="text-xl font-bold">Drag and drop image here</h2>
          <span className="text-muted-foreground">- OR -</span>
          <Button type="button" size="lg" className="text-sm font-bold" onClick={() => input.current?.click()}>
            Choose Image
          </Button>
          {isPending && (
            <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
              <Loader2 className="size-10 animate-spin" />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
