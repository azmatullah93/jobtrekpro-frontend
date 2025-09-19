import EditPencil from '@/components/icons/edit-pencil'
import TinyClock from '@/components/icons/tiny-clock'
import TrashCan from '@/components/icons/trash-can'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useEvent } from '@/hooks'
import { useCounter } from '@mantine/hooks'
import { ArrowLeft, ArrowRight, ChartLine, ChevronLeft, CircleDollarSignIcon, Clock, FileUp, Text } from 'lucide-react'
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
  const [page, pageHandlers] = useCounter(1, { min: 1, max: 100 })
  const perPage = 12
  const { data: priceBookItems, isLoading, error } = usePriceBookItems(priceBookId, { perPage, page })
  const { emit } = useEvent()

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

        {priceBookItems.data.length > 0 ? (
          <CardContent className="grid grid-cols-1 gap-4">
            {priceBookItems.data.map((item) => (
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
                  <p className="text-sm text-muted-foreground line-clamp-3">{item.description}</p>
                </div>

                {/* Feature Grid */}
                <div className="w-96 grid grid-cols-3 gap-6">
                  {/* Category */}
                  <div className="flex gap-1.5">
                    <div className="shrink-0 mt-0.5">
                      <FileUp className="size-5 text-muted-foreground" />
                    </div>
                    <div className="flex flex-col gap-y-0.5">
                      <p className="font-bold">Cleaning</p>
                      <p className="text-xs text-muted-foreground">Category</p>
                    </div>
                  </div>

                  {/* Base Price */}
                  <div className="flex gap-1.5">
                    <div className="shrink-0 mt-0.5">
                      <CircleDollarSignIcon className="size-5 text-muted-foreground" />
                    </div>
                    <div className="flex flex-col gap-y-0.5">
                      <p className="font-bold">${item.basePrice}</p>
                      <p className="text-xs text-muted-foreground">Base Price</p>
                    </div>
                  </div>

                  {/* Keywords */}
                  <div className="flex gap-1.5">
                    <div className="shrink-0 mt-0.5">
                      <Text className="size-5 text-muted-foreground" />
                    </div>
                    <div className="flex flex-col gap-y-0.5 max-w-full">
                      <p className="font-bold truncate">{item.keywords.join(', ')}</p>
                      <p className="text-xs text-muted-foreground">Keywords</p>
                    </div>
                  </div>

                  {/* Labor Hours */}
                  <div className="flex gap-1.5">
                    <div className="shrink-0 mt-0.5">
                      <Clock className="size-5 text-muted-foreground" />
                    </div>
                    <div className="flex flex-col gap-y-0.5">
                      <p className="font-bold">{item.duration}h</p>
                      <p className="text-xs text-muted-foreground">Labor Hours</p>
                    </div>
                  </div>

                  {/* Materials Cost */}
                  <div className="flex gap-1.5">
                    <div className="shrink-0 mt-0.5">
                      <CircleDollarSignIcon className="size-5 text-muted-foreground" />
                    </div>
                    <div className="flex flex-col gap-y-0.5">
                      <p className="font-bold">${item.materialsCost}</p>
                      <p className="text-xs text-muted-foreground">Materials Cost</p>
                    </div>
                  </div>

                  {/* Markup % */}
                  <div className="flex gap-1.5">
                    <div className="shrink-0 mt-0.5">
                      <ChartLine className="size-5 text-muted-foreground" />
                    </div>
                    <div className="flex flex-col gap-y-0.5">
                      <p className="font-bold">{item.markup}%</p>
                      <p className="text-xs text-muted-foreground">Markup %</p>
                    </div>
                  </div>
                </div>

                <div className="ml-auto rounded-md py-1 px-1.5 border border-[#D1D5DB] bg-white flex items-center gap-x-1">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="hover:bg-muted-foreground/10"
                        onClick={() => {
                          emit<UpdatePriceBookItemModelPayload>(OPEN_UPDATE_PRICE_BOOK_ITEM_MODAL, {
                            id: item.id
                          })
                        }}
                      >
                        <EditPencil className="!size-5" />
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
                        className="hover:bg-muted-foreground/10"
                        onClick={() => {
                          emit<DeletePriceBookItemModelPayload>(OPEN_DELETE_PRICE_BOOK_ITEM_MODAL, {
                            id: item.id
                          })
                        }}
                      >
                        <TrashCan className="!size-5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Delete Price Book Item</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              </div>
            ))}

            <div className="flex items-center justify-end gap-x-4 col-span-full">
              <Button
                disabled={page === 1}
                onClick={() => pageHandlers.decrement()}
                size="lg"
                className="px-3.5 gap-x-2 font-bold text-black bg-blue-100 border-2 border-primary hover:bg-blue-100 hover:border-transparent"
              >
                <ArrowLeft className="size-5" />
                <span>Back</span>
              </Button>

              <Button
                onClick={() => pageHandlers.increment()}
                size="lg"
                disabled={priceBookItems.data.length < perPage}
                className="px-3.5 gap-x-2 font-bold text-black bg-blue-100 border-2 border-primary hover:bg-blue-100 hover:border-transparent"
              >
                <span>Next</span>
                <ArrowRight className="size-5" />
              </Button>
            </div>
          </CardContent>
        ) : (
          <PriceBookItemsEmptyState />
        )}
      </Card>
    </div>
  )
}
