import TinyClock from '@/components/icons/tiny-clock'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { useDisclosure } from '@mantine/hooks'
import { ChartLine, CircleDollarSignIcon, Clock, FileUp, Plus, Text } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { CreatePriceBookItemModal, PriceBookItemsEmptyState } from './components'
import { usePriceBookItems } from './hooks'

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
  const { id } = useParams()
  const { data: priceBookItems, isLoading, error } = usePriceBookItems(id)
  const [opened, { open, close }] = useDisclosure(false)

  // const exportToCsv = () => {
  //   const headers = ['Service Name', 'Description', 'Category', 'Base Price', 'Unit', 'Keywords', 'Labor Hours', 'Materials Cost', 'Markup %'];
  //   const csvContent = [
  //     headers.join(','),
  //     ...filteredItems.map(item => [
  //       `"${item.service_name}"`,
  //       `"${item.description || ''}"`,
  //       `"${item.category}"`,
  //       item.base_price,
  //       `"${item.unit}"`,
  //       `"${(item.keywords && item.keywords.length > 0) ? item.keywords.join(';') : ''}"`,
  //       item.labor_hours,
  //       item.materials_cost,
  //       item.markup_percentage
  //     ].join(','))
  //   ].join('\n');

  //   const blob = new Blob([csvContent], { type: 'text/csv' });
  //   const url = window.URL.createObjectURL(blob);
  //   const a = document.createElement('a');
  //   a.href = url;
  //   a.download = 'price-book.csv';
  //   document.body.appendChild(a);
  //   a.click();
  //   document.body.removeChild(a);
  //   window.URL.revokeObjectURL(url);
  // };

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
      <CreatePriceBookItemModal opened={opened} close={close} priceBookId={id} />

      <div className="flex justify-between">
        <div className="flex flex-col gap-y-2.5">
          <h1 className="text-3xl font-bold">Price Book Manager</h1>
          <p className="text-muted-foreground text-sm">Manage your services, pricing, and upload custom price books</p>
        </div>
        <div className="flex gap-x-4">
          {/* <Button
            size="lg"
            className="px-3 gap-x-2 font-bold text-black bg-blue-100 border-2 border-primary hover:bg-blue-100 hover:border-transparent"
          >
            <Download className="size-5" />
            <span>Export CSV</span>
          </Button> */}
          <Button size="lg" className="px-3 gap-x-2 font-bold" onClick={open}>
            <Plus className="size-5" />
            <span>Add Service</span>
          </Button>
        </div>
      </div>

      <Card className="mt-10">
        <CardHeader className="flex flex-row items-center">
          <div className="flex items-center gap-x-2">
            <TinyClock className="size-6 text-primary" />
            <h2 className="text-xl font-bold">Your Price Book Services</h2>
          </div>

          {/* <div className="relative flex bg-[#F5F8FF] border border-[#D1D5DB] items-center px-2 rounded-md max-w-xs w-full h-11">
            <Search className="absolute top-1/2 left-2 -translate-y-1/2 size-[1.125rem] text-muted-foreground shrink-0" />
            <Input
              placeholder="Search services..."
              className="bg-transparent border-none grow focus-visible:ring-0 focus-visible:ring-offset-0 rounded-none pl-6"
            />
            <Button className="shrink-0 py-0 px-2 w-20 h-7 rounded-full" size="icon">
              Search
            </Button>
          </div> */}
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
              </div>
            ))}
          </CardContent>
        ) : (
          <PriceBookItemsEmptyState />
        )}
      </Card>
    </div>
  )
}
