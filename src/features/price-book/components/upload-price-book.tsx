import TinyClock from '@/components/icons/tiny-clock'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { HTMLAttributes } from 'react'
import PriceBookDropzone from './price-book-dropzone'

export default function UploadPriceBook({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <Card className={cn('mt-10', className)} {...props}>
      <CardHeader className="flex flex-col gap-y-2">
        <div className="flex items-center gap-x-2">
          <TinyClock className="size-6 text-primary" />
          <h2 className="text-xl font-bold">Upload Price Book</h2>
        </div>

        <p className="text-muted-foreground text-sm ml-8 w-3/4">
          Import your existing price book from a CSV file. Include columns: Service Name, Description, Category, Base
          Price, Unit, Keywords (semicolon separated), Labor Hours, Materials Cost, Markup %
        </p>
      </CardHeader>

      <CardContent className="">
        <PriceBookDropzone />
      </CardContent>

      <CardFooter className="flex flex-col gap-y-4 items-start">
        <div className="flex items-center gap-x-2">
          <TinyClock className="size-6 text-primary" />
          <h2 className="text-xl font-bold">CSV Format Example</h2>
        </div>

        <div className="text-sm bg-[#F5F8FF] border border-[#D1D5DB] w-full rounded-md p-4">
          <p className="w-3/4">
            Service Name,Description,Category,Base Price,Unit,Keywords,Labor Hours,Materials Cost,Markup %Toilet
            Repair,Fix running toilet,Plumbing,85,each,toilet;plumbing;repair,1,25,15
          </p>
        </div>
      </CardFooter>
    </Card>
  )
}
