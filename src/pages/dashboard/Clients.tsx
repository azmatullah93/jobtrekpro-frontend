import AddClientModal from '@/components/clients/AddClientModal'
import ClientProfile from '@/components/clients/ClientProfile'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAuth } from '@/contexts/AuthContext'
import api from '@/lib/axios'
import { ChevronLeft, ChevronRight, Plus, User } from 'lucide-react'
import { useEffect, useState } from 'react'

interface Client {
    id: string
    name: string
    email: string
    phone: string
    address: string
    notes: string
    tags: string[]
    created_at: string
    updated_at: string
}

interface Job {
    id: string
    client_id: string
    title: string
    status: string
    total_amount: number
    scheduled_date: string
    created_at: string
}

interface ClientWithJobs extends Client {
    jobs: Job[]
    lastJobDate: string | null
    totalRevenue: number
    jobCount: number
    isRecurring: boolean
}

const Clients = () => {
    const { user } = useAuth()
    const [clients, setClients] = useState<ClientWithJobs[]>([])
    const [filteredClients, setFilteredClients] = useState<ClientWithJobs[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')
    const [typeFilter, setTypeFilter] = useState('all')
    const [selectedClientId, setSelectedClientId] = useState<string | null>(null)
    const [showAddModal, setShowAddModal] = useState(false)
    const [activeTab, setActiveTab] = useState('all')

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1)
    const [itemsPerPage] = useState(10)

    useEffect(() => {
        if (user) {
            fetchClients()
        }
    }, [user])

    // Listen for client deletion event
    useEffect(() => {
        const handleClientDeleted = () => {
            fetchClients()
            setSelectedClientId(null)
        }

        window.addEventListener('clientDeleted', handleClientDeleted)

        return () => {
            window.removeEventListener('clientDeleted', handleClientDeleted)
        }
    }, [])

    useEffect(() => {
        filterClients()
    }, [clients, searchTerm, statusFilter, typeFilter, activeTab])

    // Reset to first page when filters change
    useEffect(() => {
        setCurrentPage(1)
    }, [searchTerm, statusFilter, typeFilter, activeTab])

    const fetchClients = async () => {
        setLoading(true)

        try {
            // Fetch clients
            const clientsResponse = await api.get('/clients')
            const clientsData = clientsResponse.data.data

            // Fetch all jobs
            const jobsResponse = await api.get('/jobs')
            const jobsData = jobsResponse.data.data

            // Combine client and job data
            const clientsWithJobs = (clientsData || []).map((client: any) => {
                const clientJobs = (jobsData || []).filter((job: any) => job.client_id === client.id)
                const totalRevenue = clientJobs.reduce((sum: number, job: any) => sum + (job.total_amount || 0), 0)
                const completedJobs = clientJobs.filter((job: any) => job.status === 'completed')
                const lastJob = clientJobs.length > 0 ? clientJobs[0] : null

                // Convert string tags to objects with default color
                const tags =
                    client.tags && Array.isArray(client.tags)
                        ? client.tags.map((tag: any) =>
                              typeof tag === 'string' ? { name: tag, color: '#0051FE' } : tag
                          )
                        : []

                return {
                    ...client,
                    tags,
                    jobs: clientJobs,
                    lastJobDate: lastJob?.scheduled_date || lastJob?.created_at || null,
                    totalRevenue,
                    jobCount: clientJobs.length,
                    isRecurring: completedJobs.length > 1
                }
            })

            setClients(clientsWithJobs)
        } catch (error) {
            console.error('Error fetching clients:', error)
        } finally {
            setLoading(false)
        }
    }

    const filterClients = () => {
        let filtered = clients

        // Search filter
        if (searchTerm) {
            filtered = filtered.filter(
                (client) =>
                    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    client.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    client.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    client.address?.toLowerCase().includes(searchTerm.toLowerCase())
            )
        }

        // Type filter
        if (typeFilter === 'recurring') {
            filtered = filtered.filter((client) => client.isRecurring)
        } else if (typeFilter === 'one-time') {
            filtered = filtered.filter((client) => !client.isRecurring)
        }

        // Tab filter
        if (activeTab === 'recurring') {
            filtered = filtered.filter((client) => client.isRecurring)
        } else if (activeTab === 'one-time') {
            filtered = filtered.filter((client) => !client.isRecurring)
        }

        setFilteredClients(filtered)
    }

    const getStatusBadge = (client: ClientWithJobs) => {
        const now = new Date()
        const lastJobDate = client.lastJobDate ? new Date(client.lastJobDate) : null
        const daysSinceLastJob = lastJobDate
            ? Math.floor((now.getTime() - lastJobDate.getTime()) / (1000 * 60 * 60 * 24))
            : null

        if (client.jobCount === 0) {
            return (
                <Badge
                    variant="outline"
                    className="bg-[#FFFAEB] text-[#FABE15] border-none w-[50.24px] h-[20px] rounded-[3.81px] gap-[3.81px] py-[1px] px-[7.62px] text-center font-medium text-[12px] justify-center items-center"
                >
                    New
                </Badge>
            )
        } else if (client.isRecurring) {
            return (
                <Badge className="bg-green-100 text-green-800 border-none  h-[20px] rounded-[3.81px] gap-[3.81px] py-[1px] px-[7.62px] text-center font-medium text-[12px] justify-center items-center">
                    Recurring
                </Badge>
            )
        } else if (daysSinceLastJob && daysSinceLastJob > 90) {
            return (
                <Badge
                    variant="outline"
                    className="bg-yellow-100 text-yellow-800 border-none  h-[20px] rounded-[3.81px] gap-[3.81px] py-[1px] px-[7.62px] text-center font-medium text-[12px] justify-center items-center"
                >
                    Inactive
                </Badge>
            )
        } else {
            return (
                <Badge className="bg-[#E0EAFE] text-[#0051FE] border-none  h-[20px] rounded-[3.81px] gap-[3.81px] py-[1px] px-[7.62px] text-center font-medium text-[12px] justify-center items-center">
                    Active
                </Badge>
            )
        }
    }

    const recurringClients = clients.filter((client) => client.isRecurring)
    const oneTimeClients = clients.filter((client) => !client.isRecurring)
    const totalRevenue = clients.reduce((sum, client) => sum + client.totalRevenue, 0)
    const avgJobValue =
        clients.length > 0 ? totalRevenue / clients.reduce((sum, client) => sum + client.jobCount, 0) : 0

    // Pagination logic
    const totalPages = Math.ceil(filteredClients.length / itemsPerPage)
    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = startIndex + itemsPerPage
    const currentClients = filteredClients.slice(startIndex, endIndex)

    // Generate page numbers for pagination
    const getPageNumbers = () => {
        const pages = []
        const maxVisiblePages = 5

        if (totalPages <= maxVisiblePages) {
            // Show all pages if total is small
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i)
            }
        } else {
            // Show first page, last page, and pages around current
            pages.push(1)

            const start = Math.max(2, currentPage - 1)
            const end = Math.min(totalPages - 1, currentPage + 1)

            if (start > 2) {
                pages.push('...')
            }

            for (let i = start; i <= end; i++) {
                pages.push(i)
            }

            if (end < totalPages - 1) {
                pages.push('...')
            }

            if (totalPages > 1) {
                pages.push(totalPages)
            }
        }

        return pages
    }

    return (
        <div className="min-h-screen bg-[#F5F8FF] overflow-x-hidden max-w-[100vw]">
            {/* Hero Section */}
            <div className="relative overflow-hidden bg-gradient-hero rounded-3xl mb-8 shadow-hero">
                <div className="pt-2">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-[20px]">
                        <div className="flex items-center gap-4">
                            <div>
                                <h1 className="lg:text-[30px] text-[24px] font-bold text-[#000000]">
                                    Client Management
                                </h1>
                                <p className="text-[14px] text-[#6b7280] font-regular mt-[8px]">
                                    Build and manage your customer relationships
                                </p>
                            </div>
                        </div>

                        <Button
                            onClick={() => setShowAddModal(true)}
                            className="bg-[#0051FE] font-bold text-[14px] w-[137px] h-[41px] rounded-[8px] text-white"
                        >
                            + Add Client
                        </Button>
                    </div>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-2 xl:grid-cols-4 gap-[13px] mt-6">
                        <div className="bg-[#ffffff] lg:h-[129px] rounded-[12px] p-6">
                            <p className="text-[14px] font-semibold text-[#000000] mb-4">Total Clients</p>
                            <div className="flex items-end gap-3">
                                <div className="lg:w-[36px] lg:h-[36px] w-[32px] h-[32px] rounded-[8px] bg-[#3373FE] p-[8px] flex items-center justify-center mb-1">
                                    <img src="/assets/images/2User.svg" className="h-5 w-5 text-blue-600" />
                                </div>
                                <p className="lg:text-[32px] text-[25px] font-bold text-[#000000]">{clients.length}</p>
                            </div>
                        </div>
                        <div className="bg-[#ffffff]  lg:h-[129px] rounded-[12px] p-6">
                            <p className="text-[14px] font-semibold text-[#000000] mb-4">Recurring</p>
                            <div className="flex items-end gap-3">
                                <div className="lg:w-[36px] lg:h-[36px] w-[32px] h-[32px] rounded-[8px] bg-[#3373FE] p-[8px] flex items-center justify-center mb-1">
                                    <img src="/assets/images/repeat.svg" className="h-5 w-5 text-green-600" />
                                </div>
                                <p className="lg:text-[32px] text-[25px] font-bold text-[#000000]">
                                    {recurringClients.length}
                                </p>
                            </div>
                        </div>
                        <div className="bg-[#ffffff]  lg:h-[129px] rounded-[12px] p-6">
                            <p className="text-[14px] font-semibold text-[#000000] mb-4">Total Revenue</p>
                            <div className="flex items-end gap-3">
                                <div className="lg:w-[36px] lg:h-[36px] w-[32px] h-[32px] rounded-[8px] bg-[#3373FE] p-[8px] flex items-center justify-center mb-1">
                                    <img src="/assets/images/revenue.svg" className="h-5 w-5 text-purple-600" />
                                </div>
                                <p className="lg:text-[32px] text-[25px] font-bold text-[#000000]">
                                    ${totalRevenue.toFixed(0)}
                                </p>
                            </div>
                        </div>
                        <div className="bg-[#ffffff]  lg:h-[129px] rounded-[12px] p-6">
                            <p className="text-[14px] font-semibold text-[#000000] mb-4">Avg Job Value</p>
                            <div className="flex items-end gap-3">
                                <div className="lg:w-[36px] lg:h-[36px] w-[32px] h-[32px] rounded-[8px] bg-[#3373FE] p-[8px] flex items-center justify-center mb-1">
                                    <img src="/assets/images/avg-job.svg" className="h-5 w-5 text-orange-600" />
                                </div>
                                <p className="lg:text-[32px] text-[25px] font-bold text-[#000000]">
                                    ${avgJobValue.toFixed(0)}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-[#FFFFFF] rounded-[24px] lg:rounded-[55px] p-4 lg:p-6 overflow-hidden w-full max-w-full">
                <div className="animate-fade-in space-y-4 lg:space-y-6">
                    {/* Tabs */}
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                        <TabsList className="grid w-full grid-cols-3 h-[48px] md:h-[56px] lg:h-[64px] rounded-[99px] p-[4px] bg-[#DFE9FF]">
                            <TabsTrigger
                                value="all"
                                className={`rounded-[99px] h-[40px] md:h-[48px] lg:h-[56px] font-semibold text-[12px] md:text-[14px] lg:text-[16px] px-2 md:px-4 ${activeTab === 'all' ? 'bg-white text-[#0051FE]' : 'text-black'}`}
                            >
                                <img
                                    src="/assets/images/2User.svg"
                                    className="h-4 w-4 md:h-5 md:w-5 mr-1 md:mr-[8px]"
                                    style={
                                        activeTab === 'all'
                                            ? {
                                                  filter: 'invert(50%) sepia(100%) saturate(1000%) hue-rotate(0deg) brightness(100%) contrast(100%)'
                                              }
                                            : { filter: 'brightness(0) saturate(100%)' }
                                    }
                                    alt="clients"
                                />
                                <span className="hidden sm:inline">All Clients</span>
                                <span className="sm:hidden">All</span>
                            </TabsTrigger>
                            <TabsTrigger
                                value="recurring"
                                className={`rounded-[99px] h-[40px] md:h-[48px] lg:h-[56px] font-semibold text-[12px] md:text-[14px] lg:text-[16px] px-2 md:px-4 ${activeTab === 'recurring' ? 'bg-white text-[#0051FE]' : 'text-black'}`}
                            >
                                <img
                                    src="/assets/images/repeat-black.svg"
                                    className={`h-4 w-4 md:h-5 md:w-5 mr-1 md:mr-[8px] ${activeTab === 'recurring' ? 'filter-orange' : ''}`}
                                    style={
                                        activeTab === 'recurring'
                                            ? {
                                                  filter: 'invert(50%) sepia(100%) saturate(1000%) hue-rotate(0deg) brightness(100%) contrast(100%)'
                                              }
                                            : {}
                                    }
                                    alt="clients"
                                />
                                <span className="hidden sm:inline">Recurring</span>
                                <span className="sm:hidden">Recur</span>
                            </TabsTrigger>
                            <TabsTrigger
                                value="one-time"
                                className={`rounded-[99px] h-[40px] md:h-[48px] lg:h-[56px] font-semibold text-[12px] md:text-[14px] lg:text-[16px] px-2 md:px-4 ${activeTab === 'one-time' ? 'bg-white text-[#0051FE]' : 'text-black'}`}
                            >
                                <img
                                    src="/assets/images/Info-Square.svg"
                                    className={`h-4 w-4 md:h-5 md:w-5 mr-1 md:mr-[8px] ${activeTab === 'one-time' ? 'filter-orange' : ''}`}
                                    style={
                                        activeTab === 'one-time'
                                            ? {
                                                  filter: 'invert(50%) sepia(100%) saturate(1000%) hue-rotate(0deg) brightness(100%) contrast(100%)'
                                              }
                                            : {}
                                    }
                                    alt="clients"
                                />
                                <span className="hidden sm:inline">One-time ({oneTimeClients.length})</span>
                                <span className="sm:hidden">Once ({oneTimeClients.length})</span>
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent
                            value={activeTab}
                            className="space-y-4 lg:space-y-6 overflow-hidden w-full max-w-full"
                        >
                            {loading ? (
                                <Card className="glass-card border-border/50 w-full max-w-full overflow-hidden">
                                    <CardContent className="p-8 w-full max-w-full">
                                        <div className="flex items-center justify-center">
                                            <div className="text-center">
                                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                                                <p className="text-muted-foreground">Loading clients...</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ) : filteredClients.length === 0 ? (
                                <Card className="glass-card border-border/50 w-full max-w-full overflow-hidden">
                                    <CardContent className="p-16 text-center w-full max-w-full">
                                        <div className="w-24 h-24 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-6 animate-float">
                                            <User className="h-12 w-12 text-white" />
                                        </div>
                                        <h3 className="text-2xl font-bold mb-3">
                                            {clients.length === 0 ? 'No clients yet' : 'No clients found'}
                                        </h3>
                                        <p className="text-muted-foreground mb-6 text-lg">
                                            {clients.length === 0
                                                ? 'Start building your customer base by adding your first client'
                                                : 'Try adjusting your search or filter criteria'}
                                        </p>
                                        {clients.length === 0 && (
                                            <Button
                                                onClick={() => setShowAddModal(true)}
                                                size="lg"
                                                className="bg-gradient-primary hover:shadow-glow transition-all duration-300 hover-scale"
                                            >
                                                <Plus className="mr-2 h-5 w-5" />
                                                Add Your First Client
                                            </Button>
                                        )}
                                    </CardContent>
                                </Card>
                            ) : (
                                <Card className="glass-card border-none shadow-card w-full max-w-full overflow-hidden">
                                    <CardHeader className="px-4 md:px-6">
                                        <CardTitle className="flex items-center gap-[8px] font-semibold text-[#000000] text-[18px] md:text-[22px] lg:text-[24px]">
                                            <div className="border-[1px] border-[#D1D5DB] rounded-[3.81px]">
                                                <img
                                                    src="../assets/images/2User.svg"
                                                    alt="clients directory icon"
                                                    style={{
                                                        filter: 'brightness(0) saturate(100%) invert(23%) sepia(100%) saturate(7499%) hue-rotate(222deg) brightness(100%) contrast(100%)'
                                                    }}
                                                />
                                            </div>
                                            Client Directory
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="min-h-[400px] md:min-h-[600px] lg:min-h-[800px] flex flex-col px-0 md:px-6 overflow-hidden w-full max-w-full">
                                        <div
                                            className="flex-1 overflow-x-auto overflow-y-visible"
                                            style={{ width: '100%', maxWidth: '100vw' }}
                                        >
                                            <Table className="border-collapse [&_th]:border-b-0 min-w-[800px]">
                                                <TableHeader className="bg-[#F6F7F9] [&_tr]:border-b-0">
                                                    <TableRow className="">
                                                        <TableHead className="rounded-l-[12px] text-[9px] md:text-[10px] font-bold uppercase text-[#6B7280] px-2 md:px-4">
                                                            Clients
                                                        </TableHead>
                                                        <TableHead className="text-[9px] md:text-[10px] font-bold uppercase text-[#6B7280] px-2 md:px-4">
                                                            Contact
                                                        </TableHead>
                                                        <TableHead className="text-[9px] md:text-[10px] font-bold uppercase text-[#6B7280] px-2 md:px-4">
                                                            Total Jobs
                                                        </TableHead>
                                                        <TableHead className="text-[9px] md:text-[10px] font-bold uppercase text-[#6B7280] px-2 md:px-4">
                                                            Revenue
                                                        </TableHead>
                                                        <TableHead className="text-[9px] md:text-[10px] font-bold uppercase text-[#6B7280] px-2 md:px-4">
                                                            Last Job
                                                        </TableHead>
                                                        <TableHead className="text-[9px] md:text-[10px] font-bold uppercase text-[#6B7280] px-2 md:px-4">
                                                            tags
                                                        </TableHead>
                                                        <TableHead className="text-[9px] md:text-[10px] font-bold uppercase text-[#6B7280] px-2 md:px-4">
                                                            Status
                                                        </TableHead>
                                                        <TableHead className="rounded-r-[12px] text-[9px] md:text-[10px] font-bold uppercase text-[#6B7280] px-2 md:px-4">
                                                            Actions
                                                        </TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody className="[&_tr]:border-b [&_tr:last-child]:border-b-0">
                                                    {currentClients.map((client) => (
                                                        <TableRow
                                                            key={client.id}
                                                            className="border-border/50 hover:bg-muted/30"
                                                        >
                                                            <TableCell className="text-[11px] md:text-[12px] font-medium text-[#0051FE] px-2 md:px-4">
                                                                {client.name}
                                                            </TableCell>
                                                            <TableCell className="text-[11px] md:text-[12px] font-medium text-[#000000] px-2 md:px-4">
                                                                {client.phone}
                                                            </TableCell>
                                                            <TableCell className="text-[11px] md:text-[12px] font-medium text-[#000000] px-2 md:px-4">
                                                                {client.jobCount}
                                                            </TableCell>
                                                            <TableCell className="text-[11px] md:text-[12px] font-medium text-[#000000] px-2 md:px-4">
                                                                ${client.totalRevenue.toFixed(2)}
                                                            </TableCell>
                                                            <TableCell className="text-[11px] md:text-[12px] font-medium text-[#000000] px-2 md:px-4">
                                                                {client.lastJobDate ? (
                                                                    <div className="text-sm">
                                                                        {new Date(
                                                                            client.lastJobDate
                                                                        ).toLocaleDateString()}
                                                                    </div>
                                                                ) : (
                                                                    <span className="text-muted-foreground text-sm">
                                                                        Never
                                                                    </span>
                                                                )}
                                                            </TableCell>
                                                            <TableCell className="text-[11px] md:text-[12px] font-medium text-[#000000] px-2 md:px-4">
                                                                <div className="flex flex-wrap gap-1">
                                                                    {client.tags?.map((tag: any, index) => {
                                                                        const tagName =
                                                                            typeof tag === 'string' ? tag : tag.name
                                                                        const tagColor =
                                                                            typeof tag === 'string'
                                                                                ? '#0051FE'
                                                                                : tag.color

                                                                        return (
                                                                            <span
                                                                                key={index}
                                                                                className="text-white text-xs px-2 py-1 rounded-[3.8px] whitespace-nowrap"
                                                                                style={{ backgroundColor: tagColor }}
                                                                            >
                                                                                {tagName}
                                                                            </span>
                                                                        )
                                                                    })}
                                                                </div>
                                                            </TableCell>
                                                            <TableCell className="text-[11px] md:text-[12px] font-medium text-[#000000] px-2 md:px-4">
                                                                {getStatusBadge(client)}
                                                            </TableCell>
                                                            <TableCell className="text-[11px] md:text-[12px] font-medium text-[#000000] px-2 md:px-4">
                                                                <div className="flex items-center space-x-1">
                                                                    <DropdownMenu>
                                                                        <DropdownMenuTrigger asChild>
                                                                            <Button
                                                                                variant="ghost"
                                                                                size="icon"
                                                                                className="h-8 w-8 p-0 hover:bg-transparent hover:scale-110"
                                                                            >
                                                                                <svg
                                                                                    xmlns="http://www.w3.org/2000/svg"
                                                                                    width="24"
                                                                                    height="24"
                                                                                    viewBox="0 0 24 24"
                                                                                    fill="none"
                                                                                    stroke="currentColor"
                                                                                    strokeWidth="2"
                                                                                    strokeLinecap="round"
                                                                                    strokeLinejoin="round"
                                                                                    className="text-gray-600"
                                                                                >
                                                                                    <circle cx="5" cy="12" r="1" />
                                                                                    <circle cx="12" cy="12" r="1" />
                                                                                    <circle cx="19" cy="12" r="1" />
                                                                                </svg>
                                                                            </Button>
                                                                        </DropdownMenuTrigger>
                                                                        <DropdownMenuContent
                                                                            align="end"
                                                                            className="place-items-center p-0"
                                                                        >
                                                                            <DropdownMenuItem
                                                                                onClick={() =>
                                                                                    setSelectedClientId(client.id)
                                                                                }
                                                                                className="cursor-pointer"
                                                                            >
                                                                                View Details
                                                                            </DropdownMenuItem>
                                                                        </DropdownMenuContent>
                                                                    </DropdownMenu>
                                                                </div>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>

                                        {/* Pagination */}
                                        {totalPages > 1 && (
                                            <div className="flex items-center justify-between px-4 md:px-6 py-3 md:py-4 border-t border-gray-200">
                                                <div className="text-xs md:text-sm text-[#6B7280]">
                                                    {/* Showing {startIndex + 1} to {Math.min(endIndex, filteredClients.length)} of{' '}
                          {filteredClients.length} clients */}
                                                </div>
                                                <div className="flex items-center gap-0.5 md:gap-1">
                                                    {/* First page button */}
                                                    <button
                                                        className="h-[24px] md:h-[28px] min-w-[28px] md:min-w-[32px] px-1.5 md:px-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-xs md:text-sm font-medium"
                                                        onClick={() => setCurrentPage(1)}
                                                        disabled={currentPage === 1}
                                                    >
                                                        1
                                                    </button>
                                                    <button
                                                        className="h-[24px] md:h-[28px] w-[24px] md:w-[28px] rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                                                        onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                                        disabled={currentPage === 1}
                                                    >
                                                        <ChevronLeft className="h-3 w-3 md:h-4 md:w-4" />
                                                    </button>
                                                    {/* Current page number */}
                                                    <button
                                                        className="h-[24px] md:h-[28px] min-w-[28px] md:min-w-[32px] px-1.5 md:px-2 rounded-lg bg-blue-600 text-white text-xs md:text-sm font-medium"
                                                        disabled
                                                    >
                                                        {currentPage}
                                                    </button>
                                                    <button
                                                        className="h-[24px] md:h-[28px] w-[24px] md:w-[28px] rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                                                        onClick={() =>
                                                            setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                                                        }
                                                        disabled={currentPage >= totalPages}
                                                    >
                                                        <ChevronRight className="h-3 w-3 md:h-4 md:w-4" />
                                                    </button>
                                                    {/* Last page button */}
                                                    <button
                                                        className="h-[24px] md:h-[28px] min-w-[28px] md:min-w-[32px] px-1.5 md:px-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-xs md:text-sm font-medium"
                                                        onClick={() => setCurrentPage(totalPages)}
                                                        disabled={currentPage >= totalPages}
                                                    >
                                                        {totalPages}
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            )}
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
            {/* Add Client Modal */}
            <AddClientModal open={showAddModal} onOpenChange={setShowAddModal} onClientAdded={fetchClients} />

            {/* Client Profile Modal */}
            <Dialog open={!!selectedClientId} onOpenChange={() => setSelectedClientId(null)}>
                <DialogContent className="w-[95vw] md:w-[90vw] lg:w-[80vw] max-w-none max-h-[90vh] rounded-xl overflow-y-auto p-0 flex flex-col [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                    <div className="p-4 md:p-8 lg:p-20">
                        {selectedClientId && (
                            <ClientProfile clientId={selectedClientId} onClose={() => setSelectedClientId(null)} />
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default Clients
