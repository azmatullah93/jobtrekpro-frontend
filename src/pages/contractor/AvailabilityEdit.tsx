import { useToast } from '@/hooks/use-toast'
import api from '@/lib/axios'
import { Loader2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'

type WeekModel = {
  id: number
  weekNumber: number
  startDate: Date
  endDate: Date
  daysInMonth: Date[]
  daysInWeek: Date[]
  status: string
  availability: Record<string, { selected: boolean; from: string; to: string }> | null
  totalHours: number
  workingDays: number
  isFixed?: boolean
}

export default function ContractorAvailabilityEdit() {
  const { toast } = useToast()
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const location = useLocation()
  const initialWeek = (location.state as any)?.week as WeekModel | undefined
  const isReadOnly = Boolean((location.state as any)?.readOnly)

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [week, setWeek] = useState<WeekModel | null>(null)
  const [availabilityData, setAvailabilityData] = useState<Record<string, { selected: boolean; from: string; to: string }>>({})

  // Compute totals from current availability selection (must be above any early returns)
  const stats = useMemo(() => {
    let totalHours = 0
    let workingDays = 0
    Object.values(availabilityData).forEach((day) => {
      if (day?.selected) {
        workingDays++
        const [fh, fm] = (day.from || '09:00').split(':').map((x) => parseInt(x, 10))
        const [th, tm] = (day.to || '17:00').split(':').map((x) => parseInt(x, 10))
        totalHours += Math.max(0, (th * 60 + tm - (fh * 60 + fm)) / 60)
      }
    })
    return { totalHours: Math.round(totalHours), workingDays }
  }, [availabilityData])

  const timeOptions = useMemo(() => {
    const opts: string[] = []
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const hh = hour.toString().padStart(2, '0')
        const mm = minute.toString().padStart(2, '0')
        opts.push(`${hh}:${mm}`)
      }
    }
    return opts
  }, [])

  useEffect(() => {
    const fetchAvailability = async () => {
      if (initialWeek) {
        setWeek(initialWeek)
        const dayNames = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
        const normalized: Record<string, { selected: boolean; from: string; to: string }> = {}
        dayNames.forEach((n, i) => {
          const v = (initialWeek.availability || {})[n] || { selected: i <= 4, from: '09:00', to: '17:00' }
          normalized[n] = { selected: !!v.selected, from: v.from || '09:00', to: v.to || '17:00' }
        })
        setAvailabilityData(normalized)
        setLoading(false)
        return
      }

      if (!id) {
        navigate('/contractor/availability')
        return
      }
      try {
        setLoading(true)
        const { data } = await api.get(`/availability/${id}`)
        if (!data?.success || !data?.data) throw new Error('Not found')
        const av = data.data

        const weekStart = new Date(av.weekStart)
        const weekEnd = new Date(av.weekEnd)
        const daysInWeek: Date[] = []
        for (let d = new Date(weekStart); d <= weekEnd; d.setDate(d.getDate() + 1)) daysInWeek.push(new Date(d))
        const daysInMonth = daysInWeek.filter((d) => d.getMonth() === weekStart.getMonth())

        setWeek({
          id: av.id,
          weekNumber: 0,
          startDate: weekStart,
          endDate: weekEnd,
          daysInMonth,
          daysInWeek,
          status: av.status || 'set',
          availability: av.availability || null,
          totalHours: av.totalHours ?? 0,
          workingDays: av.workingDays ?? 0,
          isFixed: true
        })

        const dayNames = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
        const normalized: Record<string, { selected: boolean; from: string; to: string }> = {}
        dayNames.forEach((n, i) => {
          const v = (av.availability || {})[n] || { selected: i <= 4, from: '09:00', to: '17:00' }
          normalized[n] = { selected: !!v.selected, from: v.from || '09:00', to: v.to || '17:00' }
        })
        setAvailabilityData(normalized)
      } catch (e) {
        toast({ title: 'Not found', description: 'Availability not found', variant: 'destructive' })
        navigate('/contractor/availability')
      } finally {
        setLoading(false)
      }
    }
    fetchAvailability()
  }, [id, navigate, toast])

  const handleDayToggle = (day: string) => {
    if (isReadOnly) return
    setAvailabilityData((prev) => ({
      ...prev,
      [day]: { ...prev[day], selected: !prev[day].selected }
    }))
  }

  const handleTimeChange = (day: string, field: 'from' | 'to', value: string) => {
    if (isReadOnly) return
    setAvailabilityData((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: value }
    }))
  }

  const handleSubmit = async () => {
    if (!week?.id) return
    setSubmitting(true)
    try {
      let totalHours = 0
      let workingDays = 0
      Object.values(availabilityData).forEach((day) => {
        if (day.selected) {
          workingDays++
          const [fh, fm] = (day.from || '09:00').split(':').map((x) => parseInt(x, 10))
          const [th, tm] = (day.to || '17:00').split(':').map((x) => parseInt(x, 10))
          totalHours += Math.max(0, (th * 60 + tm - (fh * 60 + fm)) / 60)
        }
      })

      const { data } = await api.put(`/availability/${week.id}`, {
        availability: availabilityData,
        totalHours: Math.round(totalHours),
        workingDays
      })

      if (data?.success) {
        toast({ title: 'Success', description: 'Availability updated successfully' })
        navigate('/contractor/availability')
      }
    } catch (error: any) {
      const msg = error?.response?.data?.message || 'Failed to update availability'
      toast({ title: 'Error', description: msg, variant: 'destructive' })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading || !week) {
    return (
      <div className="mx-auto p-6 min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-3 text-gray-700">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Loading availability...</span>
        </div>
      </div>
    )
  }

  

  const dayDisplay: Record<string, string> = {
    monday: 'Monday',
    tuesday: 'Tuesday',
    wednesday: 'Wednesday',
    thursday: 'Thursday',
    friday: 'Friday',
    saturday: 'Saturday',
    sunday: 'Sunday'
  }

  const formatDateRange = (start: Date, end: Date) => {
    const s = start.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })
    const e = end.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    return `${s} - ${e}`
  }

  return (
    <div className="mx-auto p-6 bg-gray-50 min-h-screen">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Contractor Availability</h1>
        <p className="text-gray-500">{isReadOnly ? 'View weekly availability' : 'Submit your weekly availability'}</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-4 bg-blue-500 rounded-sm"></div>
            <h2 className="text-lg font-medium text-gray-900">Week of</h2>
            
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-600">{formatDateRange(week.startDate, week.endDate)}</div>
            <div className="text-xs px-3 py-1 rounded-full bg-blue-50 text-blue-700 font-medium">
              {stats.workingDays} days
            </div>
            <div className="text-xs px-3 py-1 rounded-full bg-green-50 text-green-700 font-medium">
              {stats.totalHours} hours
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="text-left text-xs text-gray-500 uppercase tracking-wide">
                  <th className="py-3">Day Selector</th>
                  <th className="py-3">Day</th>
                  <th className="py-3">Availability Time From</th>
                  <th className="py-3">Availability Time To</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {Object.keys(dayDisplay).map((key) => {
                  const k = key as keyof typeof dayDisplay
                  const row = availabilityData[k] || { selected: false, from: '09:00', to: '17:00' }
                  return (
                    <tr key={k}>
                      <td className="py-3">
                        <input type="checkbox" checked={!!row.selected} onChange={() => handleDayToggle(k)} disabled={isReadOnly} />
                      </td>
                      <td className="py-3">{dayDisplay[k]}</td>
                      <td className="py-3">
                        <select
                          className={`border border-gray-300 rounded px-3 py-2 ${isReadOnly ? 'bg-gray-50 text-gray-600' : ''}`}
                          value={row.from}
                          onChange={(e) => handleTimeChange(k, 'from', e.target.value)}
                          disabled={isReadOnly}
                        >
                          {timeOptions.map((t) => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3">
                        <select
                          className={`border border-gray-300 rounded px-3 py-2 ${isReadOnly ? 'bg-gray-50 text-gray-600' : ''}`}
                          value={row.to}
                          onChange={(e) => handleTimeChange(k, 'to', e.target.value)}
                          disabled={isReadOnly}
                        >
                          {timeOptions.map((t) => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              onClick={() => navigate('/contractor/availability')}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
              disabled={submitting}
            >
              {isReadOnly ? 'Back' : 'Cancel'}
            </button>
            {!isReadOnly && (
              <button
                onClick={handleSubmit}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                disabled={submitting}
              >
                {submitting ? 'Saving...' : 'Submit'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}


