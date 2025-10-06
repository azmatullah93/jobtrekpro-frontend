import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import api from '@/lib/axios'
import { AlertTriangle, CheckCircle, ChevronDown, Clock, Edit, Eye, Loader2, MoreHorizontal, Plus, RefreshCw, Trash2, FileText, Send, ArrowRight } from 'lucide-react'
import { OPEN_CREATE_JOB_MODAL, OPEN_CREATE_ESTIMATE_MODAL, OPEN_CONVERT_ESTIMATE_TO_JOB_MODAL } from '@/features/job/events/job.events'
import { useEvent } from '@/hooks'
import { useEffect, useState } from 'react'

// Simple stat card (inline for this page only)
function StatCard({ label, value }: { label: string; value: number }) {
	return (
		<Card className="shadow-none">
			<CardContent className="py-5">
				<div className="flex items-center justify-between">
					<div>
						<p className="text-xs text-muted-foreground mb-2">{label}</p>
						<div className="text-2xl font-bold">{value}</div>
					</div>
					<div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
						<span className="text-primary">📋</span>
					</div>
				</div>
			</CardContent>
		</Card>
	)
}

// Simple status pill component
function StatusPill({ status }: { status: string }) {
	const getStatusColor = (status: string) => {
		switch (status) {
			case 'draft':
				return 'bg-gray-100 text-gray-800'
			case 'sent':
				return 'bg-blue-100 text-blue-800'
			case 'viewed':
				return 'bg-purple-100 text-purple-800'
			case 'accepted':
				return 'bg-green-100 text-green-800'
			case 'declined':
				return 'bg-red-100 text-red-800'
			case 'expired':
				return 'bg-orange-100 text-orange-800'
			case 'converted':
				return 'bg-indigo-100 text-indigo-800'
			case 'resent':
				return 'bg-amber-100 text-amber-800'
			default:
				return 'bg-gray-100 text-gray-800'
		}
	}

	return (
		<span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
			{status.charAt(0).toUpperCase() + status.slice(1)}
		</span>
	)
}

// Estimate interface based on backend API response
interface Estimate {
	id: string
	estimateNumber: string
	title: string
	description?: string
	status: 'draft' | 'sent' | 'viewed' | 'accepted' | 'declined' | 'expired' | 'converted'
	locationAddress?: string
	validUntil?: string
	subtotal: number
	taxRate: number
	taxAmount: number
	totalAmount: number
	notes?: string
	terms?: string
	sentAt?: string
	viewedAt?: string
	acceptedAt?: string
	declinedAt?: string
	convertedToJobId?: string
	createdAt: string
	client?: {
		id: string
		name: string
		email?: string
		phone?: string
		address?: string
	}
	estimateItems?: {
		id: string
		description: string
		quantity: number
		rate: number
		amount: number
	}[]
	convertedToJob?: {
		id: string
		title: string
		status: string
	}
}

const Estimates = () => {
	const [estimates, setEstimates] = useState<Estimate[]>([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)
	const [statusFilter, setStatusFilter] = useState<string | null>(null)
	const [activeTab, setActiveTab] = useState<string>('active')
	const [deletingEstimateId, setDeletingEstimateId] = useState<string | null>(null)
	const [selectedEstimateForDetails, setSelectedEstimateForDetails] = useState<Estimate | null>(null)
	const [stats, setStats] = useState({
		total: 0,
		draft: 0,
		sent: 0,
		accepted: 0,
		totalValue: 0
	})
	const { emit, on } = useEvent()

	// Fetch estimates from API
	const fetchEstimates = async () => {
		try {
			setLoading(true)
			setError(null)
			console.log('Fetching estimates from API...')
			const response = await api.get('/estimates')
			console.log('Estimates API response:', response.data)
			if (response.data?.success) {
				const estimatesData = response.data.data || []
				console.log('Estimates fetched:', estimatesData.length, 'estimates')
				console.log('Estimate statuses:', estimatesData.map(e => ({ id: e.id, status: e.status })))
				setEstimates(estimatesData)
			} else {
				setError('Failed to fetch estimates')
			}
		} catch (err: any) {
			console.error('Error fetching estimates:', err)
			if (err?.response?.status === 404) {
				setEstimates([])
				setError(null)
			} else {
				setError('Failed to fetch estimates')
			}
		} finally {
			setLoading(false)
		}
	}

	// Calculate stats based on estimate status
	const calculateStats = (estimates: Estimate[]) => {
		const total = estimates.length
		const draft = estimates.filter(estimate => estimate.status === 'draft').length
		const sent = estimates.filter(estimate => estimate.status === 'sent').length
		const accepted = estimates.filter(estimate => estimate.status === 'accepted').length
		const totalValue = estimates.reduce((sum, estimate) => sum + Number(estimate.totalAmount), 0)
		
		return { total, draft, sent, accepted, totalValue }
	}

	// Fetch estimate statistics
	const fetchStats = async () => {
		try {
			const response = await api.get('/estimates/stats')
			if (response.data?.success) {
				const data = response.data.data
				const calculatedStats = calculateStats(estimates)
				setStats({
					total: calculatedStats.total || data.totalEstimates || 0,
					draft: calculatedStats.draft,
					sent: calculatedStats.sent,
					accepted: calculatedStats.accepted,
					totalValue: calculatedStats.totalValue || data.totalValue || 0
				})
			}
		} catch (err) {
			console.error('Error fetching estimate stats:', err)
			const calculatedStats = calculateStats(estimates)
			setStats(calculatedStats)
		}
	}

	// Delete estimate function
	const deleteEstimate = async (estimateId: string) => {
		try {
			setDeletingEstimateId(estimateId)
			const response = await api.delete(`/estimates/${estimateId}`)
			if (response.data?.success) {
				setEstimates(prevEstimates => prevEstimates.filter(estimate => estimate.id !== estimateId))
				fetchStats()
			} else {
				setError('Failed to delete estimate')
			}
		} catch (err) {
			console.error('Error deleting estimate:', err)
			setError('Failed to delete estimate')
		} finally {
			setDeletingEstimateId(null)
		}
	}

	// Send estimate function
	const sendEstimate = async (estimateId: string) => {
		try {
			const response = await api.post(`/estimates/${estimateId}/send`)
			if (response.data?.success) {
				// Update the estimate in the list
				setEstimates(prevEstimates => 
					prevEstimates.map(estimate => 
						estimate.id === estimateId 
							? { ...estimate, status: 'sent', sentAt: new Date().toISOString() }
							: estimate
					)
				)
			} else {
				setError('Failed to send estimate')
			}
		} catch (err) {
			console.error('Error sending estimate:', err)
			setError('Failed to send estimate')
		}
	}

	// Convert estimate to job function
	const convertToJob = (estimate: Estimate) => {
		// Open the job modal with estimate data
		emit(OPEN_CONVERT_ESTIMATE_TO_JOB_MODAL, estimate)
	}

	// Edit and resend declined estimate
	const editAndResendEstimate = async (estimate: Estimate) => {
		try {
			// Prepare the update payload
			const updatePayload = {
				title: estimate.title,
				description: estimate.description,
				locationAddress: estimate.locationAddress,
				status: 'draft',
				items: estimate.estimateItems?.map(item => ({
					description: item.description,
					quantity: Number(item.quantity),
					rate: Number(item.rate),
					amount: Number(item.amount)
				})) || []
			}

			// First, reset the estimate status to draft
			const updateResponse = await api.put(`/estimates/${estimate.id}`, updatePayload)

			if (updateResponse.data?.success) {
				// Update the estimate in the list
				setEstimates(prevEstimates => 
					prevEstimates.map(est => 
						est.id === estimate.id 
							? { ...est, status: 'draft', declinedAt: null }
							: est
					)
				)

				// Open the edit modal with the original estimate data (which has estimateItems)
				// The API response might not include all the original data
				emit(OPEN_CREATE_ESTIMATE_MODAL, estimate)
			} else {
				setError('Failed to reset estimate status')
			}
		} catch (err) {
			console.error('Error editing and resending estimate:', err)
			const errorMessage = err.response?.data?.message || 'Failed to edit and resend estimate'
			const validationErrors = err.response?.data?.error?.details || []
			if (validationErrors.length > 0) {
				setError(`${errorMessage}: ${validationErrors.join(', ')}`)
			} else {
				setError(errorMessage)
			}
		}
	}

	// Edit draft estimate
	const editDraftEstimate = (estimate: Estimate) => {
		// Open the edit modal with the estimate data
		emit(OPEN_CREATE_ESTIMATE_MODAL, estimate)
	}

	// Edit estimate (for sent/viewed status)
	const editEstimate = (estimate: Estimate) => {
		// Open the edit modal with the estimate data
		emit(OPEN_CREATE_ESTIMATE_MODAL, estimate)
	}

	useEffect(() => {
		fetchEstimates()
	}, [])

	// Listen for estimate creation events to refresh the list
	useEffect(() => {
		const handleEstimateCreated = () => {
			fetchEstimates()
			fetchStats()
		}

		const handleEstimateUpdated = () => {
			console.log('ESTIMATE_UPDATED event received, refreshing estimates list')
			fetchEstimates()
			fetchStats()
		}

		const handleEstimateUpdatedAndSent = () => {
			fetchEstimates()
			fetchStats()
		}

		// Listen for estimate events
		on('ESTIMATE_CREATED', handleEstimateCreated)
		on('ESTIMATE_UPDATED', handleEstimateUpdated)
		on('ESTIMATE_UPDATED_AND_SENT', handleEstimateUpdatedAndSent)
		
		// Cleanup listener
		return () => {
			// Note: You might need to implement an off method in your event system
		}
	}, [on])

	// Update stats when estimates change
	useEffect(() => {
		if (estimates.length > 0) {
			const calculatedStats = calculateStats(estimates)
			setStats(calculatedStats)
		}
	}, [estimates])

	// Filter estimates by status only (no tab filtering)
	const displayedEstimates = estimates.filter(estimate => {
		// Always exclude converted estimates from main display
		if (estimate.status === 'converted') {
			return false
		}
		
		// Filter by status filter if set
		const matchesStatus = !statusFilter || estimate.status === statusFilter
		
		return matchesStatus
	})

	// Get all unique statuses for filtering (excluding 'converted' since they're hidden)
	const allStatuses = ['draft', 'sent', 'viewed', 'accepted', 'declined', 'expired']

	// Format date and time for display
	const formatDateTime = (dateString?: string) => {
		if (!dateString) return '—'
		const date = new Date(dateString)
		return date.toLocaleDateString('en-US', {
			month: 'short',
			day: 'numeric',
			hour: 'numeric',
			minute: '2-digit',
			hour12: true
		})
	}

	// Format currency
	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat('en-US', {
			style: 'currency',
			currency: 'USD'
		}).format(amount)
	}

	if (loading) {
		return (
			<div className="flex items-center justify-center h-64">
				<div className="flex items-center gap-2">
					<Loader2 className="h-6 w-6 animate-spin" />
					<span>Loading estimates...</span>
				</div>
			</div>
		)
	}

	if (error) {
		return (
			<div className="flex items-center justify-center h-64">
				<div className="text-center">
					<p className="text-red-600 mb-4">{error}</p>
					<Button onClick={fetchEstimates}>Try Again</Button>
				</div>
			</div>
		)
	}

	return (
		<div className="space-y-6">

			{/* Stats */}
			<div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
				<StatCard label="Total Estimates" value={stats.total} />
				<StatCard label="Draft" value={stats.draft} />
				<StatCard label="Sent" value={stats.sent} />
				<StatCard label="Accepted" value={stats.accepted} />
			</div>

			{/* Total Value Card */}
			<Card>
				<CardContent className="py-5">
					<div className="flex items-center justify-between">
						<div>
							<p className="text-xs text-muted-foreground mb-2">Total Value</p>
							<div className="text-2xl font-bold">{formatCurrency(stats.totalValue)}</div>
						</div>
						<div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
							<span className="text-green-600">💰</span>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Estimate List with Tabs */}
			<Card>
				<CardHeader className="flex flex-row items-center justify-between space-y-0 py-4">
					<CardTitle className="text-base font-semibold">Estimate List</CardTitle>
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant="outline" size="sm" className="gap-1">
								{statusFilter ? `Status: ${statusFilter}` : 'Status'} <ChevronDown className="h-4 w-4" />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end">
							<DropdownMenuItem onClick={() => setStatusFilter(null)}>All</DropdownMenuItem>
							{allStatuses.map((status) => (
								<DropdownMenuItem key={status} onClick={() => setStatusFilter(status)}>
									{status.charAt(0).toUpperCase() + status.slice(1)}
								</DropdownMenuItem>
							))}
						</DropdownMenuContent>
					</DropdownMenu>
				</CardHeader>
				<CardContent>
					<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
						<TabsList className="grid w-full grid-cols-1">
							<TabsTrigger value="active">Estimates</TabsTrigger>
						</TabsList>
						
						<TabsContent value="active" className="mt-6">
							<div className="rounded-md border">
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead className="w-[100px]">ESTIMATE #</TableHead>
											<TableHead>CLIENT NAME</TableHead>
											<TableHead>ADDRESS</TableHead>
											<TableHead>AMOUNT</TableHead>
											<TableHead>VALID UNTIL</TableHead>
											<TableHead>STATUS</TableHead>
											<TableHead className="text-right">ACTIONS</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{displayedEstimates.length === 0 ? (
											<TableRow>
												<TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
													{statusFilter ? `No estimates found with status "${statusFilter}"` : 'No estimates found'}
												</TableCell>
											</TableRow>
										) : (
											displayedEstimates.map((estimate) => (
												<TableRow key={estimate.id}>
													<TableCell className="font-medium">{estimate.estimateNumber}</TableCell>
													<TableCell>
														<Button variant="link" className="p-0 h-auto">
															{estimate.client?.name || 'Unknown Client'}
														</Button>
													</TableCell>
													<TableCell className="text-muted-foreground">
														{estimate.locationAddress || estimate.client?.address || '—'}
													</TableCell>
													<TableCell className="font-medium">
														{formatCurrency(estimate.totalAmount)}
													</TableCell>
													<TableCell className="text-muted-foreground">
														{formatDateTime(estimate.validUntil)}
													</TableCell>
													<TableCell>
														<StatusPill status={estimate.status} />
													</TableCell>
													<TableCell className="text-right">
														<DropdownMenu>
															<DropdownMenuTrigger asChild>
																<Button variant="ghost" size="icon">
																	<MoreHorizontal className="h-4 w-4" />
																</Button>
															</DropdownMenuTrigger>
															<DropdownMenuContent align="end">
																<DropdownMenuItem onClick={() => {
																	console.log('View Details clicked for estimate:', estimate.id, estimate.title)
																	setSelectedEstimateForDetails(estimate)
																}}>
																	<Eye className="h-4 w-4 mr-2" />
																	View Details
																</DropdownMenuItem>
																{estimate.status === 'draft' && (
																	<DropdownMenuItem onClick={() => editDraftEstimate(estimate)}>
																		<Edit className="h-4 w-4 mr-2" />
																		Edit Estimate
																	</DropdownMenuItem>
																)}
																{estimate.status === 'draft' && (
																	<DropdownMenuItem onClick={() => sendEstimate(estimate.id)}>
																		<Send className="h-4 w-4 mr-2" />
																		Send Estimate
																	</DropdownMenuItem>
																)}
																{estimate.status === 'accepted' && !estimate.convertedToJobId && (
																	<DropdownMenuItem onClick={() => convertToJob(estimate)}>
																		<ArrowRight className="h-4 w-4 mr-2" />
																		Convert to Job
																	</DropdownMenuItem>
																)}
																{estimate.status === 'declined' && (
																	<DropdownMenuItem onClick={() => editAndResendEstimate(estimate)}>
																		<Edit className="h-4 w-4 mr-2" />
																		Edit & Resend
																	</DropdownMenuItem>
																)}
																{(estimate.status === 'sent' || estimate.status === 'viewed') && (
																	<DropdownMenuItem onClick={() => editEstimate(estimate)}>
																		<Edit className="h-4 w-4 mr-2" />
																		Edit Estimate
																	</DropdownMenuItem>
																)}
																{estimate.status === 'draft' && (
																	<AlertDialog>
																		<AlertDialogTrigger asChild>
																			<DropdownMenuItem 
																				onSelect={(e) => e.preventDefault()}
																				className="text-red-600 focus:text-red-600"
																			>
																				<Trash2 className="h-4 w-4 mr-2" />
																				Delete Estimate
																			</DropdownMenuItem>
																		</AlertDialogTrigger>
																		<AlertDialogContent>
																			<AlertDialogHeader>
																				<AlertDialogTitle>Are you sure?</AlertDialogTitle>
																				<AlertDialogDescription>
																					This action cannot be undone. This will permanently delete the estimate
																					<strong> "{estimate.title}"</strong> and remove all associated data.
																				</AlertDialogDescription>
																			</AlertDialogHeader>
																			<AlertDialogFooter>
																				<AlertDialogCancel>Cancel</AlertDialogCancel>
																				<AlertDialogAction
																					onClick={() => deleteEstimate(estimate.id)}
																					disabled={deletingEstimateId === estimate.id}
																					className="bg-red-600 hover:bg-red-700"
																				>
																					{deletingEstimateId === estimate.id ? (
																						<>
																							<Loader2 className="h-4 w-4 mr-2 animate-spin" />
																							Deleting...
																						</>
																					) : (
																						<>
																							<Trash2 className="h-4 w-4 mr-2" />
																							Delete
																						</>
																					)}
																				</AlertDialogAction>
																			</AlertDialogFooter>
																		</AlertDialogContent>
																	</AlertDialog>
																)}
															</DropdownMenuContent>
														</DropdownMenu>
													</TableCell>
												</TableRow>
											))
										)}
									</TableBody>
								</Table>
							</div>
						</TabsContent>
					</Tabs>
				</CardContent>
			</Card>

			{/* Mount modals - handled by parent Jobs page */}

			{/* Estimate Details Modal - Placeholder for now */}
			{selectedEstimateForDetails && (() => {
				console.log('Rendering estimate details modal for:', selectedEstimateForDetails.id)
				return null
			})()}
			{selectedEstimateForDetails && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
						<div className="flex justify-between items-center mb-4">
							<h2 className="text-xl font-semibold">Estimate Details</h2>
							<button 
								onClick={() => setSelectedEstimateForDetails(null)}
								className="text-gray-500 hover:text-gray-700 text-xl"
							>
								✕
							</button>
						</div>
						<div className="space-y-4">
							<div className="grid grid-cols-2 gap-4">
								<div>
									<label className="text-sm font-medium">Title</label>
									<p className="text-sm text-muted-foreground">{selectedEstimateForDetails.title}</p>
								</div>
								<div>
									<label className="text-sm font-medium">Amount</label>
									<p className="text-sm text-muted-foreground">{formatCurrency(selectedEstimateForDetails.totalAmount)}</p>
								</div>
								<div>
									<label className="text-sm font-medium">Status</label>
									<p className="text-sm text-muted-foreground">
										<StatusPill status={selectedEstimateForDetails.status} />
									</p>
								</div>
								<div>
									<label className="text-sm font-medium">Valid Until</label>
									<p className="text-sm text-muted-foreground">{formatDateTime(selectedEstimateForDetails.validUntil)}</p>
								</div>
							</div>
							{selectedEstimateForDetails.description && (
								<div>
									<label className="text-sm font-medium">Description</label>
									<p className="text-sm text-muted-foreground">{selectedEstimateForDetails.description}</p>
								</div>
							)}
						</div>
					</div>
				</div>
			)}
		</div>
	)
}

export default Estimates
