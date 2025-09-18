import TinyClock from '@/components/icons/tiny-clock'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { HTMLAttributes } from 'react'
import PriceBookDropzone from './price-book-dropzone'

export default function UploadPriceBook({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <Card className={cn('mt-10 border-none', className)} {...props}>
      <CardHeader className="flex flex-col">
        <div className="flex items-center gap-x-2">
          <TinyClock className="size-6 text-primary" />
          <h2 className="text-[24px] font-semibold">Upload Price Book</h2>
        </div>

        <p className="text-[#6B7280] text-sm ml-8">
          Import your existing price book from a CSV file. Include columns: Service Name, Description, Category, Base
          Price,
          <br /> Unit, Keywords (semicolon separated), Labor Hours, Materials Cost, Markup %
        </p>
      </CardHeader>

      <CardContent className="">
        <PriceBookDropzone />
      </CardContent>

      <CardFooter className="flex flex-col gap-y-4 items-start">
        <div className="flex items-center gap-x-2">
          <TinyClock className="size-6 text-primary" />
          <h2 className="text-[24px] text-[#000000] font-semibold">CSV Format Example</h2>
        </div>

        <div className="text-sm font-regular bg-[#F5F8FF] border-[1px] border-[#D1D5DB] w-full rounded-[8px] p-4">
          <p>
            Service Name,Description,Category,Base Price,Unit,Keywords,Labor Hours,Materials Cost,Markup %<br />
            Toilet Repair,Fix running toilet,Plumbing,85,each,toilet;plumbing;repair,1,25,15
          </p>
        </div>
      </CardFooter>
    </Card>
  )
}
