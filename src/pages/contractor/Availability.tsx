import AvailabilityModal from '@/components/contractor/availability/AvailabilityModal'
import { useToast } from '@/hooks/use-toast'
import api from '@/lib/axios'
import { ChevronLeft, ChevronRight, Edit, Loader2, Search, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

export default function ContractorAvailability() {
    const navigate = useNavigate()
    const location = useLocation()
    const { toast } = useToast()
    const [contractor, setContractor] = useState<{
        id: string
        firstName: string
        lastName: string
        email: string
        phone: string
        specializations?: string[]
        avatar_url?: string
    } | null>(null)
    const [loading, setLoading] = useState(true)
    const [currentMonth, setCurrentMonth] = useState(new Date())
    const [weeks, setWeeks] = useState<
        Array<{
            id: number
            weekNumber: number
            startDate: Date
            endDate: Date
            daysInMonth: Date[]
            daysInWeek: Date[]
            isCrossMonthWeek?: boolean
            spansPreviousMonth?: boolean
            spansNextMonth?: boolean
            status: string
            availability: any
            totalHours: number
            workingDays: number
            isFixed?: boolean
        }>
    >([])
    const [showAvailabilityForm, setShowAvailabilityForm] = useState(false)
    const [selectedWeek, setSelectedWeek] = useState<{
        id: number
        weekNumber: number
        startDate: Date
        endDate: Date
        daysInMonth: Date[]
        daysInWeek: Date[]
        isCrossMonthWeek?: boolean
        spansPreviousMonth?: boolean
        spansNextMonth?: boolean
        status: string
        availability: any
        totalHours: number
        workingDays: number
        isFixed?: boolean
    } | null>(null)
    const [availabilityData, setAvailabilityData] = useState<
        Record<
            string,
            {
                selected: boolean
                from: string
                to: string
            }
        >
    >({})
    const [isEditing, setIsEditing] = useState(false)
    const [loadingStates, setLoadingStates] = useState<{ [key: string]: boolean }>({})
    const [monthNavigationLoading, setMonthNavigationLoading] = useState(false)
    const [availabilityDataLoading, setAvailabilityDataLoading] = useState(false)
    const [isTemplateMode, setIsTemplateMode] = useState(false)
    const [currentWeekIndex, setCurrentWeekIndex] = useState(0)
    const [searchQuery, setSearchQuery] = useState('')

    // Filter weeks based on search query
    const filteredWeeks = useMemo(() => {
        if (!searchQuery.trim()) {
            return weeks
        }

        const query = searchQuery.toLowerCase()
        return weeks.filter((week) => {
            const weekRange = `${week.startDate.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric'
            })} - ${week.endDate.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            })}`

            const status = week.status || 'Not Set'

            return weekRange.toLowerCase().includes(query) || status.toLowerCase().includes(query)
        })
    }, [weeks, searchQuery])

    // Helper functions for loading states
    const setLoadingState = (key: string, isLoading: boolean) => {
        setLoadingStates((prev) => ({
            ...prev,
            [key]: isLoading
        }))
    }

    const isLoading = (key: string) => {
        return loadingStates[key] || false
    }

    useEffect(() => {
        const fetchContractorData = async () => {
            try {
                setLoading(true)
                const response = await api.get('/contractors/me')
                if (response.data.success) {
                    let contractorData = response.data.data

                    // Fetch user profile for avatar
                    try {
                        const userProfileResponse = await api.get('/profile')
                        if (userProfileResponse.data.success) {
                            const avatarUrl = userProfileResponse.data.data?.avatar_url
                            if (avatarUrl) {
                                contractorData = { ...contractorData, avatar_url: avatarUrl }
                            }
                        }
                    } catch (avatarError) {
                        console.log('No user profile avatar found:', avatarError)
                    }

                    setContractor(contractorData)
                }
            } catch (error) {
                console.error('Error:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchContractorData()
    }, [])

    // Handle updated availability data when returning from edit page
    useEffect(() => {
        const state = (location.state as any)?.updatedAvailability

        if (state) {
            setWeeks((prevWeeks) =>
                prevWeeks.map((week) =>
                    week.id === state.id
                        ? {
                              ...week,
                              status: state.status,
                              availability: state.availability,
                              totalHours: state.totalHours,
                              workingDays: state.workingDays,
                              isFixed: true
                          }
                        : week
                )
            )

            // Clear the state to prevent re-processing
            navigate(location.pathname, { replace: true })
        }
    }, [location.state, navigate, location.pathname])

    // Load existing availability data when month changes
    useEffect(() => {
        const loadAvailabilityData = async () => {
            if (!contractor) return

            try {
                setAvailabilityDataLoading(true)
                const month = currentMonth.getMonth() + 1 // JavaScript months are 0-based
                const year = currentMonth.getFullYear()

                // Calculate previous and next months for cross-month weeks
                const prevMonth = month === 1 ? 12 : month - 1
                const prevYear = month === 1 ? year - 1 : year
                const nextMonth = month === 12 ? 1 : month + 1
                const nextYear = month === 12 ? year + 1 : year

                // Fetch data from current, previous, and next months
                const [currentResponse, prevResponse, nextResponse] = await Promise.all([
                    api.get(`/availability?month=${month}&year=${year}`),
                    api.get(`/availability?month=${prevMonth}&year=${prevYear}`),
                    api.get(`/availability?month=${nextMonth}&year=${nextYear}`)
                ])

                // Combine all responses
                const allAvailabilityData = [
                    ...(currentResponse.data.success ? currentResponse.data.data : []),
                    ...(prevResponse.data.success ? prevResponse.data.data : []),
                    ...(nextResponse.data.success ? nextResponse.data.data : [])
                ]

                if (allAvailabilityData.length > 0) {
                    const availabilityData = allAvailabilityData

                    console.log('Loading availability data:', {
                        currentMonth: month,
                        currentYear: year,
                        prevMonth: prevMonth,
                        prevYear: prevYear,
                        nextMonth: nextMonth,
                        nextYear: nextYear,
                        totalAvailabilityCount: availabilityData.length,
                        availabilityData: availabilityData.map((av) => ({
                            id: av.id,
                            weekStart: av.weekStart,
                            weekEnd: av.weekEnd,
                            status: av.status,
                            workingDays: av.workingDays,
                            totalHours: av.totalHours
                        }))
                    })

                    // Update weeks with existing availability data
                    setWeeks((prevWeeks) =>
                        prevWeeks.map((week) => {
                            const existingAvailability = availabilityData.find((av: any) => {
                                const avWeekStart = new Date(av.weekStart)
                                const avWeekEnd = new Date(av.weekEnd)
                                const weekStart = new Date(week.startDate)
                                const weekEnd = new Date(week.endDate)

                                // Convert to UTC dates for comparison to avoid timezone issues
                                const avStartUTC = new Date(
                                    Date.UTC(
                                        avWeekStart.getUTCFullYear(),
                                        avWeekStart.getUTCMonth(),
                                        avWeekStart.getUTCDate()
                                    )
                                )
                                const avEndUTC = new Date(
                                    Date.UTC(
                                        avWeekEnd.getUTCFullYear(),
                                        avWeekEnd.getUTCMonth(),
                                        avWeekEnd.getUTCDate()
                                    )
                                )
                                const weekStartUTC = new Date(
                                    Date.UTC(
                                        weekStart.getUTCFullYear(),
                                        weekStart.getUTCMonth(),
                                        weekStart.getUTCDate()
                                    )
                                )
                                const weekEndUTC = new Date(
                                    Date.UTC(weekEnd.getUTCFullYear(), weekEnd.getUTCMonth(), weekEnd.getUTCDate())
                                )

                                // Check if the weeks match (same start and end dates)
                                const exactMatch =
                                    avStartUTC.getTime() === weekStartUTC.getTime() &&
                                    avEndUTC.getTime() === weekEndUTC.getTime()

                                // Fallback: Check if the weeks overlap (more flexible matching)
                                const overlapMatch = avStartUTC <= weekEndUTC && avEndUTC >= weekStartUTC

                                const matches = exactMatch || overlapMatch

                                console.log('Comparing weeks (UTC):', {
                                    avWeekStart: avWeekStart.toISOString(),
                                    avWeekEnd: avWeekEnd.toISOString(),
                                    weekStart: weekStart.toISOString(),
                                    weekEnd: weekEnd.toISOString(),
                                    avStartUTC: avStartUTC.toISOString(),
                                    avEndUTC: avEndUTC.toISOString(),
                                    weekStartUTC: weekStartUTC.toISOString(),
                                    weekEndUTC: weekEndUTC.toISOString(),
                                    exactMatch: exactMatch,
                                    overlapMatch: overlapMatch,
                                    matches: matches,
                                    availabilityId: av.id,
                                    status: av.status
                                })

                                return matches
                            })

                            if (existingAvailability) {
                                console.log('Updating week with availability data:', {
                                    weekId: week.id,
                                    weekStart: week.startDate.toISOString(),
                                    availabilityId: existingAvailability.id,
                                    status: existingAvailability.status
                                })

                                return {
                                    ...week,
                                    status:
                                        existingAvailability.status === 'pending'
                                            ? 'set'
                                            : existingAvailability.status || 'set',
                                    availability: existingAvailability.availability,
                                    totalHours: existingAvailability.totalHours,
                                    workingDays: existingAvailability.workingDays,
                                    isFixed: true,
                                    id: existingAvailability.id
                                }
                            }

                            return week
                        })
                    )
                } else {
                    console.log('No availability data found for any of the months')
                }
            } catch (error) {
                console.error('Error loading availability data:', error)
            } finally {
                setAvailabilityDataLoading(false)
            }
        }

        loadAvailabilityData()
    }, [currentMonth, contractor])

    useEffect(() => {
        const generateWeeks = () => {
            const year = currentMonth.getFullYear()
            const month = currentMonth.getMonth()

            const firstDay = new Date(year, month, 1)
            const lastDay = new Date(year, month + 1, 0)

            const weeksList = []
            let weekNumber = 1

            // Find the Monday of the first week that contains the first day of the month
            const firstDayOfWeek = new Date(firstDay)
            const dayOfWeek = firstDay.getDay()
            const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1
            firstDayOfWeek.setDate(firstDay.getDate() - daysToMonday)

            // Start from the Monday of the first week that contains the first day of the month
            let currentDate = new Date(firstDayOfWeek)

            // Continue until we've covered all weeks that have at least one day in the current month
            // We need to go beyond the last day to include complete weeks that extend into next month
            const extendedLastDay = new Date(lastDay.getTime() + 6 * 24 * 60 * 60 * 1000) // Add 6 days to ensure we get complete weeks

            while (currentDate <= extendedLastDay) {
                // Calculate the Sunday of the current week (complete week: Monday to Sunday)
                const weekStart = new Date(currentDate)
                const weekEnd = new Date(currentDate)
                weekEnd.setDate(currentDate.getDate() + 6)

                // Include all days of the week (full week, even if it spans months)
                const daysInWeek = []
                for (let d = new Date(weekStart); d <= weekEnd; d.setDate(d.getDate() + 1)) {
                    daysInWeek.push(new Date(d))
                }

                // Only include days that are actually in the current month for availability calculation
                const daysInMonth = daysInWeek.filter((d) => d.getMonth() === month)

                // Only create a week if it has at least one day in the current month
                if (daysInMonth.length > 0) {
                    // Determine if this is a cross-month week
                    const isCrossMonthWeek = weekStart.getMonth() !== weekEnd.getMonth()
                    const spansPreviousMonth = weekStart.getMonth() < month
                    const spansNextMonth = weekEnd.getMonth() > month

                    weeksList.push({
                        id: weekNumber,
                        weekNumber: weekNumber,
                        startDate: weekStart, // Full week start (Monday)
                        endDate: weekEnd, // Full week end (Sunday)
                        daysInMonth: daysInMonth, // Only days from current month for availability
                        daysInWeek: daysInWeek, // All days in the week for display
                        isCrossMonthWeek: isCrossMonthWeek,
                        spansPreviousMonth: spansPreviousMonth,
                        spansNextMonth: spansNextMonth,
                        status: 'Not Set',
                        availability: null,
                        totalHours: 0,
                        workingDays: 0
                    })
                    weekNumber++
                }

                // Move to the next week
                currentDate = new Date(currentDate.getTime() + 7 * 24 * 60 * 60 * 1000)
            }

            console.log('Generated weeks for month:', {
                month: month + 1,
                year: year,
                firstDay: firstDay.toISOString(),
                lastDay: lastDay.toISOString(),
                extendedLastDay: extendedLastDay.toISOString(),
                firstDayOfWeek: firstDayOfWeek.toISOString(),
                weeksCount: weeksList.length,
                weeks: weeksList.map((week) => ({
                    weekNumber: week.weekNumber,
                    startDate: week.startDate.toISOString(),
                    endDate: week.endDate.toISOString(),
                    daysInMonth: week.daysInMonth.length,
                    daysInWeek: week.daysInWeek.length,
                    isCrossMonthWeek: week.isCrossMonthWeek,
                    spansPreviousMonth: week.spansPreviousMonth,
                    spansNextMonth: week.spansNextMonth,
                    daysInMonthList: week.daysInMonth.map((d) => d.toISOString()),
                    fullWeekDays: week.daysInWeek.map((d) => d.toISOString())
                }))
            })

            setWeeks(weeksList)
        }

        generateWeeks()
    }, [currentMonth])

    const handleSetAvailability = async (week: {
        id: number
        weekNumber: number
        startDate: Date
        endDate: Date
        daysInMonth: Date[]
        daysInWeek: Date[]
        isCrossMonthWeek?: boolean
        spansPreviousMonth?: boolean
        spansNextMonth?: boolean
        status: string
        availability: any
        totalHours: number
        workingDays: number
        isFixed?: boolean
    }) => {
        // Prevent setting availability if already set
        if (week.status === 'set' || week.status === 'Set') {
            return
        }

        const loadingKey = `set-${week.id}`
        setLoadingState(loadingKey, true)
        try {
            // Front-end guard: backend rejects past weeks
            const today = new Date()
            const weekEnd = new Date(week.endDate)
            if (weekEnd < new Date(today.getFullYear(), today.getMonth(), today.getDate())) {
                toast({
                    title: 'Not Allowed',
                    description: 'You can only set availability for current or future weeks.',
                    variant: 'destructive'
                })
                return
            }
            const dayNames = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
            const key = contractor ? `contractorDefaultAvailability:${contractor.id}` : 'contractorDefaultAvailability'
            let defaultAvailability: any = {}
            try {
                const raw = localStorage.getItem(key)
                if (raw) defaultAvailability = JSON.parse(raw) || {}
            } catch (e) {
                console.warn('Failed to parse default availability from localStorage', e)
            }
            // Fallback to Mon–Fri 09:00–17:00 only if no saved template
            if (!defaultAvailability || Object.keys(defaultAvailability).length === 0) {
                dayNames.forEach((n, i) => {
                    defaultAvailability[n] = { selected: i <= 4, from: '09:00', to: '17:00' }
                })
            }

            // Ensure all 7 days exist
            dayNames.forEach((n) => {
                if (!defaultAvailability[n]) defaultAvailability[n] = { selected: false, from: '09:00', to: '17:00' }
            })

            // Compute totals from template
            let workingDays = 0
            let totalHours = 0
            dayNames.forEach((n) => {
                const v = defaultAvailability[n]
                if (v?.selected) {
                    workingDays++
                    const [fh, fm] = (v.from || '09:00').split(':').map((x: string) => parseInt(x, 10))
                    const [th, tm] = (v.to || '17:00').split(':').map((x: string) => parseInt(x, 10))
                    totalHours += Math.max(0, (th * 60 + tm - (fh * 60 + fm)) / 60)
                }
            })

            const response = await api.post('/availability', {
                weekStart: week.startDate.toISOString(),
                weekEnd: week.endDate.toISOString(),
                availability: defaultAvailability,
                totalHours: Math.round(totalHours),
                workingDays: Math.min(7, Math.max(0, workingDays))
            })

            if (response.data.success) {
                setWeeks((prevWeeks) =>
                    prevWeeks.map((w) =>
                        w.id === week.id
                            ? {
                                  ...w,
                                  status:
                                      response.data.data.status === 'pending'
                                          ? 'set'
                                          : response.data.data.status || 'set',
                                  availability: response.data.data.availability || defaultAvailability,
                                  totalHours: response.data.data.totalHours || totalHours,
                                  workingDays: response.data.data.workingDays || workingDays,
                                  isFixed: true, // Mark as fixed
                                  id: response.data.data.id // Store backend ID
                              }
                            : w
                    )
                )

                // Show different message based on whether it was created or already existed
                const message = response.data.message
                if (message && message.includes('already exists')) {
                    toast({
                        title: 'Availability Found',
                        description: `Existing availability loaded for ${response.data.data.workingDays || workingDays} working days (${response.data.data.totalHours || totalHours} hours)`
                    })
                } else {
                    toast({
                        title: 'Success',
                        description: `Availability set for ${response.data.data.workingDays || workingDays} working days (${response.data.data.totalHours || totalHours} hours)`
                    })
                }
            }
        } catch (error: any) {
            console.error('Error setting availability:', error)
            // Show error message in toast
            const errorMessage = error.response?.data?.message || 'Failed to set availability'
            toast({
                title: 'Error',
                description: errorMessage,
                variant: 'destructive'
            })
        } finally {
            setLoadingState(loadingKey, false)
        }
    }

    const handleEditAvailability = (week: {
        id: number
        weekNumber: number
        startDate: Date
        endDate: Date
        daysInMonth: Date[]
        daysInWeek: Date[]
        isCrossMonthWeek?: boolean
        spansPreviousMonth?: boolean
        spansNextMonth?: boolean
        status: string
        availability: any
        totalHours: number
        workingDays: number
        isFixed?: boolean
    }) => {
        // Check if the week is fixed (current week cannot be changed)
        const today = new Date()
        const weekStart = new Date(week.startDate)
        const weekEnd = new Date(week.endDate)

        // If it's the current week, don't allow editing
        if (today >= weekStart && today <= weekEnd) {
            toast({
                title: 'Not Allowed',
                description: 'Current week availability cannot be changed once set. It is fixed for the week.',
                variant: 'destructive'
            })
            return
        }

        // Navigate to dedicated edit page instead of opening modal
        if (week.id) {
            navigate(`/contractor/availability/edit/${week.id}`, { state: { week } })
            return
        }
        // Fallback: if no id yet, keep the old modal behavior
        setSelectedWeek(week)
        setAvailabilityData(week.availability || {})
        setShowAvailabilityForm(true)
        setIsEditing(true)
    }

    const handleDeleteAvailability = async (week: {
        id: number
        weekNumber: number
        startDate: Date
        endDate: Date
        daysInMonth: Date[]
        daysInWeek: Date[]
        isCrossMonthWeek?: boolean
        spansPreviousMonth?: boolean
        spansNextMonth?: boolean
        status: string
        availability: any
        totalHours: number
        workingDays: number
        isFixed?: boolean
    }) => {
        if (!week.id) return

        // Check if it's the current week (cannot delete current week)
        const today = new Date()
        const weekStart = new Date(week.startDate)
        const weekEnd = new Date(week.endDate)

        if (today >= weekStart && today <= weekEnd) {
            toast({
                title: 'Not Allowed',
                description: 'Cannot delete availability for current week.',
                variant: 'destructive'
            })
            return
        }

        if (window.confirm('Are you sure you want to delete this availability?')) {
            const loadingKey = `delete-${week.id}`
            setLoadingState(loadingKey, true)

            try {
                const response = await api.delete(`/availability/${week.id}`)

                if (response.data.success) {
                    // Update the week to remove availability
                    setWeeks((prevWeeks) =>
                        prevWeeks.map((w) =>
                            w.id === week.id
                                ? {
                                      ...w,
                                      status: 'Not Set',
                                      availability: null,
                                      totalHours: 0,
                                      workingDays: 0,
                                      isFixed: false,
                                      id: undefined
                                  }
                                : w
                        )
                    )

                    // Show success message
                    toast({
                        title: 'Success',
                        description: 'Availability deleted successfully'
                    })
                }
            } catch (error: any) {
                console.error('Error deleting availability:', error)
                // Show error message in toast
                const errorMessage = error.response?.data?.message || 'Failed to delete availability'
                toast({
                    title: 'Error',
                    description: errorMessage,
                    variant: 'destructive'
                })
            } finally {
                setLoadingState(loadingKey, false)
            }
        }
    }

    const handleDayToggle = (day: string) => {
        setAvailabilityData((prev) => ({
            ...prev,
            [day]: {
                ...prev[day],
                selected: !prev[day].selected
            }
        }))
    }

    const handleTimeChange = (day: string, field: 'from' | 'to', value: string) => {
        setAvailabilityData((prev) => ({
            ...prev,
            [day]: {
                ...prev[day],
                [field]: value
            }
        }))
    }

    const handleSubmitAvailability = async () => {
        const loadingKey = `submit-${selectedWeek?.id || 'new'}`
        setLoadingState(loadingKey, true)

        try {
            // Calculate total hours and working days
            let totalHours = 0
            let workingDays = 0

            Object.values(availabilityData).forEach((day: any) => {
                if (day.selected) {
                    workingDays++
                    const fromTime = new Date(`2000-01-01T${day.from}`)
                    const toTime = new Date(`2000-01-01T${day.to}`)
                    const hours = (toTime.getTime() - fromTime.getTime()) / (1000 * 60 * 60)
                    totalHours += hours
                }
            })

            if (isEditing && selectedWeek.id) {
                // Update existing availability
                const response = await api.put(`/availability/${selectedWeek.id}`, {
                    availability: availabilityData,
                    totalHours: Math.round(totalHours),
                    workingDays: workingDays
                })

                if (response.data.success) {
                    // Update the week with new availability data from API response
                    setWeeks((prevWeeks) =>
                        prevWeeks.map((week) =>
                            week.id === selectedWeek.id
                                ? {
                                      ...week,
                                      status: response.data.data.status || 'set',
                                      availability: response.data.data.availability || availabilityData,
                                      totalHours: response.data.data.totalHours || Math.round(totalHours),
                                      workingDays: response.data.data.workingDays || workingDays,
                                      isFixed: true
                                  }
                                : week
                        )
                    )

                    // Show success message
                    toast({
                        title: 'Success',
                        description: `Availability updated for ${response.data.data.workingDays || workingDays} working days (${response.data.data.totalHours || Math.round(totalHours)} hours)`
                    })
                }
            } else {
                // Create new availability (fallback)
                const response = await api.post('/availability', {
                    weekStart: selectedWeek.startDate.toISOString(),
                    weekEnd: selectedWeek.endDate.toISOString(),
                    availability: availabilityData,
                    totalHours: Math.round(totalHours),
                    workingDays: workingDays
                })

                if (response.data.success) {
                    // Update the week with new availability data from API response
                    setWeeks((prevWeeks) =>
                        prevWeeks.map((week) =>
                            week.id === selectedWeek.id
                                ? {
                                      ...week,
                                      status: response.data.data.status || 'set',
                                      availability: response.data.data.availability || availabilityData,
                                      totalHours: response.data.data.totalHours || Math.round(totalHours),
                                      workingDays: response.data.data.workingDays || workingDays,
                                      isFixed: true,
                                      id: response.data.data.id
                                  }
                                : week
                        )
                    )

                    // Show success message
                    toast({
                        title: 'Success',
                        description: `Availability set for ${response.data.data.workingDays || workingDays} working days (${response.data.data.totalHours || Math.round(totalHours)} hours)`
                    })
                }
            }
        } catch (error: any) {
            console.error('Error submitting availability:', error)
            // Show error message in toast
            const errorMessage = error.response?.data?.message || 'Failed to update availability'
            toast({
                title: 'Error',
                description: errorMessage,
                variant: 'destructive'
            })
        } finally {
            setLoadingState(loadingKey, false)
            setShowAvailabilityForm(false)
            setSelectedWeek(null)
            setAvailabilityData({})
            setIsEditing(false)
        }
    }

    const formatTime = (time24: string) => {
        const [hours, minutes] = time24.split(':')
        const hour = parseInt(hours)
        const ampm = hour >= 12 ? 'PM' : 'AM'
        const displayHour = hour % 12 || 12
        return `${displayHour}:${minutes} ${ampm}`
    }

    const generateTimeOptions = () => {
        const options = []
        for (let hour = 0; hour < 24; hour++) {
            for (let minute = 0; minute < 60; minute += 30) {
                const time24 = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
                const time12 = formatTime(time24)
                options.push({ value: time24, label: time12 })
            }
        }
        return options
    }

    // formatDate removed (unused)

    const handleMonthNavigation = async (direction: 'prev' | 'next') => {
        setMonthNavigationLoading(true)
        setAvailabilityDataLoading(true)

        try {
            if (direction === 'prev') {
                setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))
            } else {
                setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))
            }
            setCurrentWeekIndex(0) // Reset to first week when changing months
        } finally {
            // Add a small delay to show the loading state
            setTimeout(() => {
                setMonthNavigationLoading(false)
                setAvailabilityDataLoading(false)
            }, 800)
        }
    }

    // handleWeekNavigation removed (unused)

    if (loading) {
        return (
            <div className="mx-auto p-6 bg-gray-50 min-h-screen">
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
                            <div className="flex items-center pl-20 pr-4 justify-between w-full gap-6">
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

    if (!contractor) {
        return <div className="text-center py-12">No contractor data found</div>
    }

    return (
        <div className="mx-auto p-6 bg-gray-50 min-h-screen">
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Contractor Availability</h1>
                    </div>

                    {/* Update Default Availability Button */}
                    <div className="flex items-center space-x-3">
                        {(() => {
                            try {
                                const key = contractor
                                    ? `contractorDefaultAvailability:${contractor.id}`
                                    : 'contractorDefaultAvailability'
                                const raw = localStorage.getItem(key)
                                const hasDefault = !!raw && Object.keys(JSON.parse(raw) || {}).length > 0
                                return (
                                    <button
                                        onClick={() => {
                                            // Open modal to set/update default
                                            const today = new Date()
                                            const dow = today.getDay()
                                            const toMonday = dow === 0 ? 6 : dow - 1
                                            const weekStart = new Date(today)
                                            weekStart.setDate(today.getDate() - toMonday)
                                            const weekEnd = new Date(weekStart)
                                            weekEnd.setDate(weekStart.getDate() + 6)
                                            const daysInWeek: Date[] = []
                                            for (let d = new Date(weekStart); d <= weekEnd; d.setDate(d.getDate() + 1))
                                                daysInWeek.push(new Date(d))
                                            const daysInMonth = daysInWeek.filter(
                                                (d) => d.getMonth() === today.getMonth()
                                            )
                                            setSelectedWeek({
                                                id: 0,
                                                weekNumber: 0,
                                                startDate: weekStart,
                                                endDate: weekEnd,
                                                daysInMonth,
                                                daysInWeek,
                                                isCrossMonthWeek: weekStart.getMonth() !== weekEnd.getMonth(),
                                                spansPreviousMonth: weekStart.getMonth() < today.getMonth(),
                                                spansNextMonth: weekEnd.getMonth() > today.getMonth(),
                                                status: 'Template',
                                                availability: null,
                                                totalHours: 0,
                                                workingDays: 0,
                                                isFixed: false
                                            } as any)
                                            let template: any = {}
                                            try {
                                                if (raw) template = JSON.parse(raw) || {}
                                            } catch (e) {
                                                console.warn('Failed to parse template from localStorage', e)
                                            }
                                            if (!template || Object.keys(template).length === 0) {
                                                const dayNames = [
                                                    'monday',
                                                    'tuesday',
                                                    'wednesday',
                                                    'thursday',
                                                    'friday',
                                                    'saturday',
                                                    'sunday'
                                                ]
                                                dayNames.forEach((n, i) => {
                                                    template[n] = { selected: i <= 4, from: '09:00', to: '17:00' }
                                                })
                                            }
                                            setAvailabilityData(template)
                                            setIsTemplateMode(true)
                                            setIsEditing(true)
                                            setShowAvailabilityForm(true)
                                        }}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                    >
                                        {hasDefault ? 'Update Default Availability' : 'Set Default Availability'}
                                    </button>
                                )
                            } catch {
                                return (
                                    <button
                                        onClick={() => setShowAvailabilityForm(true)}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                    >
                                        Set Default Availability
                                    </button>
                                )
                            }
                        })()}
                    </div>
                </div>
            </div>

            {/* Contractor Info */}
            <div className="mb-6 p-5 bg-[#FFFFFF] rounded-lg h-[129px] shadow-sm">
                <span className="font-semibold text-[14px] text-[#000000]">Contractor</span>

                <div className="flex items-center gap-3 mt-3">
                    <div className="w-[36px] h-[36px] bg-gray-200 rounded-sm flex items-center justify-center overflow-hidden">
                        {contractor.avatar_url ? (
                            <img
                                src={contractor.avatar_url}
                                alt={`${contractor.firstName} ${contractor.lastName}`}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <span className="text-white font-medium text-sm bg-blue-500 w-full h-full rounded-sm flex items-center justify-center">
                                {contractor.firstName?.[0]}
                                {contractor.lastName?.[0]}
                            </span>
                        )}
                    </div>

                    <div>
                        <h3 className="font-bold text-[32px] text-[#000000]">
                            {contractor.firstName} {contractor.lastName}
                        </h3>
                    </div>
                </div>
            </div>

            {/* List Header with Search and Month Navigation */}
            <div className="bg-white rounded-lg shadow-sm">
                <div className="pt-6 px-6 pb-1">
                    {/* First row: List title and search */}
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-2">
                            <img src="/assets/images/More.svg" alt="JobTrek Logo" className="mr-2" />
                            <span className="text-[#000000] font-semibold 2xl:text-[24px]">List of Weeks</span>
                            {searchQuery && (
                                <span className="text-sm text-gray-500 ml-2">
                                    ({filteredWeeks.length} of {weeks.length} results)
                                </span>
                            )}
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => handleMonthNavigation('prev')}
                                    disabled={monthNavigationLoading}
                                    className="flex items-center gap-2 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {monthNavigationLoading ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <ChevronLeft className="w-4 h-4" />
                                    )}
                                    <span>{monthNavigationLoading ? 'Loading...' : 'Previous'}</span>
                                </button>

                                <div className="px-4 py-2 bg-blue-50 border border-blue-200 rounded-lg">
                                    <span className="text-blue-700 font-semibold">
                                        {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                                    </span>
                                </div>
                                <button
                                    onClick={() => handleMonthNavigation('next')}
                                    disabled={monthNavigationLoading}
                                    className="flex items-center gap-2 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <span>{monthNavigationLoading ? 'Loading...' : 'Next'}</span>
                                    {monthNavigationLoading ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <ChevronRight className="w-4 h-4" />
                                    )}
                                </button>
                            </div>
                        </div>
                        <div className="flex items-center space-x-3">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#9CA3AF] w-[18px] h-[18px]" />
                                <input
                                    type="text"
                                    placeholder="Search by week or date"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-9 pr-12 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-none focus:border-none outline-none w-[412px]"
                                />
                                <img
                                    src="/assets/images/search.png"
                                    alt=""
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 w-[62px] h-[22px]"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Second row: Month Navigation */}
                </div>

                {/* Weeks List */}
                <div className="overflow-x-auto">
                    <div className="space-y-[13px] px-6 mb-32">
                        {availabilityDataLoading ? (
                            <div className="flex items-center justify-center py-12">
                                <div className="flex items-center gap-3">
                                    <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                                    <span className="text-gray-600">Loading weeks data...</span>
                                </div>
                            </div>
                        ) : filteredWeeks.length > 0 ? (
                            filteredWeeks.map((week) => (
                                <div
                                    key={week.id}
                                    className="flex w-full p-6 bg-[#F6F7F9] h-[98px]  border-[1px] border-[#D1D5DB] rounded-[12px]"
                                >
                                    <div className="flex items-center space-x-[36px] justify-between w-full">
                                        {/* Week Date Range */}
                                        <div className="min-w-fit text-start w-[182px]">
                                            <p className="text-[14px] text-[#6B7280] tracking-wide font-medium mb-1">
                                                Week Range
                                            </p>
                                            <p className="text-[18px] text-[#000000] font-semibold">
                                                {week.startDate.toLocaleDateString('en-US', {
                                                    month: 'short',
                                                    day: 'numeric'
                                                })}{' '}
                                                -{' '}
                                                {week.endDate.toLocaleDateString('en-US', {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    year: 'numeric'
                                                })}
                                            </p>

                                            {week.isCrossMonthWeek && (
                                                <p className="text-xs font-semibold text-[#000000] mt-1">
                                                    {week.spansPreviousMonth && 'Starts in previous month • '}
                                                    {week.spansNextMonth && 'Ends in next month'}
                                                </p>
                                            )}
                                        </div>

                                        {/* Service Type */}
                                        <div className="min-w-fit text-start">
                                            <p className="text-[14px] text-[#6B7280] tracking-wide font-medium mb-1">
                                                Service Type
                                            </p>
                                            <p className="text-[18px] text-[#000000] font-semibold capitalize">
                                                {contractor.specializations?.join(', ') || 'General Services'}
                                            </p>
                                        </div>

                                        {/* Vertical Divider */}
                                        <div className="w-px h-12 bg-gray-300"></div>

                                        {/* Days and Hours (always show, default to 0 when not set) */}
                                        <div className="min-w-fit text-start">
                                            <p className="text-[14px] text-[#6B7280] tracking-wide font-medium mb-1">
                                                Working Days
                                            </p>
                                            <p className="text-[18px] text-[#000000] font-semibold">
                                                {week.workingDays ?? 0} days
                                            </p>
                                        </div>

                                        {/* Vertical Divider */}
                                        <div className="w-px h-12 bg-gray-300"></div>

                                        <div className="min-w-fit text-start">
                                            <p className="text-[14px] text-[#6B7280] tracking-wide font-medium mb-1">
                                                Total Hours
                                            </p>
                                            <p className="text-[18px] text-[#000000] font-semibold">
                                                {week.totalHours ?? 0} hours
                                            </p>
                                        </div>

                                        {/* Vertical Divider */}
                                        <div className="w-px h-12 bg-gray-300"></div>

                                        {/* Status */}
                                        <div className="text-start min-w-fit w-[56.03px]">
                                            <p className="text-[14px] text-[#6B7280] tracking-wide font-medium mb-1">
                                                Status
                                            </p>
                                            <span
                                                className={`text-xs px-2 py-1 rounded ${
                                                    week.status === 'Not Set'
                                                        ? 'text-gray-600 bg-gray-200'
                                                        : 'text-[#0051FE] bg-[#E0EAFE]'
                                                }`}
                                            >
                                                {week.status === 'Active' || week.status === 'submitted'
                                                    ? 'Active'
                                                    : week.status}
                                            </span>
                                        </div>

                                        {/* Vertical Divider */}
                                        <div className="w-px h-12 bg-gray-300"></div>

                                        {/* Action Buttons */}
                                        <div className="flex gap-2 h-[39px] w-[141px]">
                                            {week.status === 'Not Set' && (
                                                <button
                                                    onClick={() => handleSetAvailability(week)}
                                                    disabled={isLoading(`set-${week.id}`)}
                                                    className="px-4 py-2 bg-blue-600 text-white text-sm w-[141px] h-[39px] font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                                >
                                                    {isLoading(`set-${week.id}`) ? (
                                                        <>
                                                            <Loader2 className="w-4 h-4 animate-spin" />
                                                            Setting...
                                                        </>
                                                    ) : (
                                                        'Set Availability'
                                                    )}
                                                </button>
                                            )}

                                            {(week.status === 'set' || week.status === 'submitted') && (
                                                <div className="flex ml-11 gap-4">
                                                    <button
                                                        onClick={() => handleEditAvailability(week)}
                                                        className="px-3 py-2 bg-gray-600 text-white text-sm font-medium rounded-lg hover:bg-gray-700 transition-colors flex items-center gap-1"
                                                        title="Edit availability"
                                                    >
                                                        <Edit className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteAvailability(week)}
                                                        disabled={isLoading(`delete-${week.id}`)}
                                                        className="py-2 px-3 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                                                        title="Delete availability"
                                                    >
                                                        {isLoading(`delete-${week.id}`) ? (
                                                            <Loader2 className="w-4 h-4 animate-spin" />
                                                        ) : (
                                                            <Trash2 className="w-4 h-4" />
                                                        )}
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="p-12 text-center">
                                <div className="flex flex-col items-center justify-center space-y-3">
                                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                                        <Search className="w-8 h-8 text-gray-400" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-medium text-gray-900 mb-1">No Results Found</h3>
                                        <p className="text-sm text-gray-500">
                                            {searchQuery
                                                ? `No weeks found matching "${searchQuery}"`
                                                : 'No weeks available'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Availability Modal */}
            <AvailabilityModal
                isOpen={showAvailabilityForm}
                onClose={() => {
                    setShowAvailabilityForm(false)
                    setSelectedWeek(null)
                    setAvailabilityData({})
                    setIsEditing(false)
                    setIsTemplateMode(false)
                }}
                week={selectedWeek}
                availabilityData={availabilityData}
                onDayToggle={handleDayToggle}
                onTimeChange={handleTimeChange}
                onSubmit={
                    isTemplateMode
                        ? async () => {
                              // Save default to localStorage
                              try {
                                  const key = contractor
                                      ? `contractorDefaultAvailability:${contractor.id}`
                                      : 'contractorDefaultAvailability'
                                  // Ensure all days exist before saving
                                  const dayNames = [
                                      'monday',
                                      'tuesday',
                                      'wednesday',
                                      'thursday',
                                      'friday',
                                      'saturday',
                                      'sunday'
                                  ]
                                  const normalized: any = {}
                                  dayNames.forEach((n, i) => {
                                      const v = (availabilityData as any)[n] || {
                                          selected: i <= 4,
                                          from: '10:00',
                                          to: '20:00'
                                      }
                                      normalized[n] = {
                                          selected: !!v.selected,
                                          from: v.from || '10:00',
                                          to: v.to || '20:00'
                                      }
                                  })
                                  localStorage.setItem(key, JSON.stringify(normalized))
                                  toast({
                                      title: 'Default saved',
                                      description: 'Your default availability will be used for Set Availability.'
                                  })
                              } finally {
                                  setShowAvailabilityForm(false)
                                  setSelectedWeek(null)
                                  setAvailabilityData({})
                                  setIsEditing(false)
                                  setIsTemplateMode(false)
                              }
                          }
                        : handleSubmitAvailability
                }
                isEditing={isTemplateMode ? true : isEditing}
                timeOptions={generateTimeOptions().map((option) => option.value)}
                isLoading={isLoading(`submit-${selectedWeek?.id || 'new'}`)}
            />
        </div>
    )
}
