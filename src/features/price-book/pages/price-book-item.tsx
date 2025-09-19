import EditPencil from '@/components/icons/edit-pencil'
import TinyClock from '@/components/icons/tiny-clock'
import TrashCan from '@/components/icons/trash-can'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useEvent } from '@/hooks'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PriceBookItemsEmptyState } from '../components'
import { PriceBookItemModals } from '../components/modals'
import {
  DeletePriceBookItemModelPayload,
  OPEN_CREATE_PRICE_BOOK_ITEM_MODAL,
  OPEN_DELETE_PRICE_BOOK_ITEM_MODAL,
  OPEN_UPDATE_PRICE_BOOK_ITEM_MODAL,
  UpdatePriceBookItemModelPayload
} from '../events'
import { usePriceBookItems } from '../hooks'

interface PriceBookItem {
  id: string
  service_name: string
  description: string
  category: string
  base_price: number
  unit: string
  keywords: string[]
  labor_hours: number
  materials_cost: number
  markup_percentage: number
  is_active: boolean
}

export default function PriceBookItem() {
  const { id: priceBookId } = useParams()
  const { data: priceBookItems, isLoading, error } = usePriceBookItems(priceBookId, {})
  const { emit } = useEvent()

  // Pagination for Price Book Items (6 items per page)
  const ITEMS_PER_PAGE = 6
  const [currentPage, setCurrentPage] = useState(0)

  const totalPages = Math.max(1, Math.ceil((priceBookItems?.data?.length || 0) / ITEMS_PER_PAGE))

  useEffect(() => {
    if (currentPage > totalPages - 1) {
      setCurrentPage(totalPages - 1)
    }
  }, [totalPages])

  const goPrev = () => setCurrentPage((p) => Math.max(0, p - 1))
  const goNext = () => setCurrentPage((p) => Math.min(totalPages - 1, p + 1))

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading price book...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-muted-foreground">Error loading price book items</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      <PriceBookItemModals priceBookId={priceBookId} />

      <div className="flex justify-between">
        <div className="flex flex-col gap-y-2.5">
          <div className="flex items-center gap-x-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button asChild variant="outline" size="icon" className="hover:bg-muted-foreground/5">
                    <Link to={`/dashboard/price-book`}>
                      <ChevronLeft className="!size-7 text-primary" />
                    </Link>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Back to price book categories</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <h1 className="text-3xl font-bold">Price Book Services Manager</h1>
          </div>
          <p className="text-muted-foreground text-sm">Manage your services, pricing, and upload custom price books</p>
        </div>
        <div className="flex gap-x-4">
          <Button
            size="lg"
            className="px-3.5 gap-x-2 font-bold text-[14px] text-[#FFFFFF] bg-[#0051FE] rounded-[8px]"
            onClick={() => {
              emit(OPEN_CREATE_PRICE_BOOK_ITEM_MODAL)
            }}
          >
            <span>+ Add New Service</span>
          </Button>
        </div>
      </div>

      <Card className="mt-10">
        <CardHeader className="flex flex-row items-center">
          <div className="flex items-center gap-x-2">
            <TinyClock className="size-6 text-primary" />
            <h2 className="text-[24px] text-[#000000] font-bold">Your Price Book Services</h2>
          </div>
        </CardHeader>

        {priceBookItems?.data?.length > 0 ? (
          <CardContent className="grid grid-cols-1 gap-4 min-h-[600px] items-start">
            {(priceBookItems?.data || [])
              .slice(currentPage * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE + ITEMS_PER_PAGE)
              .map((item) => (
                <div
                  key={item.id}
                  className="bg-[#F6F7F9] border border-[#D1D5DB] rounded-md p-3 flex gap-x-8 h-36 items-center"
                >
                  <div className="aspect-video bg-muted-foreground/40 rounded-md overflow-hidden group h-full">
                    {item.image && (
                      <img
                        src={item.image.url}
                        alt={item.name}
                        className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-300"
                      />
                    )}
                  </div>

                  {/* Item Details */}
                  <div className="flex flex-col gap-y-2 w-64">
                    <h3 className="text-lg font-bold truncate">{item.name}</h3>
                    <p className="text-sm text-[#6B7280] line-clamp-3">{item.description}</p>
                  </div>

                  {/* Feature Grid */}
                  <div className="w-96 grid grid-cols-3 gap-[15px]">
                    {/* Category */}
                    <div className="flex gap-1.5">
                      <div className="shrink-0 mt-0.5">
                        <img src="/assets/images/clean.svg" alt="category" className="size-5" />
                      </div>
                      <div className="flex flex-col gap-y-[4px]">
                        <p className="font-bold text-[16px]">Cleaning</p>
                        <p className="text-xs text-[#6B7280] font-regular">Category</p>
                      </div>
                    </div>

                    {/* Base Price */}
                    <div className="flex gap-1.5">
                      <div className="shrink-0 mt-0.5">
                        <img src="/assets/images/base-price.svg" alt="base price" className="size-5" />
                      </div>
                      <div className="flex flex-col gap-y-[4px]">
                        <p className="font-bold text-[16px]">${item.basePrice}</p>
                        <p className="text-xs text-[#6B7280] font-regular">Base Price</p>
                      </div>
                    </div>

                    {/* Keywords */}
                    <div className="flex gap-1.5">
                      <div className="shrink-0 mt-0.5">
                        <img src="/assets/images/keywords.svg" alt="keywords" className="size-5" />
                      </div>
                      <div className="flex flex-col gap-y-[4px] max-w-full">
                        <p className="font-bold text-[16px] truncate">{item.keywords.join(', ')}</p>
                        <p className="text-xs text-[#6B7280] font-regular">Keywords</p>
                      </div>
                    </div>

                    {/* Labor Hours */}
                    <div className="flex gap-1.5">
                      <div className="shrink-0 mt-0.5">
                        <img src="/assets/images/payment-history.png" alt="labor hours" className="size-5" />
                      </div>
                      <div className="flex flex-col gap-y-[4px]">
                        <p className="font-bold text-[16px]">{item.duration}h</p>
                        <p className="text-xs text-[#6B7280] font-regular">Labor Hours</p>
                      </div>
                    </div>

                    {/* Materials Cost */}
                    <div className="flex gap-1.5">
                      <div className="shrink-0 mt-0.5">
                        <img src="/assets/images/base-price.svg" alt="base price" className="size-5" />
                      </div>
                      <div className="flex flex-col gap-y-[4px]">
                        <p className="font-bold text-[16px]">${item.materialsCost}</p>
                        <p className="text-xs text-[#6B7280] font-regular">Materials Cost</p>
                      </div>
                    </div>

                    {/* Markup % */}
                    <div className="flex gap-1.5">
                      <div className="shrink-0 mt-0.5">
                        <img src="/assets/images/markup.svg" alt="base price" className="size-5" />
                      </div>
                      <div className="flex flex-col gap-y-[4px]">
                        <p className="font-bold text-[16px]">{item.markup}%</p>
                        <p className="text-xs text-[#6B7280] font-regular">Markup %</p>
                      </div>
                    </div>
                  </div>

                  <div className="ml-auto rounded-[8px] py-1 px-1.5 border-[0.8465px] border-[#D1D5DB] h-[32px] bg-white flex items-center gap-x-[10.16px]">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="hover:bg-muted-foreground/10 w-[14px] h-[14px]"
                          onClick={() => {
                            emit<UpdatePriceBookItemModelPayload>(OPEN_UPDATE_PRICE_BOOK_ITEM_MODAL, {
                              id: item.id
                            })
                          }}
                        >
                          <EditPencil className="w-[14px] h-[14px]" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Edit Price Book Item</p>
                      </TooltipContent>
                    </Tooltip>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="hover:bg-muted-foreground/10 w-[14px] h-[14px]"
                          onClick={() => {
                            emit<DeletePriceBookItemModelPayload>(OPEN_DELETE_PRICE_BOOK_ITEM_MODAL, {
                              id: item.id
                            })
                          }}
                        >
                          <TrashCan className="w-[14px] h-[14px]" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Delete Price Book Item</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </div>
              ))}

            {/* Pagination info and controls */}
            <div className="flex flex-col sm:flex-row items-center justify-end gap-3 mt-4 col-span-full">
              <div className="flex items-center gap-1">
                {/* First page button shows number instead of icon */}
                <Button
                  variant="outline"
                  size="sm"
                  className="h-[28px] min-w-[32px] px-2 rounded-lg"
                  onClick={() => setCurrentPage(0)}
                  disabled={currentPage === 0}
                >
                  1
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-[28px] w-[28px] rounded-lg"
                  onClick={goPrev}
                  disabled={currentPage === 0}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                {/* Current page number only */}
                <Button variant="default" size="sm" className="h-[28px] min-w-[32px] px-2 rounded-lg" disabled>
                  {currentPage + 1}
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-[28px] w-[28px] rounded-lg"
                  onClick={goNext}
                  disabled={currentPage >= totalPages - 1}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                {/* Last page button shows number instead of icon */}
                <Button
                  variant="outline"
                  size="sm"
                  className="h-[28px] min-w-[32px] px-2 rounded-lg"
                  onClick={() => setCurrentPage(totalPages - 1)}
                  disabled={currentPage >= totalPages - 1}
                >
                  {totalPages}
                </Button>
              </div>
            </div>
          </CardContent>
        ) : (
          <PriceBookItemsEmptyState />
        )}
      </Card>
    </div>
  )
}
