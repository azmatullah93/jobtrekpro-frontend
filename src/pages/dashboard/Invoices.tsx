import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/hooks/use-toast'
import api from '@/lib/axios'
import { useQuery } from '@tanstack/react-query'
import { AlertCircle, DollarSign, FileText, TrendingUp } from 'lucide-react'
import { useState } from 'react'

export default function Invoices() {
  const { user } = useAuth()
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const { toast } = useToast()

  // Fetch invoice statistics
  const { data: invoiceStats, isLoading } = useQuery({
    queryKey: ['invoice-stats', user?.id],
    queryFn: async () => {
      if (!user?.id) return null

      const response = await api.get('/invoices')
      const invoices = response.data.data

      const stats = {
        total: invoices?.length || 0,
        draft: invoices?.filter((i) => i.status === 'draft').length || 0,
        sent: invoices?.filter((i) => i.status === 'sent').length || 0,
        paid: invoices?.filter((i) => i.status === 'paid').length || 0,
        overdue: invoices?.filter((i) => i.status === 'overdue').length || 0,
        totalAmount: invoices?.reduce((sum, i) => sum + (Number(i.total_amount) || 0), 0) || 0,
        paidAmount:
          invoices?.filter((i) => i.status === 'paid').reduce((sum, i) => sum + (Number(i.total_amount) || 0), 0) || 0
      }

      return stats
    },
    enabled: !!user?.id
  })

  const statCards = [
    {
      title: 'Total Invoices',
      value: invoiceStats?.total || 0,
      subtitle: `${invoiceStats?.draft || 0} draft, ${invoiceStats?.sent || 0} sent`,
      icon: FileText,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Total Amount',
      value: `$${invoiceStats?.totalAmount?.toLocaleString() || 0}`,
      subtitle: `$${invoiceStats?.paidAmount?.toLocaleString() || 0} collected`,
      icon: DollarSign,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Paid Invoices',
      value: invoiceStats?.paid || 0,
      subtitle: `${invoiceStats?.total ? Math.round(((invoiceStats?.paid || 0) / invoiceStats.total) * 100) : 0}% success rate`,
      icon: TrendingUp,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50'
    },
    {
      title: 'Overdue',
      value: invoiceStats?.overdue || 0,
      subtitle: 'Need follow-up',
      icon: AlertCircle,
      color: 'text-red-600',
      bgColor: 'bg-red-50'
    }
  ]

  return (
    // <div className="min-h-screen bg-gradient-secondary/20">
    //   {/* Hero Section */}
    //   <div className="relative overflow-hidden bg-gradient-hero rounded-3xl mx-6 mb-8 shadow-hero">
    //     <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-transparent to-secondary/20" />
    //     <div className="relative p-8">
    //       <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
    //         <div className="flex items-center gap-4">
    //           <div className="w-14 h-14 bg-gradient-primary rounded-2xl flex items-center justify-center shadow-glow">
    //             <FileText className="h-7 w-7 text-white" />
    //           </div>
    //           <div>
    //             <h1 className="text-3xl font-bold text-card-foreground">Invoice Management</h1>
    //             <p className="text-muted-foreground mt-1">Create, send, and track your invoices with ease</p>
    //           </div>
    //         </div>

    //         <Button
    //           onClick={() => setIsCreateModalOpen(true)}
    //           className="bg-gradient-primary hover:opacity-90 transition-all hover-scale shadow-glow text-white"
    //         >
    //           <Plus className="h-4 w-4 mr-2" />
    //           New Invoice
    //         </Button>
    //       </div>
    //     </div>
    //   </div>

    //   <div className="animate-fade-in space-y-6 px-6">
    //     {/* Stats Cards */}
    //     <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
    //       {statCards.map((stat, index) => {
    //         const IconComponent = stat.icon;
    //         return (
    //           <Card key={index} className="glass-card hover:shadow-glow transition-all duration-300 border-border/50 hover-scale">
    //             <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
    //               <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
    //               <div className={`w-10 h-10 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
    //                 <IconComponent className={`h-5 w-5 ${stat.color}`} />
    //               </div>
    //             </CardHeader>
    //             <CardContent className="pb-4">
    //               <div className="text-2xl font-bold mb-1">{isLoading ? "..." : stat.value}</div>
    //               <p className="text-xs text-muted-foreground">{stat.subtitle}</p>
    //             </CardContent>
    //           </Card>
    //         );
    //       })}
    //     </div>

    //     {/* Invoice Table */}
    //     <Card className="glass-card border-border/50 shadow-card">
    //       <CardHeader className="pb-4">
    //         <div className="flex items-center justify-between">
    //           <div>
    //             <CardTitle className="text-xl flex items-center gap-3">
    //               <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center">
    //                 <FileText className="h-4 w-4 text-primary" />
    //               </div>
    //               All Invoices
    //             </CardTitle>
    //             <p className="text-muted-foreground text-sm mt-1">
    //               Manage and track all your invoices in one place
    //             </p>
    //           </div>
    //         </div>
    //       </CardHeader>
    //       <CardContent>
    //         <InvoiceTable />
    //       </CardContent>
    //     </Card>

    //     {/* Create Invoice Modal */}
    //     <CreateInvoiceModal
    //       open={isCreateModalOpen}
    //       onOpenChange={setIsCreateModalOpen}
    //     />
    //   </div>
    // </div>

    <div className="flex-1 flex items-center justify-center min-h-[80vh] w-full">
      <div className="text-center p-8">
        <h2 className="text-4xl font-bold text-gray-800 mb-4">Coming Soon</h2>
        <p className="text-xl text-gray-600">We're working on something awesome!</p>
      </div>
    </div>
  )
}
