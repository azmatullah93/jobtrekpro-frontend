import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/contexts/AuthContext'
import api from '@/lib/axios'
import { Briefcase, DollarSign, MapPin, Star, TrendingUp } from 'lucide-react'
import React, { useEffect, useState } from 'react'

interface ContractorStats {
    totalJobs: number
    completedJobs: number
    pendingJobs: number
    totalEarnings: number
    thisMonthEarnings: number
    averageRating: number
    totalReviews: number
    activeJobs: number
}

interface RecentJob {
    id: string
    title: string
    client: string
    status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
    scheduledDate: string
    location: string
    estimatedHours: number
    hourlyRate: number
}

interface ContractorProfile {
    firstName: string
    last_name: string
    email: string
    phone: string
    status: string
    specializations: string[]
    service_areas: string[]
    hourlyRate: number
    yearsExperience: number
    skillLevel: string
}

const ContractorHome: React.FC = () => {
    const { user } = useAuth()
    const [stats, setStats] = useState<ContractorStats>({
        totalJobs: 0,
        completedJobs: 0,
        pendingJobs: 0,
        totalEarnings: 0,
        thisMonthEarnings: 0,
        averageRating: 0,
        totalReviews: 0,
        activeJobs: 0
    })
    const [recentJobs, setRecentJobs] = useState<RecentJob[]>([])
    const [profile, setProfile] = useState<ContractorProfile | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true)

                // Fetch contractor profile
                const profileResponse = await api.get('/contractors/me')
                if (profileResponse.data.success) {
                    setProfile(profileResponse.data.data)
                }
                setStats({
                    totalJobs: 24,
                    completedJobs: 18,
                    pendingJobs: 3,
                    totalEarnings: 12500,
                    thisMonthEarnings: 3200,
                    averageRating: 4.8,
                    totalReviews: 15,
                    activeJobs: 3
                })
                setRecentJobs([
                    {
                        id: '1',
                        title: 'Kitchen Renovation',
                        client: 'John Smith',
                        status: 'in_progress',
                        scheduledDate: '2024-01-15',
                        location: 'Downtown',
                        estimatedHours: 8,
                        hourlyRate: 75
                    },
                    {
                        id: '2',
                        title: 'Bathroom Repair',
                        client: 'Sarah Johnson',
                        status: 'pending',
                        scheduledDate: '2024-01-18',
                        location: 'Midtown',
                        estimatedHours: 4,
                        hourlyRate: 80
                    },
                    {
                        id: '3',
                        title: 'Floor Installation',
                        client: 'Mike Davis',
                        status: 'completed',
                        scheduledDate: '2024-01-10',
                        location: 'Uptown',
                        estimatedHours: 12,
                        hourlyRate: 70
                    }
                ])
            } catch (error) {
                console.error('Error fetching dashboard data:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchDashboardData()
    }, [])
    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Welcome Section */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="lg:text-3xl text-[24px] font-bold text-[#000000] leading-[1.2]">
                        Welcome back, {profile?.firstName || 'Contractor'}!
                    </h1>
                    <p className="text-[#6B7280] text-[14px] font-regular mt-[8px]">
                        Here's what's happening with your work today.
                    </p>
                </div>
                {/* <div className="flex items-center gap-2">
                    <Badge variant={profile?.status === 'active' ? 'default' : 'secondary' } className="bg-[#039003] capitalize text-white">
                        {profile?.status || 'pending'}
                    </Badge>
                </div> */}
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-[10px] lg:gap-[13px] md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-semibold text-[#000000]">Total Jobs</CardTitle>
                        <Briefcase className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-[32px] font-bold">{stats.totalJobs}</div>
                        <p className="text-[12px] text-[#6B7280] font-regular">{stats.completedJobs} completed</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-semibold text-[#000000]">Total Earnings</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-[32px] font-bold">${stats.totalEarnings.toLocaleString()}</div>
                        <p className="text-[12px] text-[#6B7280] font-regular">
                            +${stats.thisMonthEarnings.toLocaleString()} this month
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-semibold text-[#000000]">Average Rating</CardTitle>
                        <Star className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-[32px] font-bold">{stats.averageRating}</div>
                        <p className="text-[12px] text-[#6B7280] font-regular">Based on {stats.totalReviews} reviews</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-semibold text-[#000000]">Active Jobs</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-[32px] font-bold">{stats.activeJobs}</div>
                        <p className="text-[12px] text-[#6B7280] font-regular">{stats.pendingJobs} pending</p>
                    </CardContent>
                </Card>
            </div>

            {/* Profile Overview */}
            <div className="grid gap-[10px] lg:gap-[13px] ">
                <Card>
                    <CardHeader>
                        <CardTitle>Profile Overview</CardTitle>
                        <CardDescription>Your contractor information</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm font-medium text-[#6B7280]">Hourly Rate</p>
                                <p className="text-lg font-semibold">${profile?.hourlyRate || 0}/hr</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-[#6B7280]">Experience</p>
                                <p className="text-lg font-semibold">{profile?.yearsExperience || 0} years</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-[#6B7280]">Skill Level</p>
                                <p className="text-lg font-semibold capitalize">{profile?.skillLevel || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-[#6B7280] mb-1">Status</p>
                                <Badge
                                    variant={profile?.status === 'active' ? 'default' : 'secondary'}
                                    className="bg-[#039003] capitalize text-white"
                                >
                                    {profile?.status || 'pending'}
                                </Badge>
                            </div>
                        </div>
                        {profile?.specializations && profile.specializations.length > 0 && (
                            <div>
                                <p className="text-sm font-medium text-[#6B7280] mb-1">Specializations</p>
                                <div className="flex flex-wrap gap-2">
                                    {profile.specializations.map((spec, index) => (
                                        <Badge
                                            key={index}
                                            variant="outline"
                                            className="bg-[#FA7E16] capitalize text-white"
                                        >
                                            {spec}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Service Areas</CardTitle>
                        <CardDescription>Areas you serve</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {profile?.service_areas && profile.service_areas.length > 0 ? (
                            <div className="space-y-2">
                                {profile.service_areas.map((area, index) => (
                                    <div key={index} className="flex items-center gap-2">
                                        <MapPin className="h-4 w-4 text-gray-400" />
                                        <span className="text-sm">{area}</span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500">No service areas specified</p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

export default ContractorHome
