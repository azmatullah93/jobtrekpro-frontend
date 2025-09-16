import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ChevronDown, MoreHorizontal, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useEvent } from '@/hooks'
import { OPEN_CREATE_JOB_MODAL } from '@/features/job/events/job.events'
import JobModals from '@/features/job/components/modals/job-modals'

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

// Mock data to render the table UI (page-only)
const JOBS = [
	{
		id: '#1031',
		client: 'John Smith',
		address: '123 Main St',
		datetime: 'Aug 15, 10:00am',
		tech: 'Mike Turner',
		tags: ['Urgent'],
		status: 'Scheduled'
	},
	{
		id: '#1032',
		client: 'Sarah Johnson',
		address: '45 Pine Ave',
		datetime: 'Aug 15, 1:30pm',
		tech: 'Luis Brandon',
		tags: ['Urgent'],
		status: 'Scheduled'
	},
	{
		id: '#1033',
		client: 'Mark Davis',
		address: '77 Oak Lane',
		datetime: 'Aug 16, 9:00am',
		tech: 'Unassigned',
		tags: ['Recurring'],
		status: 'Pending'
	},
	{
		id: '#1034',
		client: 'John Smith',
		address: '123 Main St',
		datetime: '—',
		tech: 'Mike Turner',
		tags: ['First Visit'],
		status: 'Pending'
	},
	{
		id: '#1035',
		client: 'Sarah Johnson',
		address: '45 Pine Ave',
		datetime: '—',
		tech: 'Luis Brandon',
		tags: ['First Visit'],
		status: 'Scheduled'
	}
]

function TagPill({ label, onClick }: { label: string; onClick?: () => void }) {
	const styles: Record<string, string> = {
		Urgent: 'bg-red-100 text-red-700',
		Recurring: 'bg-orange-100 text-orange-700',
		'First Visit': 'bg-blue-100 text-blue-700'
	}
	return (
		<button
			type="button"
			onClick={onClick}
			className={`px-2 py-0.5 rounded text-xs font-medium ${styles[label] || 'bg-muted text-foreground'} cursor-pointer`}
		>
			{label}
		</button>
	)
}

function StatusPill({ label }: { label: string }) {
	const styles: Record<string, string> = {
		Scheduled: 'bg-blue-50 text-blue-700 border border-blue-200',
		Pending: 'bg-pink-50 text-pink-700 border border-pink-200'
	}
	return <span className={`px-2 py-0.5 rounded text-xs font-medium ${styles[label] || 'bg-muted text-foreground'}`}>{label}</span>
}

const Jobs = () => {
	const [tagFilter, setTagFilter] = useState<string | null>(null)
	const { emit } = useEvent()
	const displayedJobs = useMemo(() => (tagFilter ? JOBS.filter((j) => j.tags.includes(tagFilter)) : JOBS), [tagFilter])

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-start justify-between">
				<div>
					<h1 className="text-2xl md:text-3xl font-bold">Jobs Management</h1>
					<p className="text-sm text-muted-foreground mt-1">Manage and add new jobs here</p>
				</div>
				<Button className="gap-2" onClick={() => emit(OPEN_CREATE_JOB_MODAL)}>
					<Plus className="h-4 w-4" /> Add New Job
				</Button>
			</div>

			{/* Stats */}
			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
				<StatCard label="Total Jobs" value={50} />
				<StatCard label="Active Jobs" value={3} />
				<StatCard label="Pending Jobs" value={2} />
				<StatCard label="Completed Jobs" value={45} />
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
							<DropdownMenuItem onClick={() => setTagFilter('Urgent')}>Urgent</DropdownMenuItem>
							<DropdownMenuItem onClick={() => setTagFilter('Recurring')}>Recurring</DropdownMenuItem>
							<DropdownMenuItem onClick={() => setTagFilter('First Visit')}>First Visit</DropdownMenuItem>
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
								{displayedJobs.map((job) => (
									<TableRow key={job.id}>
										<TableCell className="font-medium">{job.id}</TableCell>
										<TableCell>
											<Button variant="link" className="p-0 h-auto">{job.client}</Button>
										</TableCell>
										<TableCell className="text-muted-foreground">{job.address}</TableCell>
										<TableCell className="text-muted-foreground">{job.datetime}</TableCell>
										<TableCell>
											<Button variant="link" className="p-0 h-auto">{job.tech}</Button>
										</TableCell>
										<TableCell className="space-x-2">
											{job.tags.map((t) => (
												<TagPill key={t} label={t} onClick={() => setTagFilter(t)} />
											))}
										</TableCell>
										<TableCell>
											<StatusPill label={job.status} />
										</TableCell>
										<TableCell className="text-right">
											<Button variant="ghost" size="icon">
												<MoreHorizontal className="h-4 w-4" />
											</Button>
										</TableCell>
									</TableRow>
								))}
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
