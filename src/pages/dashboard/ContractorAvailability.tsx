import { useToast } from '@/hooks/use-toast'
import api from '@/lib/axios'
import { ChevronLeft, ChevronRight, Loader2, Search } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function ContractorAvailability() {
  const { toast } = useToast()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [contractorsData, setContractorsData] = useState<
    Array<{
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
      availabilityCount: number
      totalHours: number
      lastAvailabilityDate?: string
      specializations: string[]
      status: string
    }>
  >([])
  const [filteredContractorsData, setFilteredContractorsData] = useState<
    Array<{
      id: string
      phone?: string
      user: {
        email: string
        profile: {
          firstName: string
          lastName: string
          logoUrl?: string
          avatarUrl?: string
        }
      }
      availabilityCount: number
      totalHours: number
      lastAvailabilityDate?: string
      specializations: string[]
      status: string
    }>
  >([])
  const [monthNavigationLoading, setMonthNavigationLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5

  // Helper function to generate weeks for a month
  const generateWeeksForMonth = (month: number, year: number) => {
    const firstDay = new Date(year, month - 1, 1)
    const lastDay = new Date(year, month, 0)

    const weeksList = []
    let weekNumber = 1

    // Find the Monday of the first week that contains the first day of the month
    const firstDayOfWeek = new Date(firstDay)
    const dayOfWeek = firstDay.getDay()
    const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1
    firstDayOfWeek.setDate(firstDay.getDate() - daysToMonday)

    // Start from the Monday of the first week
    let currentDate = new Date(firstDayOfWeek)

    // Continue until we've covered all weeks that have at least one day in the current month
    const extendedLastDay = new Date(lastDay.getTime() + 6 * 24 * 60 * 60 * 1000)

    while (currentDate <= extendedLastDay) {
      const weekStart = new Date(currentDate)
      const weekEnd = new Date(currentDate)
      weekEnd.setDate(currentDate.getDate() + 6)

      // Include all days of the week
      const daysInWeek = []
      for (let d = new Date(weekStart); d <= weekEnd; d.setDate(d.getDate() + 1)) {
        daysInWeek.push(new Date(d))
      }

      // Only include days that are actually in the current month
      const daysInMonth = daysInWeek.filter((d) => d.getMonth() === month - 1)

      // Only create a week if it has at least one day in the current month
      if (daysInMonth.length > 0) {
        weeksList.push({
          weekNumber: weekNumber,
          startDate: weekStart,
          endDate: weekEnd,
          daysInMonth: daysInMonth,
          daysInWeek: daysInWeek
        })
        weekNumber++
      }

      // Move to the next week
      currentDate = new Date(currentDate.getTime() + 7 * 24 * 60 * 60 * 1000)
    }

    return weeksList
  }

  const loadAllAvailabilityData = useCallback(async () => {
    try {
      setLoading(true)
      const month = currentMonth.getMonth() + 1 // JavaScript months are 0-based
      const year = currentMonth.getFullYear()

      // First, get all approved contractors
      const contractorsResponse = await api.get('/availability/admin/contractors')
      const allContractors = contractorsResponse.data.success ? contractorsResponse.data.data : []

      console.log(
        'Fetched contractors:',
        allContractors.map((c: any) => ({
          id: c.id,
          name: `${c.user?.profile?.firstName} ${c.user?.profile?.lastName}`,
          email: c.user?.email,
          status: c.status
        }))
      )

      // Additional safety filter to ensure only approved contractors are shown
      const approvedContractors = allContractors.filter((contractor: any) => contractor.status === 'approved')
      console.log('Approved contractors only:', approvedContractors.length)

      // Also fetch data from previous and next months to get full weeks that span across months
      const prevMonth = month === 1 ? 12 : month - 1
      const prevYear = month === 1 ? year - 1 : year
      const nextMonth = month === 12 ? 1 : month + 1
      const nextYear = month === 12 ? year + 1 : year

      // Fetch availability data for current month and adjacent months (all statuses)
      const [currentResponse, prevResponse, nextResponse] = await Promise.all([
        api.get(`/availability/admin/all?month=${month}&year=${year}`),
        api.get(`/availability/admin/all?month=${prevMonth}&year=${prevYear}`),
        api.get(`/availability/admin/all?month=${nextMonth}&year=${nextYear}`)
      ])

      // Combine all availability responses
      const allAvailabilityData = [
        ...(currentResponse.data.success ? currentResponse.data.data : []),
        ...(prevResponse.data.success ? prevResponse.data.data : []),
        ...(nextResponse.data.success ? nextResponse.data.data : [])
      ]

      // Filter availability data to only show weeks that have at least one day in the current month
      const filteredAvailabilityData = allAvailabilityData.filter((availability: any) => {
        const weekStart = new Date(availability.weekStart)
        const weekEnd = new Date(availability.weekEnd)
        const currentMonthStart = new Date(year, month - 1, 1)
        const currentMonthEnd = new Date(year, month, 0)

        // Check if the week overlaps with the current month
        return weekStart <= currentMonthEnd && weekEnd >= currentMonthStart
      })

      // Create a map of contractor availability for easy lookup
      const contractorAvailabilityMap = new Map()
      filteredAvailabilityData.forEach((availability: any) => {
        const contractorId = availability.contractorId
        if (!contractorAvailabilityMap.has(contractorId)) {
          contractorAvailabilityMap.set(contractorId, [])
        }
        contractorAvailabilityMap.get(contractorId).push(availability)
      })

      // Generate weeks for the current month
      const weeks = generateWeeksForMonth(month, year)

      // Create final data structure showing contractors with their availability summary
      const finalData = []

      approvedContractors.forEach((contractor: any) => {
        const contractorId = contractor.id
        const contractorAvailability = contractorAvailabilityMap.get(contractorId) || []

        // Only show contractors who have actual availability records
        if (contractorAvailability.length > 0) {
          // Calculate summary statistics for this contractor
          const totalHours = contractorAvailability.reduce(
            (sum: number, availability: any) => sum + (availability.totalHours || 0),
            0
          )
          const lastAvailability = contractorAvailability.sort(
            (a: any, b: any) => new Date(b.weekStart).getTime() - new Date(a.weekStart).getTime()
          )[0]

          finalData.push({
            id: contractor.id,
            phone: contractor.phone, // Include phone number
            user: contractor.user,
            availabilityCount: contractorAvailability.length,
            totalHours: totalHours,
            lastAvailabilityDate: lastAvailability?.weekStart,
            specializations: contractor.specializations || [],
            status: 'Has Availability'
          })
        }
      })

      setContractorsData(finalData)
      setFilteredContractorsData(finalData)
    } catch (error) {
      console.error('Error loading availability data:', error)
      toast({
        title: 'Error',
        description: 'Failed to load availability data',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }, [currentMonth, toast])

  useEffect(() => {
    loadAllAvailabilityData()
  }, [currentMonth, loadAllAvailabilityData])

  // Search functionality
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredContractorsData(contractorsData)
    } else {
      const filtered = contractorsData.filter((contractor) => {
        const fullName =
          `${contractor.user?.profile?.firstName || ''} ${contractor.user?.profile?.lastName || ''}`.toLowerCase()
        const email = contractor.user?.email?.toLowerCase() || ''
        const specializations = contractor.specializations?.join(' ').toLowerCase() || ''

        return (
          fullName.includes(searchQuery.toLowerCase()) ||
          email.includes(searchQuery.toLowerCase()) ||
          specializations.includes(searchQuery.toLowerCase())
        )
      })

      setFilteredContractorsData(filtered)
    }
    setCurrentPage(1) // Reset to first page when search changes
  }, [searchQuery, contractorsData])

  // Pagination logic
  const totalPages = Math.ceil(filteredContractorsData.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentContractors = filteredContractorsData.slice(startIndex, endIndex)

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const handleViewDetails = (contractor: {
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
    availabilityCount: number
    totalHours: number
    lastAvailabilityDate?: string
    specializations: string[]
    status: string
  }) => {
    // Navigate to the contractor's availability details page
    navigate(`/dashboard/contractor-availability-detail/${contractor.id}`)
  }

  const handleMonthNavigation = async (direction: 'prev' | 'next') => {
    setMonthNavigationLoading(true)

    try {
      if (direction === 'prev') {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))
      } else {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))
      }
    } finally {
      // Add a small delay to show the loading state
      setTimeout(() => {
        setMonthNavigationLoading(false)
      }, 500)
    }
  }

  const handleSearch = (query: string) => {
    setSearchQuery(query)
  }

  const clearSearch = () => {
    setSearchQuery('')
  }

  const goPrev = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1)
    }
  }

  const goNext = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto p-3 min-h-screen">
        {/* Header Skeleton */}
        <div className="mb-8">
          <div className="flex items-center gap-6">
            <div>
              <div className="h-8 w-64 bg-gray-200 rounded animate-pulse mb-2"></div>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-10 w-24 bg-gray-200 rounded-lg animate-pulse"></div>
              <div className="h-10 w-32 bg-gray-200 rounded-lg animate-pulse"></div>
              <div className="h-10 w-20 bg-gray-200 rounded-lg animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* List Skeleton */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <div className="h-6 w-48 bg-gray-200 rounded animate-pulse"></div>
          </div>

          {/* Week rows skeleton */}
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex w-full p-6 border-b border-gray-100">
              <div className="flex items-center gap-2 min-w-fit">
                <div className="w-12 h-12 bg-gray-200 rounded-full animate-pulse"></div>
                <div className="h-4 w-32 bg-gray-200 rounded animate-pulse"></div>
              </div>
              <div className="flex items-center pl-20 justify-between w-full">
                <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-4 w-28 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-6 w-24 bg-gray-200 rounded animate-pulse"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (contractorsData.length === 0 && !loading) {
    return (
      <div className="mx-auto p-6 bg-gray-50 min-h-screen">
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">No Availability Data</h2>
          <p className="text-gray-600">
            No contractor availability records found for{' '}
            {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </p>
          <p className="text-sm text-[#6B7280] mt-2">
            Only contractors who have set their availability will appear here.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto p-3 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-[30px] font-bold text-[#000000] mb-1">Contractor Availability</h1>
        <h2 className="text-[14px] font-regular text-[#6B7280]">Submit your weekly availability</h2>
      </div>

      {/* List Header with Search */}
      <div className="bg-white rounded-lg shadow-sm">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center">
            <img src="/assets/images/More.svg" alt="JobTrek Logo" className="mr-2 h-[22.85px] w-[22.85px]" />
            <span className="text-[24px] text-[#000000] font-semibold">List of Contractors</span>

            <div className="flex items-center space-x-2 ml-6">
              <button
                onClick={() => handleMonthNavigation('prev')}
                disabled={monthNavigationLoading}
                className="flex items-center space-x-2 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {monthNavigationLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ChevronLeft className="w-4 h-4" />
                )}
                <span>Previous</span>
              </button>
              <div className="px-4 py-2 bg-blue-50 border border-blue-200 rounded-lg">
                <span className="text-blue-700 font-semibold">
                  {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </span>
              </div>
              <button
                onClick={() => handleMonthNavigation('next')}
                disabled={monthNavigationLoading}
                className="flex items-center space-x-2 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
          <div className="flex flex-col items-end space-y-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#9CA3AF] w-[18px] h-[18px]" />
              <input
                type="text"
                placeholder="Search by name or service type"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-9 pr-12 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-none focus:border-none outline-none w-[412px]"
              />
              <img
                src="/assets/images/search.png"
                alt=""
                className="absolute right-3 top-1/2 transform -translate-y-1/2 w-[62px] h-[22px]"
              />
              {searchQuery && (
                <button
                  onClick={clearSearch}
                  className="absolute right-8 top-1/2 transform -translate-y-1/2 text-[#6B7280] hover:text-gray-800"
                >
                  ×
                </button>
              )}
            </div>
            {searchQuery && (
              <span className="text-sm text-[#6B7280]">
                ({filteredContractorsData.length} of {contractorsData.length} results)
              </span>
            )}
          </div>
        </div>

        {/* Contractors List */}
        <div className="space-y-[13px] p-4 min-h-[578px]">
          {currentContractors.length > 0 ? (
            currentContractors.map((contractor) => (
              <div
                key={contractor.id}
                className="h-[98px] bg-[#F6F7F9] hover:bg-gray-50 border-[1px] border-[#D1D5DB] transition-colors rounded-[12px] flex items-center px-6"
              >
                {/* Name and Avatar */}
                <div className="flex items-center gap-3 flex-[2] pr-4">
                  {/* Avatar */}
                  <div className="w-[33px] h-[33px] bg-gray-200 p-0.5 rounded-full flex items-center justify-center overflow-hidden">
                    {contractor.user?.profile?.avatarUrl ? (
                      <img
                        src={contractor.user.profile.avatarUrl}
                        alt={`${contractor.user.profile.firstName} ${contractor.user.profile.lastName}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-white font-medium text-sm bg-blue-500 w-full h-full rounded-full flex items-center justify-center">
                        {contractor.user?.profile?.firstName?.[0]}
                        {contractor.user?.profile?.lastName?.[0]}
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-[20px] text-[#000000]">
                      {contractor.user?.profile?.firstName} {contractor.user?.profile?.lastName}
                    </h3>
                  </div>
                </div>

                {/* Email */}
                <div className="flex-[2] px-4">
                  <span className="font-medium text-[#6B7280] tracking-wide text-[14px]">Email</span>
                  <p className="text-[18px] font-semibold text-[#000000]">{contractor.user?.email || 'N/A'}</p>
                </div>

                {/* Vertical Divider */}
                <div className="w-px h-12 bg-[#D1D5DB]"></div>

                {/* Phone Number */}
                <div className="flex-[2] px-4 text-center">
                  <span className="font-medium text-[#6B7280] tracking-wide text-[14px]">Phone Number</span>
                  <p className="text-[18px] font-semibold text-[#000000]">{contractor.phone || 'N/A'}</p>
                </div>

                {/* Vertical Divider */}
                <div className="w-px h-12 bg-[#D1D5DB]"></div>

                {/* Service Type */}
                <div className="flex-1 px-4 text-center">
                  <div className="flex flex-col gap-1">
                    <span className="font-medium text-[#6B7280] tracking-wide text-[14px]">Service Type</span>
                    {contractor.specializations && contractor.specializations.length > 0 ? (
                      contractor.specializations.map((spec, index) => (
                        <span key={index} className="text-[18px] font-semibold text-[#000000]">
                          {spec}
                        </span>
                      ))
                    ) : (
                      <span className="text-[18px] font-semibold text-[#000000]">N/A</span>
                    )}
                  </div>
                </div>

                {/* Vertical Divider */}
                <div className="w-px h-12 bg-[#D1D5DB]"></div>

                {/* Status */}
                <div className="flex-1 px-4 text-center">
                  <div className="flex flex-col items-center">
                    <span className="font-medium text-[#6B7280] tracking-wide text-xs">Status</span>
                    <span className="text-xs font-medium w-fit px-2 py-1 rounded text-[#0051FE] bg-[#E0EAFE]">
                      Active
                    </span>
                  </div>
                </div>

                {/* Vertical Divider */}
                <div className="w-px h-12 bg-[#D1D5DB] mr-2"></div>

                {/* Action Button */}
                <div className="flex-1 flex justify-end pl-6">
                  <button
                    onClick={() => handleViewDetails(contractor)}
                    className="px-4 py-2 bg-[#0051FE] text-white w-[141px] h-[39px] text-[14px] font-bold rounded-sm hover:bg-blue-600 transition-colors"
                  >
                    See Availability
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="py-12 px-6 text-center">
              <div className="flex flex-col items-center justify-center space-y-3">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                  <Search className="w-8 h-8 text-gray-400" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Pagination */}
        {filteredContractorsData.length > 5 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
            <div className="flex items-center text-sm text-[#6B7280]">
              {/* <span>
                Showing {startIndex + 1} to {Math.min(endIndex, filteredContractorsData.length)} of{' '}
                {filteredContractorsData.length} results
              </span> */}
            </div>
            <div className="flex items-center gap-1">
              {/* First page button shows number instead of icon */}
              <button
                className="h-[28px] min-w-[32px] px-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
              >
                1
              </button>
              <button
                className="h-[28px] w-[28px] rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                onClick={goPrev}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              {/* Current page number only */}
              <button
                className="h-[28px] min-w-[32px] px-2 rounded-lg bg-blue-600 text-white text-sm font-medium"
                disabled
              >
                {currentPage}
              </button>
              <button
                className="h-[28px] w-[28px] rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                onClick={goNext}
                disabled={currentPage >= totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              {/* Last page button shows number instead of icon */}
              <button
                className="h-[28px] min-w-[32px] px-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                onClick={() => setCurrentPage(totalPages)}
                disabled={currentPage >= totalPages}
              >
                {totalPages}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
