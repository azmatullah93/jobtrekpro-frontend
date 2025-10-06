import { AdminJobDetailsModal } from '@/components/job'
import JobModals from '@/features/job/components/modals/job-modals'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { OPEN_CREATE_JOB_MODAL, OPEN_CREATE_ESTIMATE_MODAL } from '@/features/job/events/job.events'
import { useEvent } from '@/hooks'
import api from '@/lib/axios'
import { AlertTriangle, CheckCircle, ChevronDown, Clock, Edit, Eye, FileText, Loader2, MoreHorizontal, Plus, RefreshCw, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import Estimates from './Estimates'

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
						<span className="text-primary">💼</span>
					</div>
				</div>
			</CardContent>
		</Card>
	)
}

// Simple status pill component
function StatusPill({ label }: { label: string }) {
	const getStatusColor = (status: string) => {
		switch (status) {
			case 'Pending':
				return 'bg-yellow-100 text-yellow-800'
			case 'Scheduled':
				return 'bg-blue-100 text-blue-800'
			default:
				return 'bg-gray-100 text-gray-800'
		}
	}

	return (
		<span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(label)}`}>
			{label}
		</span>
	)
}

// Job interface based on backend API response
interface Job {
	id: string
	title: string
	description?: string
	status: 'pending' | 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
	priority: 'low' | 'medium' | 'high' | 'urgent'
	jobTag?: string
	selectedTags: string[]
	// Backend may return snake_case
	job_tag?: string
	selected_tags?: string[]
	locationAddress?: string
	scheduledDate?: string
	createdAt: string
	client?: {
		id: string
		name: string
		email?: string
		phone?: string
		address?: string
	}
	assignedTechnician?: {
		id: string
		email: string
		profile?: {
			firstName?: string
			lastName?: string
		}
	}
	jobOffers?: {
		id: string
		status: 'pending' | 'sent' | 'accepted' | 'declined' | 'expired' | 'cancelled'
		rank: number
		sent_at?: string
		expires_at?: string
		responded_at?: string
		contractor: {
			id: string
			firstName?: string
			lastName?: string
			email: string
		}
	}[]
	// Contractor assignment fields
	candidate_contractor_ids?: string[]
	priority_contractor_ids?: string[]
	serviceDetails?: {
		basePrice?: number
		materialsCost?: number
		markup?: number
		durationHours?: number
		keywords?: string
		categoryId?: string
		subcategoryId?: string
		contractorWorkStatus?: string
		contractorStatusUpdatedAt?: string
	}
	service_details?: {
		basePrice?: number
		base_price?: number
		materialsCost?: number
		materials_cost?: number
		markup?: number
		durationHours?: number
		duration_hours?: number
		keywords?: string
		categoryId?: string
		category_id?: string
		subcategoryId?: string
		subcategory_id?: string
		contractorWorkStatus?: string
		contractor_status?: string
		contractorStatusUpdatedAt?: string
		contractor_status_updated_at?: string
	}
}

function TagPill({ label, onClick, color }: { label: string; onClick?: () => void; color?: string }) {
	const defaultStyles: Record<string, string> = {
		Urgent: 'bg-red-100 text-red-700',
		Recurring: 'bg-orange-100 text-orange-700',
		'First Visit': 'bg-blue-100 text-blue-700',
		Regular: 'bg-green-100 text-green-700',
		Maintenance: 'bg-yellow-100 text-yellow-700',
		Emergency: 'bg-purple-100 text-purple-700',
		'High Priority': 'bg-red-100 text-red-700',
		'Low Priority': 'bg-gray-100 text-gray-700'
	}
	
	const style = color ? { backgroundColor: color, color: 'white' } : {}
	const className = color 
		? 'px-2 py-0.5 rounded text-xs font-medium cursor-pointer'
		: `px-2 py-0.5 rounded text-xs font-medium ${defaultStyles[label] || 'bg-muted text-foreground'} cursor-pointer`
	
	return (
		<button
			type="button"
			onClick={onClick}
			className={className}
			style={style}
		>
			{label}
		</button>
	)
}


const Jobs = () => {
	const [activeTab, setActiveTab] = useState<string>('jobs')
	const [jobs, setJobs] = useState<Job[]>([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)
	const [tagFilter, setTagFilter] = useState<string | null>(null)
	const [deletingJobId, setDeletingJobId] = useState<string | null>(null)
	const [selectedJobForDetails, setSelectedJobForDetails] = useState<Job | null>(null)
	const [refreshingJobDetails, setRefreshingJobDetails] = useState(false)
	const [filteredContractors, setFilteredContractors] = useState<any[]>([])
	const [stats, setStats] = useState({
		total: 0,
		scheduled: 0,
		pending: 0,
		completed: 0
	})
	const { emit, on } = useEvent()

	// Fetch jobs from API
	const fetchJobs = async () => {
		try {
			setLoading(true)
			setError(null)
			console.log('Fetching jobs from API...')
			const response = await api.get('/jobs')
			console.log('Jobs API response:', response.data)
			if (response.data?.success) {
				setJobs(response.data.data || [])
				console.log('Jobs updated:', response.data.data?.length || 0, 'jobs')
			} else {
				setError('Failed to fetch jobs')
			}
		} catch (err: any) {
			console.error('Error fetching jobs:', err)
			// Treat 404 as empty list (some live backends return 404 when no jobs)
			if (err?.response?.status === 404) {
				setJobs([])
				setError(null)
			} else {
				setError('Failed to fetch jobs')
			}
		} finally {
			setLoading(false)
		}
	}

	// Calculate stats based on job status
	const calculateStats = (jobs: Job[]) => {
		const total = jobs.length
		const scheduled = jobs.filter(job => job.status === 'scheduled').length
		const pending = jobs.filter(job => job.status === 'pending').length
		
		return { total, scheduled, pending, completed: 0 }
	}

	// Fetch job statistics
	const fetchStats = async () => {
		try {
			const response = await api.get('/jobs/stats')
			if (response.data?.success) {
				const data = response.data.data
				// Use backend stats as fallback, but calculate our own based on scheduled date
				const calculatedStats = calculateStats(jobs)
				setStats({
					total: calculatedStats.total || data.total || 0,
					scheduled: calculatedStats.scheduled,
					pending: calculatedStats.pending,
					completed: calculatedStats.completed || data.byStatus?.completed || 0
				})
			}
		} catch (err) {
			console.error('Error fetching job stats:', err)
			// Fallback to calculated stats from current jobs
			const calculatedStats = calculateStats(jobs)
			setStats(calculatedStats)
		}
	}

	// Delete job function
	const deleteJob = async (jobId: string) => {
		try {
			setDeletingJobId(jobId)
			const response = await api.delete(`/jobs/${jobId}`)
			if (response.data?.success) {
				// Remove job from local state
				setJobs(prevJobs => prevJobs.filter(job => job.id !== jobId))
				// Refresh stats
				fetchStats()
			} else {
				setError('Failed to delete job')
			}
		} catch (err) {
			console.error('Error deleting job:', err)
			setError('Failed to delete job')
		} finally {
			setDeletingJobId(null)
		}
	}

	useEffect(() => {
		fetchJobs()
	}, [])

	// Update stats when jobs change
	useEffect(() => {
		if (jobs.length > 0) {
			const calculatedStats = calculateStats(jobs)
			setStats(calculatedStats)
		}
	}, [jobs])

	// Listen for job creation events to refresh the list
	useEffect(() => {
		const handleJobCreated = () => {
			console.log('JOB_CREATED event received, refreshing jobs list')
			fetchJobs()
			fetchStats()
		}

		// Listen for job creation events
		on('JOB_CREATED', handleJobCreated)
		
		// Cleanup listener
		return () => {
			// Note: You might need to implement an off method in your event system
		}
	}, [on])

	// Fetch contractor details when a job is selected for details
	useEffect(() => {
		if (selectedJobForDetails) {
			const allContractorIds = [
				...(selectedJobForDetails.candidate_contractor_ids || []),
				...(selectedJobForDetails.priority_contractor_ids || [])
			]
			if (allContractorIds.length > 0) {
				fetchFilteredContractors(allContractorIds)
			} else {
				setFilteredContractors([])
			}
		} else {
			setFilteredContractors([])
		}
	}, [selectedJobForDetails])

	// Function to fetch contractor details for filtered contractor IDs
	const fetchFilteredContractors = async (contractorIds: string[]) => {
		if (!contractorIds || contractorIds.length === 0) {
			setFilteredContractors([])
			return
		}

		try {
			console.log('🔍 Fetching contractor details for IDs:', contractorIds)
			const promises = contractorIds.map(async (contractorId) => {
				try {
					const response = await api.get(`/contractors/${contractorId}`)
					if (response.data?.success) {
						return response.data.data
					}
					return null
				} catch (error) {
					console.error(`Error fetching contractor ${contractorId}:`, error)
					return null
				}
			})

			const contractors = await Promise.all(promises)
			const validContractors = contractors.filter(Boolean)
			console.log('🔍 Fetched contractor details:', validContractors)
			setFilteredContractors(validContractors)
		} catch (error) {
			console.error('Error fetching filtered contractors:', error)
			setFilteredContractors([])
		}
	}

	// Function to refresh job details
	const refreshJobDetails = async () => {
		if (!selectedJobForDetails?.id) return
		
		try {
			setRefreshingJobDetails(true)
			const response = await api.get(`/jobs/${selectedJobForDetails.id}`)
			if (response.data?.success) {
				setSelectedJobForDetails(response.data.data)
				// Also update the job in the main jobs list
				setJobs(prevJobs => 
					prevJobs.map(job => 
						job.id === selectedJobForDetails.id 
							? response.data.data 
							: job
					)
				)
			}
		} catch (error) {
			console.error('Error refreshing job details:', error)
		} finally {
			setRefreshingJobDetails(false)
		}
	}

	// Filter jobs by tag
	const displayedJobs = useMemo(() => {
		if (!tagFilter) return jobs
		return jobs.filter((job) => 
			job.selectedTags?.includes(tagFilter) || 
			job.jobTag === tagFilter
		)
	}, [jobs, tagFilter])

	// Get all unique tags for filtering
	const allTags = useMemo(() => {
		const tagSet = new Set<string>()
		jobs.forEach(job => {
			if (job.jobTag) tagSet.add(job.jobTag)
			job.selectedTags?.forEach(tag => tagSet.add(tag))
		})
		return Array.from(tagSet)
	}, [jobs])

	// Format date and time for display
	const formatDateTime = (scheduledDate?: string) => {
		if (!scheduledDate) return '—'
		const date = new Date(scheduledDate)
		return date.toLocaleDateString('en-US', {
			month: 'short',
			day: 'numeric',
			hour: 'numeric',
			minute: '2-digit',
			hour12: true
		})
	}

	// Get technician name
	const getTechnicianName = (technician?: Job['assignedTechnician']) => {
		if (!technician) return 'Unassigned'
		const { profile } = technician
		if (profile?.firstName && profile?.lastName) {
			return `${profile.firstName} ${profile.lastName}`
		}
		return technician.email || 'Unassigned'
	}

	// Get contractor assignment display
	const getContractorAssignment = (job: Job) => {
		// If someone accepted the offer, show only that contractor
		const acceptedOffer = job.jobOffers?.find(offer => offer.status === 'accepted')
		if (acceptedOffer) {
			const contractor = acceptedOffer.contractor
			const name = contractor.firstName && contractor.lastName 
				? `${contractor.firstName} ${contractor.lastName}`
				: contractor.email
			return { type: 'accepted', name, contractor }
		}

		// Also check if there's an assigned technician (fallback)
		if (job.assignedTechnician) {
			const name = getTechnicianName(job.assignedTechnician)
			return { type: 'accepted', name, contractor: job.assignedTechnician }
		}

		// Show all contractors (including expired, declined, etc.) if any offers were sent
		const allOffers = job.jobOffers || []
		
		if (allOffers.length > 0) {
			return { 
				type: 'offers_sent', 
				offers: allOffers,
				count: allOffers.length
			}
		}

		// No offers sent yet
		return { type: 'unassigned' }
	}

	// Check if job has been accepted by a contractor
	const isJobAccepted = (job: Job) => {
		return job.jobOffers?.some(offer => offer.status === 'accepted') || false
	}

	// Format time for display
	const formatTime = (dateString?: string) => {
		if (!dateString) return '—'
		return new Date(dateString).toLocaleString('en-US', {
			month: 'short',
			day: 'numeric',
			hour: 'numeric',
			minute: '2-digit',
			hour12: true
		})
	}

	// Get status badge for offer
	const getOfferStatusBadge = (status: string) => {
		switch (status) {
			case 'sent':
				return <Badge variant="default" className="bg-blue-100 text-blue-800">Sent</Badge>
			case 'pending':
				return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Pending</Badge>
			case 'accepted':
				return <Badge variant="default" className="bg-green-100 text-green-800">Accepted</Badge>
			case 'declined':
				return <Badge variant="destructive" className="bg-red-100 text-red-800">Declined</Badge>
			case 'expired':
				return <Badge variant="destructive" className="bg-gray-100 text-gray-800">Expired</Badge>
			default:
				return <Badge variant="secondary">{status}</Badge>
		}
	}

	// Contractor Assignment Component
	const ContractorAssignment = ({ job }: { job: Job }) => {
		const assignment = getContractorAssignment(job)

		if (assignment.type === 'accepted') {
			return (
				<Button variant="link" className="p-0 h-auto text-green-600">
					<CheckCircle className="h-4 w-4 mr-1" />
					{assignment.name}
				</Button>
			)
		}

		if (assignment.type === 'offers_sent') {
			return (
				<Dialog>
					<DialogTrigger asChild>
						<Button variant="link" className="p-0 h-auto text-gray-500">
							<AlertTriangle className="h-4 w-4 mr-1" />
							Unassigned
						</Button>
					</DialogTrigger>
					<DialogContent className="max-w-2xl">
						<DialogHeader>
							<DialogTitle>Contractor Offers</DialogTitle>
							<DialogDescription>
								Job offers sent to contractors for "{job.title}"
							</DialogDescription>
						</DialogHeader>
						<div className="space-y-4">
							{assignment.offers
								.sort((a, b) => a.rank - b.rank) // Sort by rank
								.map((offer, index) => {
								const contractor = offer.contractor
								const contractorName = contractor.firstName && contractor.lastName 
									? `${contractor.firstName} ${contractor.lastName}`
									: contractor.email

								return (
									<div key={offer.id} className="flex items-center justify-between p-4 border rounded-lg">
										<div className="flex items-center space-x-4">
											<div className="flex items-center space-x-2">
												<Badge variant="outline">#{offer.rank}</Badge>
												<span className="font-medium">{contractorName}</span>
											</div>
											<div className="text-sm text-gray-500">
												{contractor.email}
											</div>
										</div>
										<div className="flex items-center space-x-4">
											{getOfferStatusBadge(offer.status)}
											<div className="text-sm text-gray-500">
												{offer.sent_at && (
													<div className="flex items-center space-x-1">
														<Clock className="h-3 w-3" />
														<span>Sent: {formatTime(offer.sent_at)}</span>
													</div>
												)}
											</div>
										</div>
									</div>
								)
							})}
						</div>
					</DialogContent>
				</Dialog>
			)
		}

		// Unassigned
		return (
			<Button variant="link" className="p-0 h-auto text-gray-500">
				<AlertTriangle className="h-4 w-4 mr-1" />
				Unassigned
			</Button>
		)
	}

	// Normalize tags from either camelCase or snake_case
	const getDisplayTags = (job: Job): string[] => {
		if (Array.isArray(job.selectedTags) && job.selectedTags.length) return job.selectedTags
		if (Array.isArray(job.selected_tags) && job.selected_tags.length) return job.selected_tags
		return job.jobTag ? [job.jobTag] : job.job_tag ? [job.job_tag] : []
	}

	// Get display status based on actual job status
	const getDisplayStatus = (job: Job) => {
		switch (job.status) {
			case 'pending':
				return 'Pending'
			case 'scheduled':
				return 'Scheduled'
			default:
				return 'Pending'
		}
	}

	if (loading) {
		return (
			<div className="flex items-center justify-center h-64">
				<div className="flex items-center gap-2">
					<Loader2 className="h-6 w-6 animate-spin" />
					<span>Loading jobs...</span>
				</div>
			</div>
		)
	}

	if (error) {
		return (
			<div className="flex items-center justify-center h-64">
				<div className="text-center">
					<p className="text-red-600 mb-4">{error}</p>
					<Button onClick={fetchJobs}>Try Again</Button>
				</div>
			</div>
		)
	}

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-start justify-between">
				<div>
					<h1 className="text-2xl md:text-3xl font-bold">Jobs & Estimates Management</h1>
					<p className="text-sm text-muted-foreground mt-1">Manage jobs and estimates in one place</p>
				</div>
				<div className="flex gap-2">
					<Button 
						variant="outline" 
						size="sm" 
						onClick={() => {
							fetchJobs()
							fetchStats()
						}}
						disabled={loading}
						className="gap-2"
					>
						<RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
						Refresh
					</Button>
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button className="gap-2">
								<Plus className="h-4 w-4" /> New
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end">
							<DropdownMenuItem onClick={() => emit(OPEN_CREATE_JOB_MODAL)}>
								<Plus className="h-4 w-4 mr-2" />
								Job
							</DropdownMenuItem>
							<DropdownMenuItem onClick={() => emit(OPEN_CREATE_ESTIMATE_MODAL)}>
								<FileText className="h-4 w-4 mr-2" />
								Estimate
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			</div>

			{/* Tabs */}
			<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
				<TabsList className="grid w-full grid-cols-2">
					<TabsTrigger value="jobs">Jobs</TabsTrigger>
					<TabsTrigger value="estimates">Estimates</TabsTrigger>
				</TabsList>
				
				<TabsContent value="jobs" className="mt-6">
					{/* Stats */}
					<div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
						<StatCard label="Total Jobs" value={stats.total} />
						<StatCard label="Scheduled Jobs" value={stats.scheduled} />
						<StatCard label="Pending Jobs" value={stats.pending} />
					</div>

			{/* Job List */}
			<Card>
				<CardHeader className="flex flex-row items-center justify-between space-y-0 py-4">
					<CardTitle className="text-base font-semibold">Job List</CardTitle>
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant="outline" size="sm" className="gap-1">
								{tagFilter ? `Tag: ${tagFilter}` : 'Tags'} <ChevronDown className="h-4 w-4" />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end">
							<DropdownMenuItem onClick={() => setTagFilter(null)}>All</DropdownMenuItem>
							{allTags.map((tag) => (
								<DropdownMenuItem key={tag} onClick={() => setTagFilter(tag)}>
									{tag}
								</DropdownMenuItem>
							))}
						</DropdownMenuContent>
					</DropdownMenu>
				</CardHeader>
				<CardContent>
					<div className="rounded-md border">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead className="w-[80px]">JOB ID</TableHead>
									<TableHead>CLIENT NAME</TableHead>
									<TableHead>ADDRESS</TableHead>
									<TableHead>DATE/TIME</TableHead>
									<TableHead>TECH ASSIGNED</TableHead>
									<TableHead>TAGS</TableHead>
									<TableHead>STATUS</TableHead>
									<TableHead className="text-right">ACTIONS</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{displayedJobs.length === 0 ? (
									<TableRow>
										<TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
											{tagFilter ? `No jobs found with tag "${tagFilter}"` : 'No jobs found'}
										</TableCell>
									</TableRow>
								) : (
									displayedJobs.map((job) => (
										<TableRow key={job.id}>
											<TableCell className="font-medium">#{job.id.slice(-4)}</TableCell>
											<TableCell>
												<Button variant="link" className="p-0 h-auto">
													{job.client?.name || 'Unknown Client'}
												</Button>
											</TableCell>
											<TableCell className="text-muted-foreground">
												{job.locationAddress || job.client?.address || '—'}
											</TableCell>
											<TableCell className="text-muted-foreground">
												{formatDateTime(job.scheduledDate)}
											</TableCell>
											<TableCell>
												<ContractorAssignment job={job} />
											</TableCell>
											<TableCell className="space-x-2">
							{getDisplayTags(job).length > 0 ? (
								getDisplayTags(job).map((tag) => (
														<TagPill key={tag} label={tag} onClick={() => setTagFilter(tag)} />
													))
							) : (
													<span className="text-muted-foreground text-xs">—</span>
												)}
											</TableCell>
											<TableCell>
												<StatusPill label={getDisplayStatus(job)} />
											</TableCell>
											<TableCell className="text-right">
												<DropdownMenu>
													<DropdownMenuTrigger asChild>
														<Button variant="ghost" size="icon">
															<MoreHorizontal className="h-4 w-4" />
														</Button>
													</DropdownMenuTrigger>
													<DropdownMenuContent align="end">
														<DropdownMenuItem onClick={() => setSelectedJobForDetails(job)}>
															<Eye className="h-4 w-4 mr-2" />
															View Details
														</DropdownMenuItem>
														<DropdownMenuItem 
															disabled={isJobAccepted(job)}
															className={isJobAccepted(job) ? "opacity-50 cursor-not-allowed" : ""}
														>
															<Edit className="h-4 w-4 mr-2" />
															Edit Job
															{isJobAccepted(job) && (
																<span className="ml-2 text-xs text-gray-500">(Job accepted)</span>
															)}
														</DropdownMenuItem>
														<AlertDialog>
															<AlertDialogTrigger asChild>
																<DropdownMenuItem 
																	onSelect={(e) => e.preventDefault()}
																	className={`text-red-600 focus:text-red-600 ${isJobAccepted(job) ? "opacity-50 cursor-not-allowed" : ""}`}
																	disabled={isJobAccepted(job)}
																>
																	<Trash2 className="h-4 w-4 mr-2" />
																	Delete Job
																	{isJobAccepted(job) && (
																		<span className="ml-2 text-xs text-gray-500">(Job accepted)</span>
																	)}
																</DropdownMenuItem>
															</AlertDialogTrigger>
															<AlertDialogContent>
																<AlertDialogHeader>
																	<AlertDialogTitle>Are you sure?</AlertDialogTitle>
																	<AlertDialogDescription>
																		This action cannot be undone. This will permanently delete the job
																		<strong> "{job.title}"</strong> and remove all associated data.
																	</AlertDialogDescription>
																</AlertDialogHeader>
																<AlertDialogFooter>
																	<AlertDialogCancel>Cancel</AlertDialogCancel>
																	<AlertDialogAction
																		onClick={() => deleteJob(job.id)}
																		disabled={deletingJobId === job.id || isJobAccepted(job)}
																		className="bg-red-600 hover:bg-red-700"
																	>
																		{deletingJobId === job.id ? (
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
													</DropdownMenuContent>
												</DropdownMenu>
											</TableCell>
										</TableRow>
									))
								)}
							</TableBody>
						</Table>
					</div>
				</CardContent>
			</Card>
				</TabsContent>
				
				<TabsContent value="estimates" className="mt-6">
					<Estimates />
				</TabsContent>
			</Tabs>

			{/* Job Creation and Estimate Modals */}
			<JobModals />
			
			{/* Job Details Modal */}
			 <AdminJobDetailsModal 
				open={!!selectedJobForDetails}
				onOpenChange={(open) => !open && setSelectedJobForDetails(null)}
				onRefresh={refreshJobDetails}
				data={selectedJobForDetails ? {
					id: selectedJobForDetails.id,
					client: selectedJobForDetails.client,
					address: selectedJobForDetails.locationAddress || selectedJobForDetails.client?.address,
					jobTitle: selectedJobForDetails.title,
					date: selectedJobForDetails.scheduledDate ? formatDateTime(selectedJobForDetails.scheduledDate) : undefined,
					time: selectedJobForDetails.scheduledDate ? formatDateTime(selectedJobForDetails.scheduledDate) : undefined,
					assignedTech: getTechnicianName(selectedJobForDetails.assignedTechnician),
					status: getDisplayStatus(selectedJobForDetails),
					tags: getDisplayTags(selectedJobForDetails),
					notes: selectedJobForDetails.description,
					invoiceAmount: (() => {
						// Debug: Log the job data to see what's available
						console.log('Job data for invoice:', selectedJobForDetails)
						
						// Try different possible field names
						const serviceDetails = selectedJobForDetails.serviceDetails || selectedJobForDetails.service_details
						const basePrice = serviceDetails?.basePrice || serviceDetails?.base_price || selectedJobForDetails.basePrice || selectedJobForDetails.base_price
						
						if (!basePrice) {
							console.log('No base price found. Available fields:', Object.keys(selectedJobForDetails))
							return 'Not set'
						}
						
						const materialsCost = serviceDetails?.materialsCost || serviceDetails?.materials_cost || 0
						const markup = serviceDetails?.markup || 0
						
						// Calculate total: basePrice + materialsCost + (markup% of basePrice)
						const markupAmount = (basePrice * markup) / 100
						const total = basePrice + materialsCost + markupAmount
						
						return `$${total.toFixed(2)}`
					})(),
					invoiceBreakdown: (() => {
						const serviceDetails = selectedJobForDetails.serviceDetails || selectedJobForDetails.service_details
						const basePrice = serviceDetails?.basePrice || serviceDetails?.base_price || selectedJobForDetails.basePrice || selectedJobForDetails.base_price
						
						if (!basePrice) return undefined
						
						const materialsCost = serviceDetails?.materialsCost || serviceDetails?.materials_cost || 0
						const markup = serviceDetails?.markup || 0
						const markupAmount = (basePrice * markup) / 100
						
						return {
							basePrice,
							materialsCost,
							markup,
							markupAmount
						}
					})(),
					serviceDetails: selectedJobForDetails.serviceDetails || selectedJobForDetails.service_details,
					technicianActivity: {
						jobSummary: {
							timeline: (selectedJobForDetails.serviceDetails?.jobSummary?.timeline || 
									  selectedJobForDetails.service_details?.jobSummary?.timeline || 
									  []),
							totalTime: selectedJobForDetails.serviceDetails?.jobSummary?.totalTime || 
									  selectedJobForDetails.service_details?.jobSummary?.totalTime || 
									  '0 min'
						}
					},
					generalFiles: selectedJobForDetails.generalFiles || [],
					// Map filtered contractors to assignment requests
					assignmentRequests: (() => {
						console.log('🔍 Mapping assignment requests for job:', selectedJobForDetails.id)
						console.log('🔍 Full job data:', selectedJobForDetails)
						console.log('🔍 Job offers data:', selectedJobForDetails.jobOffers)
						console.log('🔍 Candidate contractor IDs:', selectedJobForDetails.candidate_contractor_ids)
						console.log('🔍 Priority contractor IDs:', selectedJobForDetails.priority_contractor_ids)
						
						// Get all filtered contractor IDs (candidates + priority)
						const allFilteredContractorIds = new Set([
							...(selectedJobForDetails.candidate_contractor_ids || []),
							...(selectedJobForDetails.priority_contractor_ids || [])
						])
						
						console.log('🔍 All filtered contractor IDs:', Array.from(allFilteredContractorIds))
						
						// If we have job offers, map them to show status
						if (selectedJobForDetails.jobOffers && selectedJobForDetails.jobOffers.length > 0) {
							return selectedJobForDetails.jobOffers.map(offer => ({
								id: offer.id,
								jobId: selectedJobForDetails.id,
								contractorName: offer.contractor?.firstName && offer.contractor?.lastName 
									? `${offer.contractor.firstName} ${offer.contractor.lastName}`
									: offer.contractor?.email || 'Unknown Contractor',
								contractorEmail: offer.contractor?.email || '',
								status: offer.status === 'accepted' ? 'accepted' : 
										offer.status === 'declined' ? 'rejected' : 'pending',
								requestedAt: offer.sent_at,
								responseTime: offer.responded_at
							}))
						}
						
						// If no job offers but we have filtered contractor IDs, show them with real contractor details
						if (allFilteredContractorIds.size > 0) {
							console.log('🔍 Creating assignment requests for filtered contractors (no offers sent yet)')
							console.log('🔍 Available filtered contractors:', filteredContractors)
							
							// Use real contractor details if available, otherwise fallback to placeholder
							return Array.from(allFilteredContractorIds).map((contractorId, index) => {
								const contractor = filteredContractors.find(c => c.id === contractorId)
								
								if (contractor) {
									// Use real contractor details
									const contractorName = contractor.profile?.firstName && contractor.profile?.lastName 
										? `${contractor.profile.firstName} ${contractor.profile.lastName}`
										: contractor.email || 'Unknown Contractor'
									
									return {
										id: `filtered-${contractorId}`,
										jobId: selectedJobForDetails.id,
										contractorName,
										contractorEmail: contractor.email || '',
										status: 'pending' as const, // Indicates job offers haven't been sent yet
										requestedAt: selectedJobForDetails.createdAt,
										responseTime: null
									}
								} else {
									// Fallback to placeholder if contractor details not loaded yet
									return {
										id: `filtered-${contractorId}`,
										jobId: selectedJobForDetails.id,
										contractorName: `Contractor ${contractorId.slice(-4)}`,
										contractorEmail: `contractor-${contractorId.slice(-4)}@example.com`,
										status: 'pending' as const, // Indicates job offers haven't been sent yet
										requestedAt: selectedJobForDetails.createdAt,
										responseTime: null
									}
								}
							})
						}
						
						console.log('🔍 No filtered contractor data found for assignment requests')
						return []
					})()
				} : undefined}
			/>

		</div>
	)
}

export default Jobs
