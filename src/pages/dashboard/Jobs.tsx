import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { ChevronDown, MoreHorizontal, Plus, Loader2, RefreshCw, Trash2, Edit } from 'lucide-react'
import { useMemo, useState, useEffect } from 'react'
import { useEvent } from '@/hooks'
import { OPEN_CREATE_JOB_MODAL } from '@/features/job/events/job.events'
import JobModals from '@/features/job/components/modals/job-modals'
import api from '@/lib/axios'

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

// Job interface based on backend API response
interface Job {
	id: string
	title: string
	description?: string
	status: 'pending' | 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
	priority: 'low' | 'medium' | 'high' | 'urgent'
	jobTag?: string
	selectedTags: string[]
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

function StatusPill({ label }: { label: string }) {
	const styles: Record<string, string> = {
		scheduled: 'bg-blue-50 text-blue-700 border border-blue-200',
		in_progress: 'bg-yellow-50 text-yellow-700 border border-yellow-200',
		completed: 'bg-green-50 text-green-700 border border-green-200',
		cancelled: 'bg-red-50 text-red-700 border border-red-200',
		// Legacy support
		Scheduled: 'bg-blue-50 text-blue-700 border border-blue-200',
		Pending: 'bg-pink-50 text-pink-700 border border-pink-200'
	}
	return <span className={`px-2 py-0.5 rounded text-xs font-medium ${styles[label] || 'bg-muted text-foreground'}`}>{label}</span>
}

const Jobs = () => {
	const [jobs, setJobs] = useState<Job[]>([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)
	const [tagFilter, setTagFilter] = useState<string | null>(null)
	const [deletingJobId, setDeletingJobId] = useState<string | null>(null)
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
			const response = await api.get('/jobs')
			if (response.data?.success) {
				setJobs(response.data.data || [])
			} else {
				setError('Failed to fetch jobs')
			}
		} catch (err) {
			console.error('Error fetching jobs:', err)
			setError('Failed to fetch jobs')
		} finally {
			setLoading(false)
		}
	}

	// Calculate stats based on scheduled date logic
	const calculateStats = (jobs: Job[]) => {
		const total = jobs.length
		const scheduled = jobs.filter(job => job.scheduledDate).length
		const pending = jobs.filter(job => !job.scheduledDate).length
		const completed = jobs.filter(job => job.status === 'completed').length
		
		return { total, scheduled, pending, completed }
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

	// Get display status based on actual job status
	const getDisplayStatus = (job: Job) => {
		switch (job.status) {
			case 'pending':
				return 'Pending'
			case 'scheduled':
				return 'Scheduled'
			case 'in_progress':
				return 'In Progress'
			case 'completed':
				return 'Completed'
			case 'cancelled':
				return 'Cancelled'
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
					<h1 className="text-2xl md:text-3xl font-bold">Jobs Management</h1>
					<p className="text-sm text-muted-foreground mt-1">Manage and add new jobs here</p>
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
					<Button className="gap-2" onClick={() => emit(OPEN_CREATE_JOB_MODAL)}>
						<Plus className="h-4 w-4" /> Add New Job
					</Button>
				</div>
			</div>

			{/* Stats */}
			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
				<StatCard label="Total Jobs" value={stats.total} />
				<StatCard label="Scheduled Jobs" value={stats.scheduled} />
				<StatCard label="Pending Jobs" value={stats.pending} />
				<StatCard label="Completed Jobs" value={stats.completed} />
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
												<Button variant="link" className="p-0 h-auto">
													{getTechnicianName(job.assignedTechnician)}
												</Button>
											</TableCell>
											<TableCell className="space-x-2">
												{job.selectedTags?.length > 0 ? (
													job.selectedTags.map((tag) => (
														<TagPill key={tag} label={tag} onClick={() => setTagFilter(tag)} />
													))
												) : job.jobTag ? (
													<TagPill label={job.jobTag} onClick={() => setTagFilter(job.jobTag!)} />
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
														<DropdownMenuItem>
															<Edit className="h-4 w-4 mr-2" />
															Edit Job
														</DropdownMenuItem>
														<AlertDialog>
															<AlertDialogTrigger asChild>
																<DropdownMenuItem 
																	onSelect={(e) => e.preventDefault()}
																	className="text-red-600 focus:text-red-600"
																>
																	<Trash2 className="h-4 w-4 mr-2" />
																	Delete Job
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
																		disabled={deletingJobId === job.id}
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

			{/* Mount modals */}
			<JobModals />
		</div>
	)
}

export default Jobs
