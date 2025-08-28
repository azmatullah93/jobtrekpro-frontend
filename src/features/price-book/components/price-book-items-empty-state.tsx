import ListBoard from '@/components/icons/list-board'

export default function PriceBookItemsEmptyState() {
  return (
    <div className="p-10 pb-20 py-8 flex flex-col items-center justify-center gap-y-4 rounded-md">
      <ListBoard className="h-24 mb-4" />
      <h2 className="text-xl font-bold">No services in your price book yet.</h2>
      <span className="text-muted-foreground">Add services manually or upload a CSV file to get started.</span>
    </div>
  )
}
