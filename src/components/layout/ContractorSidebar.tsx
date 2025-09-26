import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar
} from '@/components/ui/sidebar'
import { useAuth } from '@/contexts/AuthContext'
import api from '@/lib/axios'
import React, { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'

interface ContractorProfile {
    avatar_url?: string
    first_name?: string
    last_name?: string
    email?: string
    business_name?: string
}

// Type for our custom and lucide icons
type IconType =
    | React.ForwardRefExoticComponent<any>
    | ((props: { className?: string; style?: React.CSSProperties }) => JSX.Element)

// Type for the menu items
interface MenuItem {
    title: string
    url: string
    icon: IconType
}

// Helper function to turn image imports into icon components
const makeImgIcon = (src: string, alt: string) => {
    const IconComponent = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
        <img src={src} alt={alt} className={className} style={style} />
    )
    return IconComponent
}

// Create a component for each custom icon
const IconShape = makeImgIcon('/assets/images/ic_dashboard.png', 'Dashboard Icon')
const IconCalendar = makeImgIcon('/assets/images/Vector.png', 'Calendar Icon')
const IconJobs = makeImgIcon('/assets/images/jobs.png', 'Jobs Icon')
const IconTaskManagement = makeImgIcon('/assets/images/task-management.png', 'Task Management Icon')
const IconPayout = makeImgIcon('/assets/images/payout.png', 'Payout Icon')
const IconInbox = makeImgIcon('/assets/images/inbox.png', 'Inbox Icon')
const IconReports = makeImgIcon('/assets/images/reports.png', 'Reports Icon')
const IconSettings = makeImgIcon('/assets/images/settings.png', 'Settings Icon')
const IconProfile = makeImgIcon('/assets/images/Add-User.png', 'Profile Icon')
const IconAvailability = makeImgIcon('/assets/images/contractor-availability.png', 'Availability Icon')
const IconJobRequest = makeImgIcon('/assets/images/create-job.png', 'Job Request Icon')

const mainMenuItems: MenuItem[] = [
    { title: 'Dashboard', url: '/contractor/dashboard', icon: IconShape },
    { title: 'Availability', url: '/contractor/availability', icon: IconAvailability },
    { title: 'Job Request', url: '/contractor/job-request', icon: IconJobRequest },
    { title: 'Inbox', url: '/contractor/inbox', icon: IconInbox }
]

const settingsItems: MenuItem[] = [{ title: 'Settings', url: '/contractor/settings', icon: IconSettings }]

export function ContractorSidebar() {
    const { user } = useAuth()
    const [collapsed, setCollapsed] = useState(false)
    const [profile, setProfile] = useState<ContractorProfile | null>(null)
    const [loading, setLoading] = useState(true)
    const { state } = useSidebar()
    const location = useLocation()
    const currentPath = location.pathname

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                // Fetch contractor profile
                const contractorResponse = await api.get('/contractors/me')
                if (contractorResponse.data.success) {
                    setProfile(contractorResponse.data.data)
                }

                // Fetch user profile for avatar
                try {
                    const userProfileResponse = await api.get('/profile')
                    if (userProfileResponse.data.success) {
                        const avatarUrl = userProfileResponse.data.data?.avatar_url
                        console.log('ContractorSidebar - Avatar URL from profile:', avatarUrl)
                        if (avatarUrl) {
                            setProfile((prev) => (prev ? { ...prev, avatar_url: avatarUrl } : null))
                        }
                    }
                } catch (avatarError) {
                    console.log('ContractorSidebar - No user profile avatar found:', avatarError)
                }
            } catch (error) {
                console.error('Error fetching contractor profile:', error)
            } finally {
                setLoading(false)
            }
        }

        if (user) {
            fetchProfile()
        }
    }, [user])

    const isActive = (path: string) => currentPath === path
    const getNavCls = (isActive: boolean) => {
        const baseClasses =
            'w-full h-[52px] pl-6 pr-2 flex items-center justify-start gap-[12px] text-[16px] font-regular transition-all duration-200 rounded-l-none rounded-r-none'
        const activeClasses = 'bg-gradient-to-r from-primary/20 to-primary/10  font-semibold border-primary shadow-sm'

        return isActive ? `${baseClasses} ${activeClasses}` : `${baseClasses}`
    }

    const renderMenuGroup = (title: string, items: MenuItem[]) => (
        <SidebarGroup className="w-full -p-2">
            <SidebarGroupLabel className="text-[#202020] font-regular text-[14px] opacity-70 mb-[13px] pl-[25px] flex items-center">
                {title}
            </SidebarGroupLabel>
            <SidebarGroupContent>
                <SidebarMenu className="w-[254px]">
                    {items.map((item) => (
                        <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton asChild>
                                <NavLink
                                    to={item.url}
                                    className={getNavCls(isActive(item.url))}
                                    style={{
                                        color: isActive(item.url) ? 'hsl(var(--primary))' : 'inherit'
                                    }}
                                >
                                    <item.icon
                                        className={`h-[24px] w-[24px] flex-shrink-0 ${
                                            isActive(item.url)
                                                ? '[filter:invert(66%)_sepia(39%)_saturate(4331%)_hue-rotate(359deg)_brightness(98%)_contrast(98%)]'
                                                : ''
                                        }`}
                                    />
                                    {!collapsed && <span className="truncate">{item.title}</span>}
                                </NavLink>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>
    )

    return (
        <Sidebar
            className={`${
                collapsed ? 'w-14' : 'w-[254px]'
            } bg-gradient-to-b from-muted/50 to-background [&::-webkit-scrollbar]:hidden`}
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            collapsible="icon"
        >
            <SidebarContent
                className="bg-gradient-to-b from-background via-muted/20 to-background overflow-x-hidden overflow-y-auto [&::-webkit-scrollbar]:hidden w-full"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                <div className="px-5 py-4 border-border/50 w-full">
                    <div className="flex items-center gap-3">
                        {/* Brand logo */}
                        <img
                            src="/assets/images/Group.svg"
                            alt="JobTrek Logo"
                            className={`${collapsed ? 'h-6 w-6' : 'h-8 w-8'} transition-all duration-200`}
                        />
                        {/* Wordmark when expanded */}
                        {!collapsed && <img src="/assets/images/Group1.svg" alt="JobTrek" className="h-5" />}
                    </div>
                    {!collapsed && user && (
                        <div className="mt-8 flex flex-col items-center justify-center w-[209px] min-h-[159px] rounded-[12px] border border-[#D1D5DB] bg-[#E0EAFE] pt-[17px] pr-[33px] pb-[16px] pl-[33px]">
                            {loading ? (
                                <div className="w-[75px] h-[75px] rounded-full bg-gray-200 animate-pulse" />
                            ) : profile?.avatar_url ? (
                                <img
                                    src={profile.avatar_url}
                                    alt="Contractor Avatar"
                                    className="w-[75px] h-[75px] rounded-full object-cover mt-[17px]"
                                />
                            ) : (
                                <div className="w-[75px] h-[75px] mb-[8px] rounded-full bg-[#FABE15] flex items-center justify-center">
                                    <span className="text-2xl font-semibold text-black">
                                        {profile?.first_name?.charAt(0) || user.email?.charAt(0).toUpperCase() || 'C'}
                                    </span>
                                </div>
                            )}
                            <p className="text-center text-[18px] font-semibold text-[#000000] mt-[8px] w-full">
                                {profile?.first_name && profile?.last_name
                                    ? `${profile.first_name} ${profile.last_name}`
                                    : 'Contractor'}
                            </p>
                            <p className="text-[#202020] text-center font-regular text-[13px] line-height-[100%] opacity-70">
                                {profile?.email || user?.email || 'contractor@example.com'}
                            </p>
                        </div>
                    )}
                </div>

                {renderMenuGroup('Main Menu', mainMenuItems)}
                {renderMenuGroup('Account', settingsItems)}
            </SidebarContent>
        </Sidebar>
    )
}
