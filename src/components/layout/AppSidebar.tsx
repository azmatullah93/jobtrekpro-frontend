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

interface BusinessProfile {
    logo_url?: string
    business_name?: string
    business_email?: string
    email?: string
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
const IconPayout = makeImgIcon('/assets/images/payout.png', 'Payout Icon')
const IconInbox = makeImgIcon('/assets/images/inbox.png', 'Inbox Icon')
const IconRouting = makeImgIcon('/assets/images/routing.png', 'Routing Icon')
const IconContractor = makeImgIcon('/assets/images/contractor.png', 'Contractor Icon')
const IconContractorAvailability = makeImgIcon(
    '/assets/images/contractor-availability.png',
    'Contractor Availability Icon'
)
const IconUserManagement = makeImgIcon('/assets/images/Add-User.png', 'User Management Icon')
const IconClients = makeImgIcon('/assets/images/clients.png', 'Clients Icon')
const IconAddUser = makeImgIcon('/assets/images/Add-User.png', 'Add User Icon')
const IconCalendar = makeImgIcon('/assets/images/Vector.png', 'Calendar Icon')
const IconJobs = makeImgIcon('/assets/images/jobs.png', 'Jobs Icon')
const IconCreateJob = makeImgIcon('/assets/images/create-job.png', 'Create Job Icon')
const IconTaskManagement = makeImgIcon('/assets/images/task-management.png', 'Task Management Icon')
const IconReports = makeImgIcon('/assets/images/reports.png', 'Reports Icon')
const IconServiceLogs = makeImgIcon('/assets/images/service-log.png', 'Service Logs Icon')
const IconVADashboard = makeImgIcon('/assets/images/va-dashboard.png', 'VA Dashboard Icon')
const IconSettings = makeImgIcon('/assets/images/settings.png', 'Settings Icon')
const IconCommunication = makeImgIcon('/assets/images/communication.png', 'Communication Icon')
const IconPermissions = makeImgIcon('/assets/images/permissions.png', 'Permissions Icon')
const IconInvoices = makeImgIcon('/assets/images/invoices.png', 'Invoices Icon')
const IconPaymentsHistory = makeImgIcon('/assets/images/payment-history.png', 'Payments History Icon')
const IconPriceBook = makeImgIcon('/assets/images/price-book.png', 'Price Book Icon')
const IconMembership = makeImgIcon('/assets/images/membership1.svg', 'Membership Icon')

const taskManagementItems: MenuItem[] = [
    { title: 'Jobs', url: '/dashboard/jobs', icon: IconJobs },
    {
        title: 'Task Management',
        url: '/dashboard/tasks',
        icon: IconTaskManagement
    }
]

const billingItems: MenuItem[] = [
    { title: 'Membership', url: '/dashboard/membership', icon: IconSettings },
    { title: 'Invoices', url: '/dashboard/invoices', icon: IconInvoices },
    { title: 'Price Book', url: '/dashboard/price-book', icon: IconPriceBook }
]

const menuItems: MenuItem[] = [
    { title: 'Dashboard', url: '/dashboard', icon: IconShape },
    { title: 'Calendar', url: '/dashboard/calendar', icon: IconCalendar },
    { title: 'Payouts', url: '/dashboard/payouts', icon: IconPayout },
    { title: 'Inbox', url: '/dashboard/inbox', icon: IconInbox },
    {
        title: 'Smart Routing',
        url: '/dashboard/smart-routing',
        icon: IconRouting
    }
]

const teamManagementItems: MenuItem[] = [
    { title: 'Contractors', url: '/dashboard/contractors', icon: IconContractor },
    {
        title: 'Contractor Availability',
        url: '/dashboard/contractor-availability',
        icon: IconContractorAvailability
    },
    { title: 'Clients', url: '/dashboard/clients', icon: IconClients },
    {
        title: 'User Management',
        url: '/dashboard/users',
        icon: IconUserManagement
    }
]

const reportsItems: MenuItem[] = [{ title: 'Reports', url: '/dashboard/reports', icon: IconReports }]

const settingsItems: MenuItem[] = [
    {
        title: 'VA Dashboard',
        url: '/dashboard/va',
        icon: IconVADashboard
    },
    { title: 'Settings', url: '/dashboard/settings', icon: IconSettings }
]

const vaMenuItems = [
    { title: 'VA Dashboard', url: '/dashboard/va', icon: IconVADashboard },
    { title: 'Inbox', url: '/dashboard/inbox', icon: IconInbox },
    {
        title: 'Task Management',
        url: '/dashboard/tasks',
        icon: IconTaskManagement
    },
    {
        title: 'User Management',
        url: '/dashboard/users',
        icon: IconUserManagement
    }
]

export function AppSidebar() {
    const { user, signOut } = useAuth()
    const [collapsed, setCollapsed] = useState(false)
    const [profile, setProfile] = useState<BusinessProfile | null>(null)
    const [loading, setLoading] = useState(true)
    const { state, isMobile, toggleSidebar } = useSidebar()
    const location = useLocation()
    const currentPath = location.pathname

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
                const response = await api.get('/profile')
                if (response.data.success) {
                    setProfile(response.data.data)
                }
            } catch (error) {
                console.error('Error fetching profile:', error)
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
                    {/* Desktop/Tablet: Show business profile at top */}
                    {!collapsed && user && !isMobile && (
                        <div className="mt-4 md:mt-6 lg:mt-8 flex flex-col items-center justify-center w-full max-w-[160px] md:max-w-[170px] lg:max-w-[180px] xl:max-w-[200px] 2xl:max-w-[209px] min-h-[120px] md:min-h-[140px] lg:min-h-[159px] rounded-[8px] md:rounded-[10px] lg:rounded-[12px] border border-[#D1D5DB] bg-[#E0EAFE] pt-[12px] md:pt-[15px] lg:pt-[17px] pr-[20px] md:pr-[28px] lg:pr-[33px] pb-[12px] md:pb-[14px] lg:pb-[16px] pl-[20px] md:pl-[28px] lg:pl-[33px]">
                            {loading ? (
                                <div className="w-[50px] h-[50px] md:w-[60px] md:h-[60px] lg:w-[75px] lg:h-[75px] rounded-full bg-gray-200 animate-pulse" />
                            ) : profile?.logo_url ? (
                                <img
                                    src={profile.logo_url}
                                    alt="Business Logo"
                                    className="w-[50px] h-[50px] md:w-[60px] md:h-[60px] lg:w-[75px] lg:h-[75px] rounded-full object-cover mt-[12px] md:mt-[15px] lg:mt-[17px]"
                                />
                            ) : (
                                <div className="w-[50px] h-[50px] md:w-[60px] md:h-[60px] lg:w-[75px] lg:h-[75px] mb-[6px] md:mb-[7px] lg:mb-[8px] rounded-full bg-[#FABE15] flex items-center justify-center">
                                    <span className="text-lg md:text-xl lg:text-2xl font-semibold text-black">
                                        {profile?.business_name?.charAt(0) ||
                                            user.email?.charAt(0).toUpperCase() ||
                                            'B'}
                                    </span>
                                </div>
                            )}
                            <p className="text-center text-[13px] md:text-[14px] lg:text-[15px] xl:text-[16px] 2xl:text-[18px] font-semibold text-[#000000] mt-[6px] md:mt-[7px] lg:mt-[8px] w-full">
                                {profile?.business_name || 'Business Name'}
                            </p>
                            <p className="text-[#202020] text-center font-regular text-[10px] md:text-[11px] lg:text-[11px] xl:text-[12px] 2xl:text-[13px] line-height-[100%] opacity-70">
                                {profile?.business_email || 'email@example.com'}
                            </p>
                        </div>
                    )}
                </div>

                {user?.role === 'owner' && (
                    <>
                        {isMobile ? (
                            <div className="px-2 space-y-4">
                                {/* Row 1: Main Menu & Team Management */}
                                <div className="grid grid-cols-2 gap-4 items-start">
                                    {renderMenuGroup('Main Menu', menuItems)}
                                    {renderMenuGroup('Team Management', teamManagementItems)}
                                </div>
                                {/* Row 2: Task Management & Billing & Invoicing */}
                                <div className="grid grid-cols-2 gap-4 items-start">
                                    {renderMenuGroup('Task Management', taskManagementItems)}
                                    {renderMenuGroup('Billing & Invoicing', billingItems)}
                                </div>
                                {/* Row 3: Settings & Controls and Profile */}
                                <div className="grid grid-cols-2 gap-4 items-start">
                                    {renderMenuGroup('Settings & Controls', settingsItems)}
                                    {/* Profile group with Logout */}
                                    <SidebarGroup className="w-full -p-2">
                                        <SidebarGroupLabel className="text-[#202020] font-regular text-[13px] opacity-70 mb-[10px] pl-[16px] flex items-center">
                                            Profile
                                        </SidebarGroupLabel>
                                        <SidebarGroupContent>
                                            <SidebarMenu className="w-full">
                                                <SidebarMenuItem>
                                                    <SidebarMenuButton asChild>
                                                        <button
                                                            onClick={handleSignOut}
                                                            className="w-full h-[44px] pl-4 pr-2 flex items-center justify-start gap-[8px] text-[13px] font-regular transition-all duration-200 rounded-[10px] hover:bg-[#FFEAEA] hover:text-[#FE0004] text-[#FE0004]"
                                                        >
                                                            <span className="truncate">Logout</span>
                                                        </button>
                                                    </SidebarMenuButton>
                                                </SidebarMenuItem>
                                            </SidebarMenu>
                                        </SidebarGroupContent>
                                    </SidebarGroup>
                                </div>
                            </div>
                        ) : (
                            <>
                                {renderMenuGroup('Main Menu', menuItems)}
                                {renderMenuGroup('Team Management', teamManagementItems)}
                                {renderMenuGroup('Task Management', taskManagementItems)}
                                {renderMenuGroup('Reports & Analytics', reportsItems)}
                                {renderMenuGroup('Billing & Invoicing', billingItems)}
                                {renderMenuGroup('Settings & Controls', settingsItems)}
                            </>
                        )}
                    </>
                )}

                {user?.role === 'va_admin' && (
                    <>
                        {renderMenuGroup('Main Menu', [
                            { title: 'VA Dashboard', url: '/dashboard', icon: IconVADashboard },
                            { title: 'Inbox', url: '/dashboard/inbox', icon: IconInbox }
                        ])}
                        {renderMenuGroup('Settings', [
                            { title: 'Settings', url: '/dashboard/settings', icon: IconSettings }
                        ])}
                    </>
                )}

                {/* Mobile: Show business profile at bottom with 90% width */}
                {isMobile && user && (
                    <div className="mt-6 mb-12 mx-auto w-[90%] flex flex-col items-center justify-center min-h-[150px] rounded-[8px] border border-[#D1D5DB] bg-[#E0EAFE] pt-[16px] pr-[20px] pb-[16px] pl-[20px]">
                        {loading ? (
                            <div className="w-[75px] h-[75px] rounded-full bg-gray-200 animate-pulse" />
                        ) : profile?.logo_url ? (
                            <img
                                src={profile.logo_url}
                                alt="Business Logo"
                                className="w-[75px] h-[75px] rounded-full object-cover mt-[12px]"
                            />
                        ) : (
                            <div className="w-[75px] h-[75px] mb-[6px] rounded-full bg-[#FABE15] flex items-center justify-center">
                                <span className="text-2xl font-semibold text-black">
                                    {profile?.business_name?.charAt(0) || user.email?.charAt(0).toUpperCase() || 'B'}
                                </span>
                            </div>
                        )}
                        <p className="text-center text-[18px] font-semibold text-[#000000] mt-[8px] w-full">
                            {profile?.business_name || 'Business Name'}
                        </p>
                        <p className="text-[#202020] text-center font-regular text-[13px] line-height-[100%] opacity-70">
                            {profile?.business_email || 'email@example.com'}
                        </p>
                    </div>
                )}
                {/* {user?.role !== 'va_admin' ? (

                ) : (
                    renderMenuGroup('Settings', [
                        {
                            title: 'Settings',
                            url: '/dashboard/settings',
                            icon: IconSettings
                        }
                    ])
                )} */}

                {/* { title: 'Dashboard', url: '/dashboard', icon: IconShape }, */}
                {/* { title: 'Calendar', url: '/dashboard/calendar', icon: IconCalendar }, */}
                {/* { title: 'Payouts', url: '/dashboard/payouts', icon: IconPayout }, */}
                {/* { title: 'Inbox', url: '/dashboard/inbox', icon: IconInbox }, */}

                {/* <SidebarGroup className="px-2 mt-4">
          <SidebarGroupLabel className="text-xs font-semibold text-muted-foreground/80 mb-2 px-2">
            VA Portal
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1">
              {vaMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      className={`${getNavCls(
                        isActive(item.url),
                      )} rounded-lg mx-2 px-3 py-2.5 flex items-center gap-3 text-sm font-medium transition-all duration-200 hover-scale`}>
                      <item.icon className="h-5 w-5 flex-shrink-0" />
                      {!collapsed && (
                        <span className="truncate">{item.title}</span>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup> */}
            </SidebarContent>
        </Sidebar>
    )
}
