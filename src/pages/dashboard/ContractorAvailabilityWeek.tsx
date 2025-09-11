import { useToast } from '@/hooks/use-toast'
import api from '@/lib/axios'
import { Loader2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

type Availability = Record<string, { selected: boolean; from: string; to: string }>

type AvailabilityData = {
  id: string
  weekStart: string
  weekEnd: string
  availability: Availability
  totalHours: number
  workingDays: number
  status: string
  contractor?: {
    phone?: string
    user?: {
      email?: string
      profile?: {
        firstName?: string
        lastName?: string
        logoUrl?: string
        avatarUrl?: string
      }
    }
  }
}

export default function ContractorAvailabilityWeek() {
  const { toast } = useToast()
  const navigate = useNavigate()
  const { availabilityId } = useParams<{ availabilityId: string }>()

  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<AvailabilityData | null>(null)

  useEffect(() => {
    const load = async () => {
      if (!availabilityId) {
        navigate('/dashboard/contractor-availability')
        return
      }
      try {
        setLoading(true)
        const res = await api.get(`/availability/admin/${availabilityId}`)
        if (!res.data?.success) throw new Error('Not found')
        
        // Debug: Check what data we're receiving
        console.log('Contractor info:', {
          name: `${res.data.data?.contractor?.user?.profile?.firstName} ${res.data.data?.contractor?.user?.profile?.lastName}`,
          email: res.data.data?.contractor?.user?.email,
          avatarUrl: res.data.data?.contractor?.user?.profile?.avatarUrl
        })
        
        setData(res.data.data as AvailabilityData)
      } catch (e) {
        toast({ title: 'Not found', description: 'Availability not found', variant: 'destructive' })
        navigate('/dashboard/contractor-availability')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [availabilityId, navigate, toast])

  const dayDisplay: Record<string, string> = useMemo(() => ({
    monday: 'Monday',
    tuesday: 'Tuesday',
    wednesday: 'Wednesday',
    thursday: 'Thursday',
    friday: 'Friday',
    saturday: 'Saturday',
    sunday: 'Sunday'
  }), [])

  const stats = useMemo(() => {
    if (!data) return { workingDays: 0 }
    return { workingDays: data.workingDays ?? 0 }
  }, [data])

  const statusText = useMemo(() => {
    if (!data) return 'Not Set'
    const hasSelected = Object.values(data.availability || {}).some((d) => d?.selected)
    if (data.status === 'set' || data.status === 'submitted' || hasSelected) return 'Set'
    return 'Not Set'
  }, [data])

  if (loading || !data) {
    return (
      <div className="mx-auto p-6 min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-3 text-gray-700">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Loading week...</span>
        </div>
      </div>
    )
  }

  const start = new Date(data.weekStart)
  const end = new Date(data.weekEnd)
  const formatRange = `${start.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`

  return (
    <div className="mx-auto p-3 min-h-screen">
      {/* Contractor Info */}
    

      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Contractor Availability</h1>
        <p className="text-gray-500">View weekly availability</p>
      </div>
      <div className="mb-6 p-4 bg-white rounded-lg shadow-sm">
        <span>Contractor</span>

        <div className="flex items-center gap-3 mt-5">
          <div className="w-12 h-12 bg-gray-200 p-0.5 rounded-full flex items-center justify-center overflow-hidden">
            {data.contractor?.user?.profile?.avatarUrl ? (
              <img
                src={data.contractor.user.profile.avatarUrl}
                alt={`${data.contractor.user.profile.firstName} ${data.contractor.user.profile.lastName}`}
                className="w-full h-full object-cover"
              />
            ) : data.contractor?.user?.profile?.logoUrl ? (
              <img
                src={data.contractor.user.profile.logoUrl}
                alt={`${data.contractor.user.profile.firstName} ${data.contractor.user.profile.lastName}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-white font-medium text-sm bg-blue-500 w-full h-full rounded-full flex items-center justify-center">
                {data.contractor?.user?.profile?.firstName?.[0]}{data.contractor?.user?.profile?.lastName?.[0]}
              </span>
            )}
          </div>
          
          <div>
            <h3 className="font-bold text-lg text-gray-900">
              {data.contractor?.user?.profile?.firstName} {data.contractor?.user?.profile?.lastName}
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              {data.contractor?.user?.email || 'No email available'}
            </p>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow-sm">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex text-lg items-center space-x-2">
             <img src="/assets/images/More.svg" alt="JobTrek Logo" className='mr-2' />
            <h2 className=" font-medium text-gray-900">Week of</h2>
             <div className="flex items-center gap-4">
            <div className="text-gray-600">{formatRange}</div>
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
                  const row = data.availability[k]
                  return (
                    <tr key={k}>
                      <td className="py-3">
                        <input type="checkbox" checked={!!row?.selected} readOnly disabled />
                      </td>
                      <td className="py-3">{dayDisplay[k]}</td>
                      <td className="py-3">
                        <input type="text" className="border border-gray-300 rounded px-3 py-2 bg-gray-50 text-gray-600" value={row?.from || ''} readOnly disabled />
                      </td>
                      <td className="py-3">
                        <input type="text" className="border border-gray-300 rounded px-3 py-2 bg-gray-50 text-gray-600" value={row?.to || ''} readOnly disabled />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

         
        </div>
      </div>
    </div>
  )
}


