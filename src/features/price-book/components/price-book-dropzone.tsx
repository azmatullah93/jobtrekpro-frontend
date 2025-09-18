import UploadIcon from '@/components/icons/upload-icon'
import { Button } from '@/components/ui/button'
import { useCreateUpload } from '@/features/upload/hooks'
import { useEvent } from '@/hooks'
import { cn } from '@/lib/utils'
import { Loader2 } from 'lucide-react'
import { useCallback, useEffect, useRef } from 'react'
import { useDropzone } from 'react-dropzone'
import { PRICE_BOOKS_IMPORTED, PRICE_BOOKS_IMPORTING } from '../events'
import { useImportPriceBook } from '../hooks/price-book.hooks'

export default function PriceBookDropzone() {
  const { mutate: uploadFile, isPending } = useCreateUpload()
  const input = useRef<HTMLInputElement | null>(null)
  const { mutate: importPriceBook, isPending: isImporting, isSuccess } = useImportPriceBook()

  const { emit } = useEvent()

  useEffect(() => {
    if (isImporting) {
      emit(PRICE_BOOKS_IMPORTING)
    }
  }, [emit, isImporting])

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (isPending) return

      uploadFile(
        { file: acceptedFiles[0] },
        {
          onSuccess: (data) => {
            importPriceBook({ file: data.data.id }, { onSuccess: () => emit(PRICE_BOOKS_IMPORTED) })
          }
        }
      )
    },
    [uploadFile, isPending, importPriceBook, emit]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop })

  return (
    <div
      className={cn(
        'relative p-10 border-[1px] border-dashed border-[#BFC5CE] py-8 flex flex-col items-center justify-center gap-y-4 rounded-md',
        isDragActive && 'border-primary',
        (isPending || isImporting) && 'opacity-50 pointer-events-none'
      )}
      {...getRootProps()}
    >
      <input {...getInputProps()} ref={input} />
      <UploadIcon className="size-12" />
      <h2 className="text-[22px] font-bold text-[#000000]">Drag and drop files here</h2>
      <span className="text-[#6B7280] text-[16px] font-regular">- OR -</span>
      <Button
        type="button"
        size="lg"
        className="text-[14px] font-bold bg-[#0051FE] text-[#FFFFFF] w-[124px] h-[41px]"
        onClick={() => input.current?.click()}
      >
        Choose File
      </Button>

      {(isPending || isImporting) && (
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
          <Loader2 className="size-10 animate-spin" />
        </div>
      )}
    </div>
  )
}
