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
    const { user } = useAuth()
    const [collapsed, setCollapsed] = useState(false)
    const [profile, setProfile] = useState<BusinessProfile | null>(null)
    const [loading, setLoading] = useState(true)
    const { state } = useSidebar()
    const location = useLocation()
    const currentPath = location.pathname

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
              ) : profile?.logo_url ? (
                <img
                  src={profile.logo_url}
                  alt="Business Logo"
                  className="w-[75px] h-[75px]  rounded-full object-cover mt-[17px]"
                />
              ) : (
                <div className="w-[75px] h-[75px] mb-[8px] rounded-full bg-[#FABE15] flex items-center justify-center">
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
        </div>

        {user?.role !== 'va_admin' ? (
          <>
            {renderMenuGroup('Main Menu', menuItems)}
            {renderMenuGroup('Team Management', teamManagementItems)}
            {renderMenuGroup('Task Management', taskManagementItems)}
            {renderMenuGroup('Reports & Analytics', reportsItems)}
            {renderMenuGroup('Billing & Invoicing', billingItems)}
            {renderMenuGroup('Settings & Controls', settingsItems)}
          </>
        ) : (
          renderMenuGroup('Settings', [
            {
              title: 'Settings',
              url: '/dashboard/settings',
              icon: IconSettings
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
                            ) : profile?.logo_url ? (
                                <img
                                    src={profile.logo_url}
                                    alt="Business Logo"
                                    className="w-[75px] h-[75px]  rounded-full object-cover mt-[17px]"
                                />
                            ) : (
                                <div className="w-[75px] h-[75px] mb-[8px] rounded-full bg-[#FABE15] flex items-center justify-center">
                                    <span className="text-2xl font-semibold text-black">
                                        {profile?.business_name?.charAt(0) ||
                                            user.email?.charAt(0).toUpperCase() ||
                                            'B'}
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
                </div>

                {user?.role === 'owner' && (
                    <>
                        {renderMenuGroup('Main Menu', menuItems)}
                        {renderMenuGroup('Team Management', teamManagementItems)}
                        {renderMenuGroup('Task Management', taskManagementItems)}
                        {renderMenuGroup('Reports & Analytics', reportsItems)}
                        {renderMenuGroup('Billing & Invoicing', billingItems)}
                        {renderMenuGroup('Settings & Controls', settingsItems)}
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
