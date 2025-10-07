import ProfileGuard from '@/components/auth/ProfileGuard'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { SidebarProvider, useSidebar } from '@/components/ui/sidebar'
import { useAuth } from '@/contexts/AuthContext'
import api from '@/lib/axios'
import { ChevronDown, Loader2, Menu, Search, User, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ContractorSidebar } from './ContractorSidebar'

interface ContractorProfile {
  id: string
  user_id: string
  first_name: string
  last_name: string
  email: string
  avatar_url: string
  [key: string]: string
}

// Header component that uses sidebar context
const ContractorHeader = ({
    profile,
    user,
    handleSignOut
}: {
    profile: ContractorProfile | null
    user: any
    handleSignOut: () => void
}) => {
    const navigate = useNavigate()
    const { toggleSidebar, openMobile, isMobile } = useSidebar()
    const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false)

    return (
        <>
            <header className="h-16 border-b bg-card/80 backdrop-blur-md flex items-center justify-between px-2 sm:px-4 lg:px-2 z-50 relative">
                {/* Left side - Logo on mobile, Search icon for tablet, empty for desktop */}
                <div className="flex items-center gap-2 sm:gap-4">
                    {isMobile ? (
                        // Mobile: Show JobTrek logo
                        <div className="flex items-center gap-[13px] ml-3">
                            <img src="/assets/images/Group.svg" alt="JobTrek Logo" className="h-[35px] w-[36px]" />
                            <img src="/assets/images/Group1.svg" alt="JobTrek" className="h-4" />
                        </div>
                    ) : (
                        // Tablet: Show search icon
                        <Button
                            variant="ghost"
                            size="icon"
                            className="lg:hidden h-8 w-8 p-0"
                            onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
                        >
                            <Search className="h-5 w-5 text-[#9CA3AF]" />
                        </Button>
                    )}
                </div>

                {/* Desktop Search Bar - Hidden on mobile and tablet */}
                <div className="hidden lg:flex items-center p-1.5 mx-2 flex-1 border border-[#D1D5DB] pr-2 bg-[#F5F8FF] rounded-full focus:ring-2">
                    <div className="relative bg-[#F5F8FF] flex-1">
                        <Search className="absolute left-1 top-1/2 transform -translate-y-1/2 text-[#9CA3AF] h-[18px] w-[18px]" />
                        <input
                            type="text"
                            placeholder="Search here..."
                            className="pl-7 text-black pr-4 w-full placeholder:text-[#6B7280] font-regular text-xs bg-transparent outline-none focus:outline-none focus:ring-0 border-0 focus:border-0"
                        />
                    </div>
                    <Button className="bg-[#0051FE] hover:bg-blue-700 font-regular text-xs text-white px-6 h-[22px] w-[62px] rounded-full">
                        Search
                    </Button>
                </div>

                {/* Right side - Profile dropdown on tablet/desktop, Menu toggle on mobile */}
                <div className="flex items-center">
                    {isMobile ? (
                        // Mobile: Show menu/close toggle button with high z-index
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 p-0 relative z-50"
                            onClick={toggleSidebar}
                        >
                            {openMobile ? (
                                <X className="h-5 w-5 text-[#0051FE]" />
                            ) : (
                                <Menu className="h-5 w-5 text-[#0051FE]" />
                            )}
                        </Button>
                    ) : (
                        // Tablet/Desktop: Show profile dropdown
                        <DropdownMenu>
                            {/* Icons - Hidden on mobile, shown on tablet and up */}
                            <div className="gap-2 sm:gap-3 md:gap-4 flex flex-row items-center -mr-2 sm:-mr-4 ml-2 sm:ml-[20px]">
                                <img
                                    src="/assets/images/notification.svg"
                                    className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]"
                                />
                                <img
                                    src="/assets/images/setting.svg"
                                    className="w-[14px] h-[14px] sm:w-[16.2px] sm:h-[16.42px] hidden md:block"
                                />
                                <img
                                    src="/assets/images/Divider.svg"
                                    className="w-[2px] h-[28px] sm:h-[33px] mr-2 sm:mr-[30px] ml-2 sm:ml-[13px]"
                                />
                            </div>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    className="flex items-center py-2 rounded-lg hover:bg-transparent hover:text-inherit active:bg-transparent focus-visible:ring-0 data-[state=open]:bg-transparent transition-none px-1 sm:px-2"
                                >
                                    <Avatar className="w-[33px] h-[33px] mr-0 sm:mr-[2px]">
                                        <AvatarImage
                                            src={profile?.avatar_url}
                                            alt={profile?.first_name || user?.firstName || user?.email || 'Contractor'}
                                            className="object-cover w-full h-full"
                                            onError={(e) => {
                                                console.log('Error loading image:', e.currentTarget.src)
                                                e.currentTarget.style.display = 'none'
                                            }}
                                            onLoad={(e) => {
                                                console.log('Image loaded successfully:', e.currentTarget.src)
                                            }}
                                        />
                                        <AvatarFallback className="bg-[#E5E7EB] text-[#6B7280] text-xs">
                                            {profile?.first_name ? (
                                                `${profile.first_name[0]}${profile.last_name?.[0] || ''}`.toUpperCase()
                                            ) : user?.firstName ? (
                                                `${user.firstName[0]}${user.lastName?.[0] || ''}`.toUpperCase()
                                            ) : user?.email ? (
                                                user.email[0].toUpperCase()
                                            ) : (
                                                <User className="w-4 h-4" />
                                            )}
                                        </AvatarFallback>
                                    </Avatar>
                                    {/* User info - Hidden on mobile, shown on tablet and up */}
                                    <div className="hidden md:flex flex-col items-start text-sm">
                                        <div>
                                            <span className="text-[#1F2937] text-sm font-semibold">
                                                {profile?.first_name || user?.firstName || 'Contractor'} {profile?.last_name || user?.lastName || ''}
                                            </span>
                                        </div>
                                        <span className="text-[#6B7280] text-[12px] font-regular">
                                            {profile?.email || user?.email || 'contractor@example.com'}
                                        </span>
                                    </div>
                                    <ChevronDown className="h-[18px] w-[18px] text-[#0051FE] hidden sm:block" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                align="end"
                                className="w-[198px] h-[115px] rounded-[8px] border-[0.85px] gap-[10.16px] bg-[#FFFFFF] border-[#D1D5DB] pt-[10.16px] pr-[10.16px] pl-[10.16px]"
                            >
                                <DropdownMenuItem className="cursor-pointer text-black text-[12px] font-medium w-[177px] h-[29.61px] rounded-[3.58px] gap-[7.17px] pt-[5.73px] pr-[8.6px] pb-[7.88px] pl-[7.17px] mb-[3.39px]">
                                    View Profile
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    className="cursor-pointer text-black text-[12px] font-medium w-[177px] h-[29.61px] rounded-[3.58px] gap-[7.17px] pt-[5.73px] pr-[8.6px] pb-[7.88px] pl-[7.17px] mb-[3.39px]"
                                    onClick={() => navigate('/contractor/settings')}
                                >
                                    Settings
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    className="cursor-pointer text-black text-[12px] font-medium hover:bg-[#FFEAEA] hover:text-[#FE0004] w-[177px] h-[29.61px] rounded-[3.58px] gap-[7.17px] pt-[5.73px] pr-[8.6px] pb-[7.88px] pl-[7.17px]"
                                    onClick={handleSignOut}
                                >
                                    Logout
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                </div>
            </header>

            {/* Mobile Search Bar - Shown when search icon is clicked */}
            {isMobileSearchOpen && !isMobile && (
                <div className="lg:hidden border-b bg-card/80 backdrop-blur-md p-3 z-10">
                    <div className="flex items-center p-1.5 border border-[#D1D5DB] pr-2 bg-[#F5F8FF] rounded-full focus:ring-2">
                        <div className="relative bg-[#F5F8FF] flex-1">
                            <Search className="absolute left-1 top-1/2 transform -translate-y-1/2 text-[#9CA3AF] h-[18px] w-[18px]" />
                            <input
                                type="text"
                                placeholder="Search here..."
                                className="pl-7 text-black pr-4 w-full placeholder:text-[#6B7280] font-regular text-xs bg-transparent outline-none focus:outline-none focus:ring-0 border-0 focus:border-0"
                                autoFocus
                            />
                        </div>
                        <Button className="bg-[#0051FE] hover:bg-blue-700 font-regular text-xs text-white px-4 sm:px-6 h-[22px] rounded-full">
                            Search
                        </Button>
                    </div>
                </div>
            )}
        </>
    )
}

const ContractorLayout = () => {
  const { user, loading: authLoading, signOut } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [profile, setProfile] = useState<ContractorProfile | null>(null)
  const [profileLoading, setProfileLoading] = useState(false)
  const [sidebarWidth, setSidebarWidth] = useState<string>('254px')

  // Fetch profile when user or role changes
  useEffect(() => {
    let isMounted = true

    const fetchProfile = async () => {
      if (!user?.id || !user?.role) return

      try {
        setProfileLoading(true)
        
        // Fetch contractor profile
        const contractorResponse = await api.get('/contractors/me')
        const contractorData = contractorResponse.data.data || contractorResponse.data

        console.log('Contractor profile data:', contractorData) // Debug log

        // Fetch user profile for avatar
        let avatarUrl = null
        try {
          const userProfileResponse = await api.get('/profile')
          if (userProfileResponse.data.success) {
            avatarUrl = userProfileResponse.data.data?.avatar_url
            console.log('User profile avatar URL:', avatarUrl) // Debug log
          }
        } catch (avatarError) {
          console.log('No user profile avatar found:', avatarError)
        }

        if (isMounted) {
          setProfile({
            ...contractorData,
            avatar_url: avatarUrl
          })
        }
      } catch (error) {
        console.error('Error fetching contractor profile:', error)
      } finally {
        if (isMounted) {
          setProfileLoading(false)
        }
      }
    }

    fetchProfile()

    return () => {
      isMounted = false
    }
  }, [user?.id, user?.role]) // Re-run if user ID or role changes

  // Compute responsive sidebar width to keep placeholder and sidebar in sync
  useEffect(() => {
    const computeWidth = () => {
      const w = typeof window !== 'undefined' ? window.innerWidth : 1536
      if (w >= 1536) return '254px' // 2xl
      if (w >= 1280) return '230px' // xl
      if (w >= 1024) return '220px' // lg (laptops)
      if (w >= 768) return '200px' // md (tablets)
      return '180px' // mobile
    }
    const update = () => setSidebarWidth(computeWidth())
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const handleSignOut = async () => {
    try {
      await signOut()
    } catch (error) {
      console.error('Error during sign out:', error)
    }
  }

  // Only show loading if auth is still loading, don't wait for profile to load
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background z-50">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  const token = localStorage.getItem('token')

  if (!user || !token) {
    return <Navigate to="/auth" replace />
  }

  if (!user.emailVerified) {
    return <Navigate to="/verify-email" replace />
  }

  return (
    <ProfileGuard>
      <SidebarProvider
        style={
          {
            '--sidebar-width': sidebarWidth,
            '--sidebar-width-icon': '3.5rem'
          } as React.CSSProperties
        }
      >
        <div className="flex min-h-screen w-full bg-[#F5F8FF]">
          <ContractorSidebar />
          <div className="flex flex-col flex-1">
            <ContractorHeader profile={profile} user={user} handleSignOut={handleSignOut} />
            <main className="flex-1 lg:p-6 p-4 overflow-auto">
              <Outlet />
            </main>
          </div>
        </div>
      </SidebarProvider>
    </ProfileGuard>
  )
}

export default ContractorLayout;


