import { useToast } from '@/hooks/use-toast'
import api from '@/lib/axios'
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

interface AvailabilityData {
    id: string
    weekStart: string
    weekEnd: string
    availability: Record<string, { selected: boolean; from: string; to: string }>
    totalHours: number
    workingDays: number
    status: string
    createdAt: string
    updatedAt: string
}

interface ContractorData {
    id: string
    phone?: string // Add phone number field
    user: {
        email: string
        profile: {
            firstName: string
            lastName: string
            logoUrl?: string
            avatarUrl?: string
        }
    }
}

export default function ContractorAvailabilityDetail() {
    const { toast } = useToast()
    const { contractorId } = useParams<{ contractorId: string }>()
    const navigate = useNavigate()
    const [loading, setLoading] = useState(true)
    const [contractor, setContractor] = useState<ContractorData | null>(null)
    const [availabilityData, setAvailabilityData] = useState<AvailabilityData[]>([])
    const [currentWeekIndex, setCurrentWeekIndex] = useState(0)
    const [detailIndex, setDetailIndex] = useState<number | null>(null)
    const [currentMonth, setCurrentMonth] = useState(new Date())
    const [monthNavigationLoading, setMonthNavigationLoading] = useState(false)

    const loadContractorAvailability = useCallback(async () => {
        if (!contractorId) {
            navigate('/dashboard/contractor-availability')
            return
        }

        try {
            setLoading(true)
            const month = currentMonth.getMonth() + 1
            const year = currentMonth.getFullYear()

            // Get contractor details
            const contractorResponse = await api.get('/availability/admin/contractors')
            const contractors = contractorResponse.data.success ? contractorResponse.data.data : []
            const foundContractor = contractors.find((c: ContractorData) => c.id === contractorId)

            if (!foundContractor) {
                toast({
                    title: 'Not Found',
                    description: 'Contractor not found',
                    variant: 'destructive'
                })
                navigate('/dashboard/contractor-availability')
                return
            }

            setContractor(foundContractor)

            // Get availability data for the contractor - get more months for better navigation
            const [currentResponse, prevResponse, nextResponse, nextNextResponse] = await Promise.all([
                api.get(`/availability/admin/all?month=${month}&year=${year}&contractorId=${contractorId}`),
                api.get(
                    `/availability/admin/all?month=${month === 1 ? 12 : month - 1}&year=${month === 1 ? year - 1 : year}&contractorId=${contractorId}`
                ),
                api.get(
                    `/availability/admin/all?month=${month === 12 ? 1 : month + 1}&year=${month === 12 ? year + 1 : year}&contractorId=${contractorId}`
                ),
                api.get(
                    `/availability/admin/all?month=${month === 11 ? 1 : month === 12 ? 2 : month + 2}&year=${month === 11 || month === 12 ? year + 1 : year}&contractorId=${contractorId}`
                )
            ])

            // Combine all responses
            const allData = [
                ...(currentResponse.data.success ? currentResponse.data.data : []),
                ...(prevResponse.data.success ? prevResponse.data.data : []),
                ...(nextResponse.data.success ? nextResponse.data.data : []),
                ...(nextNextResponse.data.success ? nextNextResponse.data.data : [])
            ]

            // Filter to show weeks that have at least one day in the current month
            const filteredData = allData.filter((availability: AvailabilityData) => {
                const weekStart = new Date(availability.weekStart)
                const weekEnd = new Date(availability.weekEnd)
                const currentMonthStart = new Date(year, month - 1, 1)
                const currentMonthEnd = new Date(year, month, 0)

                return weekStart <= currentMonthEnd && weekEnd >= currentMonthStart
            })

            // Sort by week start date (chronological order)
            const sortedData = filteredData.sort(
                (a: AvailabilityData, b: AvailabilityData) =>
                    new Date(a.weekStart).getTime() - new Date(b.weekStart).getTime()
            )

            // Generate all weeks for the current month (including weeks with no data)
            const allWeeksForMonth = generateAllWeeksForMonth(year, month, sortedData)

            // Find current week or first week of current month
            const today = new Date()
            let newWeekIndex = 0

            // Only auto-select current week if we're viewing the current month
            const isCurrentMonth = today.getMonth() === month - 1 && today.getFullYear() === year

            if (isCurrentMonth) {
                // Find the week that contains today's date
                for (let i = 0; i < allWeeksForMonth.length; i++) {
                    const weekStart = new Date(allWeeksForMonth[i].weekStart)
                    const weekEnd = new Date(allWeeksForMonth[i].weekEnd)

                    if (today >= weekStart && today <= weekEnd) {
                        newWeekIndex = i
                        break
                    }
                }
            } else {
                // For other months, keep the current week index or set to 0
                newWeekIndex = currentWeekIndex < allWeeksForMonth.length ? currentWeekIndex : 0
            }

            setAvailabilityData(allWeeksForMonth)
            setCurrentWeekIndex(newWeekIndex)
        } catch (error) {
            console.error('Error loading contractor availability:', error)
            toast({
                title: 'Error',
                description: 'Failed to load contractor availability data',
                variant: 'destructive'
            })
        } finally {
            setLoading(false)
        }
    }, [contractorId, currentMonth, navigate, toast])

    useEffect(() => {
        loadContractorAvailability()
    }, [loadContractorAvailability])

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        })
    }

    const formatTime = (time24: string) => {
        const [hours, minutes] = time24.split(':')
        const hour = parseInt(hours)
        const ampm = hour >= 12 ? 'PM' : 'AM'
        const displayHour = hour % 12 || 12
        return `${displayHour}:${minutes} ${ampm}`
    }

    // Helper function to determine if status should be considered "Set"
    const getStatusDisplay = (status: string, workingDays: number) => {
        // If there are working days or status indicates it's set (approved, submitted, etc.)
        if (
            workingDays > 0 ||
            (status && status.toLowerCase() !== 'not set' && !status.toLowerCase().includes('placeholder'))
        ) {
            return 'Set'
        }
        return 'Not Set'
    }

    // Generate all weeks for a month (including placeholder weeks with no data)
    const generateAllWeeksForMonth = (year: number, month: number, existingData: AvailabilityData[]) => {
        const firstDayOfMonth = new Date(year, month - 1, 1)
        const lastDayOfMonth = new Date(year, month, 0)

        // Find the Monday of the first week that contains the first day of the month
        const firstMonday = new Date(firstDayOfMonth)
        const dayOfWeek = firstDayOfMonth.getDay()
        const daysToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek // Sunday = 0, Monday = 1
        firstMonday.setDate(firstDayOfMonth.getDate() + daysToMonday)

        const weeks = []
        let currentWeekStart = new Date(firstMonday)

        // Generate weeks until we've covered the entire month
        while (currentWeekStart <= lastDayOfMonth) {
            const currentWeekEnd = new Date(currentWeekStart)
            currentWeekEnd.setDate(currentWeekStart.getDate() + 6)

            // Check if we have data for this week
            const existingWeek = existingData.find((week) => {
                const weekStart = new Date(week.weekStart)
                return weekStart.getTime() === currentWeekStart.getTime()
            })

            if (existingWeek) {
                weeks.push(existingWeek)
            } else {
                // Create placeholder week with no availability
                const placeholderWeek: AvailabilityData = {
                    id: `placeholder-${currentWeekStart.getTime()}`,
                    weekStart: currentWeekStart.toISOString(),
                    weekEnd: currentWeekEnd.toISOString(),
                    availability: {
                        monday: { selected: false, from: '09:00', to: '17:00' },
                        tuesday: { selected: false, from: '09:00', to: '17:00' },
                        wednesday: { selected: false, from: '09:00', to: '17:00' },
                        thursday: { selected: false, from: '09:00', to: '17:00' },
                        friday: { selected: false, from: '09:00', to: '17:00' },
                        saturday: { selected: false, from: '09:00', to: '17:00' },
                        sunday: { selected: false, from: '09:00', to: '17:00' }
                    },
                    totalHours: 0,
                    workingDays: 0,
                    status: 'Not Set',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                }
                weeks.push(placeholderWeek)
            }

            // Move to next week
            currentWeekStart.setDate(currentWeekStart.getDate() + 7)
        }

        return weeks
    }

    const handleWeekNavigation = async (direction: 'prev' | 'next') => {
        if (direction === 'prev') {
            if (currentWeekIndex > 0) {
                setCurrentWeekIndex(currentWeekIndex - 1)
            } else {
                // Go to previous month and set to last week
                const prevMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
                setCurrentMonth(prevMonth)
                setCurrentWeekIndex(0) // Will be updated after data loads
            }
        } else if (direction === 'next') {
            if (currentWeekIndex < availabilityData.length - 1) {
                setCurrentWeekIndex(currentWeekIndex + 1)
            } else {
                // Go to next month and set to first week
                const nextMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
                setCurrentMonth(nextMonth)
                setCurrentWeekIndex(0) // Will be updated after data loads
            }
        }
    }

    const getCurrentWeek = () => {
        return availabilityData[currentWeekIndex] || null
    }

    const handleMonthNavigation = async (direction: 'prev' | 'next') => {
        setMonthNavigationLoading(true)

        try {
            if (direction === 'prev') {
                setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))
            } else {
                setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))
            }
            // Reset week index when changing months - will be updated after data loads
            setCurrentWeekIndex(0)
        } finally {
            setTimeout(() => {
                setMonthNavigationLoading(false)
            }, 500)
        }
    }

    if (loading) {
        return (
            <div className="mx-auto p-6 bg-gray-50 min-h-screen">
                <div className="flex items-center justify-center h-64">
                    <div className="flex items-center gap-3">
                        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                        <span className="text-lg text-gray-600">Loading contractor availability...</span>
                    </div>
                </div>
            </div>
        )
    }

    if (!contractor) {
        return (
            <div className="mx-auto p-6 bg-gray-50 min-h-screen">
                <div className="text-center py-12">
                    <h2 className="text-2xl font-semibold text-gray-800 mb-4">Contractor Not Found</h2>
                    <p className="text-gray-600 mb-6">The requested contractor could not be found.</p>
                    <button
                        onClick={() => navigate('/dashboard/contractor-availability')}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Back to Contractors List
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="mx-auto p-3 min-h-screen">
            <div className="mb-8">
                <div className="flex items-center gap-4 mb-4">
                    <div>
                        <h1 className="lg:text-[30px] text-[20px] font-bold text-[#000000]">
                            Contractor Availability Details
                        </h1>
                        <p className="text-[#6B7280] text-[14px] font-regular">
                            View all availability records for this contractor
                        </p>
                    </div>
                </div>

                {/* Week Navigation */}
                {/* Week navigation removed */}
            </div>

            {/* Contractor Info */}
            <div className="mb-6 p-5 bg-[#FFFFFF] rounded-lg lg:h-[129px] shadow-sm">
                <span className="font-semibold text-[14px] text-[#000000]">Contractor</span>
                <div className="flex items-center gap-3 mt-3">
                    <div className="lg:w-[36px] lg:h-[36px] w-[26px] h-[26px] bg-gray-200 rounded-sm flex items-center justify-center overflow-hidden">
                        {contractor.user?.profile?.avatarUrl ? (
                            <img
                                src={contractor.user.profile.avatarUrl}
                                alt={`${contractor.user.profile.firstName} ${contractor.user.profile.lastName}`}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <span className="text-white font-medium lg:text-sm text-xs bg-blue-500 w-full h-full rounded-sm flex items-center justify-center">
                                {contractor.user?.profile?.firstName?.[0]}
                                {contractor.user?.profile?.lastName?.[0]}
                            </span>
                        )}
                    </div>

                    <div>
                        <h3 className="font-bold lg:text-[32px] text-[20px] text-[#000000]">
                            {contractor.user?.profile?.firstName} {contractor.user?.profile?.lastName}
                        </h3>
                    </div>
                </div>
            </div>

            {/* Weeks in Selected Month */}
            <div className="mb-6 bg-white rounded-lg shadow-sm">
                <div className="p-3 border-b border-gray-200">
                    <div className="lg:flex lg:items-center lg:space-x-4">
                        {/* Week Info Section */}
                        <div className="bg-white rounded-lg">
                            <div className="flex items-center space-x-3">
                                <div className="flex items-center border-[1px] border-[#D1D5DB] rounded-[6px] p-0.5 lg:mb-5">
                                    <img
                                        src="/assets/images/business-info.svg"
                                        alt="icon for week"
                                        className="w-[18px] h-[18px]"
                                    />
                                </div>
                                <div>
                                    <div className="text-[20px] lg:text-[24px] font-semibold text-[#000000]">
                                        Week of
                                    </div>
                                    <div className="text-[12px] lg:text-[14px] font-regular text-[#6B7280]">
                                        {availabilityData.length > 0 && getCurrentWeek()
                                            ? `${formatDate(getCurrentWeek()!.weekStart)} - ${formatDate(getCurrentWeek()!.weekEnd)}`
                                            : 'No week selected'}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Navigation Controls - Stacked on mobile, inline on larger screens */}
                        <div className="flex items-center justify-between mt-3 lg:mt-0">
                            <button
                                onClick={() => handleMonthNavigation('prev')}
                                disabled={monthNavigationLoading}
                                className="lg:hidden flex items-center space-x-1 px-3 py-1.5 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {monthNavigationLoading ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                    <ChevronLeft className="w-3.5 h-3.5" />
                                )}
                                <span>Previous</span>
                            </button>

                            <button
                                onClick={() => handleMonthNavigation('prev')}
                                disabled={monthNavigationLoading}
                                className="hidden lg:flex items-center space-x-2 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {monthNavigationLoading ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <ChevronLeft className="w-4 h-4" />
                                )}
                                <span>Previous</span>
                            </button>

                            {/* Month Display */}
                            <div className="px-3 lg:px-4 py-1.5 lg:py-2 bg-blue-50 border border-blue-200 rounded-lg mx-1 lg:mx-2">
                                <span className="text-sm lg:text-base text-blue-700 font-semibold whitespace-nowrap">
                                    {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                                </span>
                            </div>

                            <button
                                onClick={() => handleMonthNavigation('next')}
                                disabled={monthNavigationLoading}
                                className="lg:hidden flex items-center space-x-1 px-3 py-1.5 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <span>Next</span>
                                {monthNavigationLoading ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                    <ChevronRight className="w-3.5 h-3.5" />
                                )}
                            </button>

                            <button
                                onClick={() => handleMonthNavigation('next')}
                                disabled={monthNavigationLoading}
                                className="hidden lg:flex items-center space-x-2 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <span>Next</span>
                                {monthNavigationLoading ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <ChevronRight className="w-4 h-4" />
                                )}
                            </button>
                        </div>
                    </div>

                    {availabilityData.length === 0 ? (
                        <div className="p-12 text-center text-gray-600">No weeks for this month.</div>
                    ) : (
                        <div className="p-2 overflow-x-auto">
                            <table className="min-w-full">
                                <thead>
                                    <tr className="text-left text-[10px] sm:text-xs text-gray-500 uppercase tracking-wide">
                                        <th className="py-2 sm:py-3 px-2 sm:px-3">Week Range</th>
                                        <th className="py-2 sm:py-3 px-1 sm:px-3 text-center">Days</th>
                                        <th className="py-2 sm:py-3 px-1 sm:px-3 text-center">Hours</th>
                                        <th className="py-2 sm:py-3 px-1 sm:px-3 text-center">Status</th>
                                        <th className="py-2 sm:py-3 px-2 sm:px-3 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {availabilityData.map((w, idx) => {
                                        const isPlaceholder = (w.id || '').toString().startsWith('placeholder-')
                                        const statusDisplay = getStatusDisplay(w.status, w.workingDays)

                                        return (
                                            <tr key={w.id} className={idx === currentWeekIndex ? 'bg-blue-50/50' : ''}>
                                                <td className="py-2 sm:py-3 px-2 sm:px-3 whitespace-nowrap text-xs sm:text-sm">
                                                    <div className="font-medium">
                                                        {new Date(w.weekStart).toLocaleDateString('en-US', {
                                                            month: 'short',
                                                            day: 'numeric'
                                                        })}{' '}
                                                        -
                                                        {new Date(w.weekEnd).toLocaleDateString('en-US', {
                                                            month: 'short',
                                                            day: 'numeric'
                                                        })}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {new Date(w.weekStart).getFullYear() !==
                                                            new Date().getFullYear() &&
                                                            new Date(w.weekStart).getFullYear()}
                                                    </div>
                                                </td>
                                                <td className="py-2 sm:py-3 px-1 sm:px-3 text-center text-sm">
                                                    {w.workingDays ?? 0}
                                                </td>
                                                <td className="py-2 sm:py-3 px-1 sm:px-3 text-center text-sm">
                                                    {w.totalHours ?? 0}
                                                </td>
                                                <td className="py-2 sm:py-3 px-1 sm:px-3">
                                                    <div className="flex justify-center">
                                                        <span
                                                            className={`text-[10px] sm:text-xs px-2 py-0.5 sm:py-1 rounded ${statusDisplay === 'Set' ? 'text-green-700 bg-green-100' : 'text-gray-600 bg-gray-100'}`}
                                                        >
                                                            {statusDisplay}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="py-2 sm:py-3 px-2 sm:px-3">
                                                    <div className="flex justify-end">
                                                        <button
                                                            onClick={() => {
                                                                const id = (w.id || '').toString()
                                                                if (!id.startsWith('placeholder-'))
                                                                    navigate(
                                                                        `/dashboard/contractor-availability-week/${id}`
                                                                    )
                                                            }}
                                                            className="px-2 sm:px-3 py-1 text-xs sm:text-sm bg-blue-600 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700 whitespace-nowrap"
                                                            disabled={isPlaceholder}
                                                        >
                                                            View
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Pagination */}
            </div>
        </div>
    )
}
