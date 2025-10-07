import { useToast } from '@/hooks/use-toast'
import api from '@/lib/axios'
import { ChevronDown, Loader2 } from 'lucide-react'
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

    const dayDisplay: Record<string, string> = useMemo(
        () => ({
            monday: 'Monday',
            tuesday: 'Tuesday',
            wednesday: 'Wednesday',
            thursday: 'Thursday',
            friday: 'Friday',
            saturday: 'Saturday',
            sunday: 'Sunday'
        }),
        []
    )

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
    const formatRange = `${start.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} - ${end.getDate()}, ${end.getFullYear()}`

    return (
        <div className="mx-auto p-3 min-h-screen">
            {/* Contractor Info */}

            <div className="mb-6">
                <h1 className="lg:text-[30px] text-[24px] font-bold mb-2 text-[#000000]">Contractor Availability</h1>
                <p className="text-[#6B7280] font-regular text-[14px]">View weekly availability</p>
            </div>
            <div className="mb-6 p-4 bg-white rounded-lg shadow-sm">
                <span className="text-[14px] font-semibold text-[#000000]">Contractor</span>

                <div className="flex items-center gap-3 mt-5">
                    <div className="lg:w-[36px] lg:h-[36px] w-[32px] h-[32px] bg-gray-200 rounded-sm flex items-center justify-center overflow-hidden">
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
                            <span className="text-white font-medium text-sm bg-blue-500 w-full h-full rounded-sm flex items-center justify-center">
                                {data.contractor?.user?.profile?.firstName?.[0]}
                                {data.contractor?.user?.profile?.lastName?.[0]}
                            </span>
                        )}
                    </div>

                    <div>
                        <h3 className="font-bold lg:text-[32px] text-[24px] text-[#000000]">
                            {data.contractor?.user?.profile?.firstName} {data.contractor?.user?.profile?.lastName}
                        </h3>
                    </div>
                </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm">
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                    <div>
                        <div className="flex text-lg items-center space-x-2">
                            <div className="border-[1px] border-[#D1D5DB] rounded-[4px] p-0.5">
                                <img
                                    src="/assets/images/business-info.svg"
                                    alt="JobTrek Logo"
                                    className=" h-[18px] w-[18px]"
                                />
                            </div>
                            <h2 className=" font-semibold lg:text-[24px] text-[22px] text-[#000000]">Week of</h2>
                        </div>
                        <div className="flex items-center gap-4 mt-[9px] ml-8">
                            <div className="text-[#6B7280] text-[14px] font-regular">{formatRange}</div>
                        </div>
                    </div>
                </div>

                <div className="p-6">
                    <div className="overflow-x-auto">
                        <table className="min-w-full">
                            <thead>
                                <tr className="text-left text-[10px] font-bold text-[#6B7280] bg-[#F6F7F9] uppercase tracking-wide rounded-[8px] h-[48px]">
                                    <th className="py-3 first:rounded-l-[8px] p-5">Day Selector</th>
                                    <th className="py-3 p-5">Day</th>
                                    <th className="py-3 p-5">Availability Time (From)</th>
                                    <th className="py-3 p-5 last:rounded-r-[8px]">Availability Time (To)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#DCDDDF]">
                                {Object.keys(dayDisplay).map((key) => {
                                    const k = key as keyof typeof dayDisplay
                                    const row = data.availability[k]
                                    return (
                                        <tr key={k}>
                                            <td className="p-5">
                                                <div
                                                    className={`lg:w-[21px] lg:h-[21px] w-[18px] h-[18px] border-2 rounded-[4px] flex items-center justify-center ${
                                                        row?.selected
                                                            ? 'bg-[#0051FE] border-[#0051FE]'
                                                            : 'bg-[#E0EAFE] border-gray-300'
                                                    }`}
                                                >
                                                    {row?.selected && (
                                                        <svg
                                                            className="w-5 h-5 text-white"
                                                            fill="currentColor"
                                                            viewBox="0 0 20 20"
                                                        >
                                                            <path
                                                                fillRule="evenodd"
                                                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                                                clipRule="evenodd"
                                                            />
                                                        </svg>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="p-5 text-[12px] font-medium text-[#000000]">
                                                {dayDisplay[k]}
                                            </td>
                                            <td className="p-5">
                                                <div className="relative inline-block">
                                                    <div className="border border-[#6B7280] rounded-md px-[13px] py-[6px] h-[31px] w-[112px] flex items-center justify-center text-[#6B7280] font-bold text-[12px]">
                                                        {row?.from && (
                                                            <>
                                                                <span>{row.from} AM</span>
                                                                <ChevronDown className="w-4 h-4 ml-1 text-[#6B7280]" />
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-5">
                                                <div className="relative inline-block">
                                                    <div className="border border-[#6B7280] rounded-md px-[13px] py-[6px] h-[31px] w-[112px] flex items-center justify-center text-[#6B7280] font-bold text-[12px]">
                                                        {row?.to && (
                                                            <>
                                                                <span>{row.to} PM</span>
                                                                <ChevronDown className="w-4 h-4 ml-1 text-[#6B7280]" />
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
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
