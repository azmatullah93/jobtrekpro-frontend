import EditPencil from '@/components/icons/edit-pencil'
import TinyClock from '@/components/icons/tiny-clock'
import TrashCan from '@/components/icons/trash-can'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useEvent } from '@/hooks'
import { ChevronLeft, ChevronRight, Download, Plus, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PriceBookEmptyState, UploadPriceBook } from '../components'
import { PriceBookModals } from '../components/modals'
import {
  DeletePriceBookModelPayload,
  OPEN_CREATE_PRICE_BOOK_MODAL,
  OPEN_DELETE_PRICE_BOOK_MODAL,
  OPEN_IMPORT_PRICE_BOOK_MODAL,
  OPEN_MANAGE_PRICE_BOOK_MODAL,
  OPEN_UPDATE_PRICE_BOOK_MODAL,
  UpdatePriceBookModelPayload
} from '../events'
import { usePriceBooks } from '../hooks/price-book.hooks'
import { PriceBookModel } from '../schemas'

export default function PriceBook() {
  const [search, setSearch] = useState('')
  const [updatedSearch, setUpdatedSearch] = useState('')
  const {
    data: priceBooks,
    isLoading,
    error
  } = usePriceBooks({
    search: updatedSearch,
    perPage: 1000, // Get all data for client-side pagination
    page: 1
  })
  const { emit } = useEvent()

  // Pagination for Price Book (fixed 2 rows x 3 cards = 6 per page)
  const CARDS_PER_ROW = 3
  const ROWS_PER_PAGE = 2
  const CARDS_PER_PAGE = CARDS_PER_ROW * ROWS_PER_PAGE
  const [currentPage, setCurrentPage] = useState(0)

  const totalPages = Math.max(1, Math.ceil((priceBooks?.data?.length || 0) / CARDS_PER_PAGE))

  useEffect(() => {
    if (currentPage > totalPages - 1) {
      setCurrentPage(totalPages - 1)
    }
  }, [totalPages])

  const goPrev = () => setCurrentPage((p) => Math.max(0, p - 1))
  const goNext = () => setCurrentPage((p) => Math.min(totalPages - 1, p + 1))

  const handleEditBook = (id: PriceBookModel['id']) => {
    emit<UpdatePriceBookModelPayload>(OPEN_UPDATE_PRICE_BOOK_MODAL, { id })
  }

  const handleDeleteBook = (id: PriceBookModel['id']) => {
    emit<DeletePriceBookModelPayload>(OPEN_DELETE_PRICE_BOOK_MODAL, { id })
  }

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
          <p className="text-red-500">Error loading price books: {error.message}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      <PriceBookModals />

      <div className="flex justify-between">
        <div className="flex flex-col gap-y-2">
          <h1 className="text-3xl font-bold">Price Book Manager</h1>
          <p className="text-muted-foreground text-sm">Manage your services, pricing, and upload custom price books</p>
        </div>
        <div className="flex gap-x-4">
          {priceBooks.data.length > 0 && (
            <Button
              onClick={() => emit(OPEN_IMPORT_PRICE_BOOK_MODAL)}
              size="lg"
              className="px-3.5 gap-x-2 font-bold text-black bg-blue-100 border-2 border-primary hover:bg-blue-100 hover:border-transparent"
            >
              <Download className="size-5" />
              <span>Import CSV</span>
            </Button>
          )}
          <Button size="lg" className="px-3.5 gap-x-2 font-bold" onClick={() => emit(OPEN_CREATE_PRICE_BOOK_MODAL)}>
            <Plus className="size-5" />
            <span>Add Category</span>
          </Button>
        </div>
      </div>

      {priceBooks.data.length === 0 && <UploadPriceBook />}

      <Card className="mt-6 border-none">
        <CardHeader className="flex flex-row justify-between items-center">
          <div className="flex items-center gap-x-2">
            <TinyClock className="size-6 text-primary" />
            <h2 className="text-[24px] font-semibold text-[#000000]">
              {priceBooks.data.length > 0 ? 'Your Price Book Categories' : 'Your Price Book (0 categories)'}
            </h2>
          </div>

          <div className="flex items-center gap-x-4">
            <div className="relative flex bg-[#F5F8FF] border border-[#D1D5DB] items-center px-2 rounded-md w-[396px] h-11">
              <Search className="absolute top-1/2 left-2 -translate-y-1/2 size-[1.125rem] text-muted-foreground shrink-0" />
              <Input
                placeholder="Search categories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-[#F5F8FF] border-none grow rounded-none pl-6"
              />
              <Button
                className="shrink-0 py-0 px-2 w-20 h-7 rounded-full"
                size="icon"
                onClick={() => setUpdatedSearch(search)}
              >
                Search
              </Button>
            </div>

            <Button
              onClick={() => emit(OPEN_MANAGE_PRICE_BOOK_MODAL)}
              size="lg"
              className="px-3.5 gap-x-2 font-bold text-[14px] w-[138px] h-[44px] rounded-[8px] text-black bg-blue-100 border-[1px] border-[#0051FE] hover:bg-blue-100 hover:border-transparent"
            >
              <span>Edit Categories</span>
            </Button>
          </div>
        </CardHeader>

        {priceBooks?.data?.length > 0 ? (
          <CardContent className="grid grid-cols-3 gap-4 min-h-[500px] items-start">
            {(priceBooks?.data || [])
              .slice(currentPage * CARDS_PER_PAGE, currentPage * CARDS_PER_PAGE + CARDS_PER_PAGE)
              .map((item) => (
                <div key={item.id} className="bg-[#F6F7F9] border border-[#D1D5DB] rounded-md p-3">
                  <div className="relative aspect-video bg-muted-foreground/40 rounded-md mb-2.5 overflow-hidden group">
                    {item.image && (
                      <img
                        src={item.image.url}
                        alt={item.name}
                        className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-300"
                      />
                    )}

                    <div className="absolute inset-0 bg-black bg-opacity-25 flex items-center justify-center gap-x-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-lg">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-16 hover:bg-muted/50"
                            onClick={() => handleEditBook(item.id)}
                          >
                            <EditPencil className="!size-10" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Edit Price Book Category</p>
                        </TooltipContent>
                      </Tooltip>

                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-16 hover:bg-muted/50"
                            onClick={() => handleDeleteBook(item.id)}
                          >
                            <TrashCan className="!size-10" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Delete Price Book Category</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <h3 className="font-semibold text-[16px]">{item.name}</h3>
                    <Link
                      to={`/dashboard/price-book/${item.id}`}
                      className="font-bold text-[#0051FE] flex items-center gap-x-0.4 text-[14px]"
                    >
                      <span>View Now</span>
                      <ChevronRight className="size-[1.125rem]" />
                    </Link>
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
          <PriceBookEmptyState />
        )}
      </Card>
    </div>
  )
}
