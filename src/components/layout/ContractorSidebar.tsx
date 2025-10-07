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
import { X } from 'lucide-react'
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
    const { user, signOut } = useAuth()
    const [collapsed, setCollapsed] = useState(false)
    const [profile, setProfile] = useState<ContractorProfile | null>(null)
    const [loading, setLoading] = useState(true)
    const { state, isMobile, toggleSidebar } = useSidebar()
    const location = useLocation()
    const currentPath = location.pathname
    const userFullName = profile?.first_name && profile?.last_name 
        ? `${profile.first_name} ${profile.last_name}` 
        : user?.firstName && user?.lastName 
        ? `${user.firstName} ${user.lastName}` 
        : user?.email || 'Contractor'
    const userEmail = profile?.email || user?.email || 'contractor@example.com'
    const userAvatar = profile?.avatar_url || null

    const handleSignOut = async () => {
        try {
            await signOut()
        } catch (error) {
            console.error('Error during sign out:', error)
        }
    }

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
            'w-full h-[44px] md:h-[48px] lg:h-[52px] pl-4 md:pl-5 lg:pl-6 pr-2 flex items-center justify-start gap-[8px] md:gap-[10px] lg:gap-[12px] text-[9.9px] md:text-[14px] lg:text-[14px] xl:text-[14px] 2xl:text-[16px] font-regular transition-all duration-200'
        const mobileRounded = isMobile ? 'rounded-[10px]' : 'rounded-l-none rounded-r-none'
        const activeClasses = 'bg-gradient-to-r from-primary/20 to-primary/10 font-semibold border-primary shadow-sm'

        return isActive ? `${baseClasses} ${mobileRounded} ${activeClasses}` : `${baseClasses} ${mobileRounded}`
    }

    const renderMenuGroup = (title: string, items: MenuItem[]) => (
        <SidebarGroup className="w-full -p-2">
            <SidebarGroupLabel className="text-[#202020] font-regular text-[13px] md:text-[12px] lg:text-[12px] xl:text-[12.5px] 2xl:text-[14px] opacity-70 mb-[10px] md:mb-[12px] lg:mb-[13px] pl-[16px] md:pl-[20px] lg:pl-[25px] flex items-center">
                {title}
            </SidebarGroupLabel>
            <SidebarGroupContent>
                <SidebarMenu className="w-full">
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
                                        className={`h-[20px] w-[20px] md:h-[22px] md:w-[22px] lg:h-[24px] lg:w-[24px] flex-shrink-0 ${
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
            className="bg-gradient-to-b from-muted/50 to-background [&::-webkit-scrollbar]:hidden"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            collapsible="icon"
        >
            <SidebarContent
                className="bg-gradient-to-b from-background via-muted/20 to-background overflow-x-hidden overflow-y-auto [&::-webkit-scrollbar]:hidden w-full"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                <div
                    className={`px-3 mb-3 md:mb-0 md:px-4 lg:px-5 py-3 md:py-4 w-full ${isMobile ? 'border-b' : 'border-border/50'}`}
                >
                    <div className="flex items-center justify-between gap-3">
                        <div className={`flex items-center ${isMobile ? 'gap-[13px] ml-3' : 'gap-3'}`}>
                            {/* Brand logo */}
                            <img
                                src="/assets/images/Group.svg"
                                alt="JobTrek Logo"
                                className={`${isMobile ? 'h-[35px] w-[36px]' : collapsed ? 'h-6 w-6' : 'h-6 w-6 md:h-7 md:w-7 lg:h-8 lg:w-8'} transition-all duration-200`}
                            />
                            {/* Wordmark when expanded */}
                            {!collapsed && (
                                <img
                                    src="/assets/images/Group1.svg"
                                    alt="JobTrek"
                                    className={`${isMobile ? 'h-4' : 'h-4 md:h-5'}`}
                                />
                            )}
                        </div>
                        {/* Mobile close button */}
                        {isMobile && (
                            <button
                                onClick={toggleSidebar}
                                className="p-2 hover:bg-muted bg-[#0051FE] rounded-full transition-colors w-[30px] h-[30px] items-center justify-center flex"
                                aria-label="Close sidebar"
                            >
                                <X className="h-7 w-7 text-white" />
                            </button>
                        )}
                    </div>
                    {/* Desktop/Tablet: Show contractor profile at top */}
                    {!collapsed && user && !isMobile && (
                        <div className="mt-4 md:mt-6 lg:mt-8 flex flex-col items-center justify-center w-full max-w-[160px] md:max-w-[170px] lg:max-w-[180px] xl:max-w-[200px] 2xl:max-w-[209px] min-h-[120px] md:min-h-[140px] lg:min-h-[159px] rounded-[8px] md:rounded-[10px] lg:rounded-[12px] border border-[#D1D5DB] bg-[#E0EAFE] pt-[12px] md:pt-[15px] lg:pt-[17px] pr-[20px] md:pr-[28px] lg:pr-[33px] pb-[12px] md:pb-[14px] lg:pb-[16px] pl-[20px] md:pl-[28px] lg:pl-[33px]">
                            {loading ? (
                                <div className="w-[50px] h-[50px] md:w-[60px] md:h-[60px] lg:w-[75px] lg:h-[75px] rounded-full bg-gray-200 animate-pulse" />
                            ) : profile?.avatar_url ? (
                                <img
                                    src={profile.avatar_url}
                                    alt="Contractor Avatar"
                                    className="w-[50px] h-[50px] md:w-[60px] md:h-[60px] lg:w-[75px] lg:h-[75px] rounded-full object-cover mt-[12px] md:mt-[15px] lg:mt-[17px]"
                                />
                            ) : (
                                <div className="w-[50px] h-[50px] md:w-[60px] md:h-[60px] lg:w-[75px] lg:h-[75px] mb-[6px] md:mb-[7px] lg:mb-[8px] rounded-full bg-[#FABE15] flex items-center justify-center">
                                    <span className="text-lg md:text-xl lg:text-2xl font-semibold text-black">
                                        {profile?.first_name?.charAt(0) || user.email?.charAt(0).toUpperCase() || 'C'}
                                    </span>
                                </div>
                            )}
                            <p className="text-center text-[13px] md:text-[14px] lg:text-[15px] xl:text-[16px] 2xl:text-[18px] font-semibold text-[#000000] mt-[6px] md:mt-[7px] lg:mt-[8px] w-full">
                                {profile?.first_name && profile?.last_name
                                    ? `${profile.first_name} ${profile.last_name}`
                                    : 'Contractor'}
                            </p>
                            <p className="text-[#202020] text-center font-regular text-[10px] md:text-[11px] lg:text-[11px] xl:text-[12px] 2xl:text-[13px] line-height-[100%] opacity-70">
                                {profile?.email || user?.email || 'contractor@example.com'}
                            </p>
                        </div>
                    )}
                </div>

                {isMobile ? (
                    <div className="px-2 space-y-4">
                        {user && (
                            <div className="bg-[#F6F7F9] border-[1px] border-[#D1D5DB] rounded-[12px] px-3 py-3 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    {loading ? (
                                        <div className="w-[44px] h-[44px] rounded-full bg-gray-200 animate-pulse" />
                                    ) : userAvatar ? (
                                        <img
                                            src={userAvatar}
                                            alt={userFullName || 'Contractor Avatar'}
                                            className="w-[44px] h-[44px] rounded-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-[44px] h-[44px] rounded-full bg-[#0051FE]/10 flex items-center justify-center">
                                            <span className="text-base font-semibold text-[#0051FE]">
                                                {(userFullName || userEmail)?.charAt(0).toUpperCase() || 'C'}
                                            </span>
                                        </div>
                                    )}
                                    <div className="flex flex-col">
                                        <span className="text-sm font-semibold text-[#1F2937] mb-[7px]">
                                            {userFullName || 'Contractor'}
                                        </span>
                                        <span className="text-xs text-[#6B7280] truncate max-w-[140px]">
                                            {userEmail}
                                        </span>
                                    </div>
                                </div>
                                <button
                                    onClick={handleSignOut}
                                    className="bg-[#FFEAEA] hover:bg-[#FFD6D6] text-[#FE0004] text-xs font-medium px-3 py-2 rounded-[10px] transition-all flex items-center gap-2"
                                >
                                    <img
                                        src="../assets/images/Logout.png"
                                        alt="Logout"
                                        className="w-[18px] h-[18px]"
                                    />
                                    <span>Logout</span>
                                </button>
                            </div>
                        )}
                        {/* Row 1: Main Menu & Account */}
                        <div className="grid grid-cols-2 gap-4 items-start">
                            {renderMenuGroup('Main Menu', mainMenuItems)}
                            {renderMenuGroup('Account', settingsItems)}
                        </div>
                    </div>
                ) : (
                    <>
                        {renderMenuGroup('Main Menu', mainMenuItems)}
                        {renderMenuGroup('Account', settingsItems)}
                    </>
                )}

                {/* Mobile: Show contractor profile at bottom with 90% width */}
                {isMobile && user && (
                    <div className="mt-6 mb-12 mx-auto w-[90%] flex flex-col items-center justify-center min-h-[150px] rounded-[8px] border border-[#D1D5DB] bg-[#E0EAFE] pt-[16px] pr-[20px] pb-[16px] pl-[20px]">
                        {loading ? (
                            <div className="w-[75px] h-[75px] rounded-full bg-gray-200 animate-pulse" />
                        ) : profile?.avatar_url ? (
                            <img
                                src={profile.avatar_url}
                                alt="Contractor Avatar"
                                className="w-[75px] h-[75px] rounded-full object-cover mt-[12px]"
                            />
                        ) : (
                            <div className="w-[75px] h-[75px] mb-[6px] rounded-full bg-[#FABE15] flex items-center justify-center">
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
            </SidebarContent>
        </Sidebar>
    )
}
