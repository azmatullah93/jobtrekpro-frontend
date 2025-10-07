import axios from '@/lib/axios'; // Your axios instance
import { createContext, useContext, useEffect, useState } from 'react';

interface User {
  id: string
  email: string
  emailVerified: boolean
  firstName: string
  lastName: string
  phone: string
  companySize: string
  industry: string
  businessName: string
  website?: string
  role?: string
  picture?: string | null // Google photo (fallback if no avatar_url)
}

interface ProfileStatus {
  isComplete: boolean
  missingFields: string[]
  completionPercentage: number
  requiresCompletion: boolean
}

interface AuthContextType {
  user: User | null
  profileStatus: ProfileStatus | null
  loading: boolean
  isAuthenticated: boolean
  signIn: (email: string, password: string, remember?: boolean) => Promise<{ error: string | null }>
  signUp: (email: string, password: string) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
  fetchUserProfile: () => Promise<void>
  googleSignIn: (credential: string) => Promise<{ error: string | null; user?: User }>
  getRedirectPath: (user: User) => string
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  // Synchronously read auth state to enable instant redirects in new tabs
  let initialUser: User | null = null
  try {
    const raw = localStorage.getItem('user') || sessionStorage.getItem('user')
    const token = localStorage.getItem('token') || sessionStorage.getItem('token')
    if (raw && raw !== 'null' && raw !== 'undefined' && token) {
      const parsed = JSON.parse(raw)
      if (parsed?.emailVerified) {
        initialUser = parsed
      }
    }
  } catch (e) {
    // If parsing fails, clear invalid storage
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    sessionStorage.removeItem('user')
    sessionStorage.removeItem('token')
  }

  const [user, setUser] = useState<User | null>(initialUser)
  const [profileStatus, setProfileStatus] = useState<ProfileStatus | null>(null)
  const [loading, setLoading] = useState(false)

  // Best-effort validation of stored state (does not block initial render)
  useEffect(() => {
    try {
      const raw = localStorage.getItem('user') || sessionStorage.getItem('user')
      const token = localStorage.getItem('token') || sessionStorage.getItem('token')
      if (!raw || !token) {
        setUser(null)
        return
      }
      const parsed = JSON.parse(raw)
      if (!parsed?.emailVerified) {
        localStorage.removeItem('user')
        localStorage.removeItem('token')
        setUser(null)
      } else if (!user) {
        setUser(parsed)
      }
    } catch (err) {
      localStorage.removeItem('user')
      localStorage.removeItem('token')
      setUser(null)
    }
  }, [user])

  const signIn = async (email: string, password: string, remember: boolean = true) => {
    try {
      const res = await axios.post('/auth/login', { email, password })
      const userData = res.data.data.user
      const profile = res.data.data.profile
      const accessToken = res.data.data.token
      const refreshToken = res.data.data.refreshToken

      // Check if email is verified
      if (!userData.emailVerified) {
        // Store user data but not token for unverified users
        setUser(userData)
        localStorage.setItem('user', JSON.stringify(userData))
        localStorage.removeItem('token') // Ensure no token is stored
        return { error: 'Please verify your email address before logging in.' }
      }

      // User is verified, check profile completion
      const profileStatus = res.data.data.profileStatus;
      const userWithRole = {
        ...userData,
        role: profile?.role || (userData as any)?.role,
        firstName: profile?.firstName,
        lastName: profile?.lastName,
        businessName: profile?.businessName,
        phone: profile?.phone,
        companySize: profile?.companySize,
        industry: profile?.industry,
        website: profile?.website,
        picture: (profile as any)?.avatar_url || (profile as any)?.picture || null
      } as User

      const storage = remember ? localStorage : sessionStorage
      storage.setItem('user', JSON.stringify(userWithRole))
      storage.setItem('token', accessToken)
      storage.setItem('refreshToken', refreshToken)
      // Clear the other storage to avoid confusion
      const other = remember ? sessionStorage : localStorage
      other.removeItem('user')
      other.removeItem('token')
      other.removeItem('refreshToken')

      // Set user state AFTER storing to ensure consistency
      setUser(userWithRole)
      // Persist profile status for guards/UI
      if (profileStatus) {
        setProfileStatus(profileStatus)
      }

      // If profile is not complete, return special error
      if (profileStatus && !profileStatus.isComplete) {
        return { error: 'profile_incomplete' }
      }

      return { error: null }
    } catch (error: unknown) {
      console.error('Sign in error:', error)
      const axiosErr = error as {
        response?: { data?: { message?: string } | string; status?: number }
      }

      // Debug: Log the actual error response
      console.log('Axios error response:', axiosErr?.response?.data)
      console.log('Axios error status:', axiosErr?.response?.status)

      // Handle contractor rejection specifically
      if (
        axiosErr?.response?.status === 401 &&
        typeof axiosErr.response.data === 'string' &&
        axiosErr.response.data.includes('rejected')
      ) {
        return { error: 'Your contractor application has been rejected. You cannot access the system.' }
      }

      // Handle unverified email specifically
      if (
        axiosErr?.response?.status === 401 &&
        axiosErr.response.data &&
        typeof axiosErr.response.data === 'object' &&
        axiosErr.response.data.message &&
        (axiosErr.response.data.message.includes('verify your email') ||
          axiosErr.response.data.message.includes('Please verify your email before logging in'))
      ) {
        // Store email for verification page
        localStorage.setItem('pendingVerificationEmail', email)
        return { error: 'Please verify your email address before logging in.' }
      }

      const errorMessage =
        axiosErr?.response?.data && typeof axiosErr.response.data === 'object'
          ? (axiosErr.response.data as { message?: string }).message || 'An error occurred during sign in'
          : typeof axiosErr?.response?.data === 'string'
            ? axiosErr.response.data
            : 'An error occurred during sign in'
      return { error: errorMessage }
    }
  }

  const signUp = async (email: string, password: string) => {
    try {
      console.log('Calling signUp function')
      const res = await axios.post('/auth/signup', {
        email,
        password,
        termsAccepted: true
      })

      const userData = res.data.data.user

      // For signup, store user data but not token (needs email verification)
      setUser(userData)
      localStorage.setItem('user', JSON.stringify(userData))
      localStorage.removeItem('token') // Ensure no token is stored for unverified users

      return { error: null }
    } catch (error: unknown) {
      console.error('Sign up error:', error)
      const axiosErr = error as {
        response?: { data?: { message?: string } | string }
      }
      const errorMessage =
        axiosErr?.response?.data && typeof axiosErr.response.data === 'object'
          ? (axiosErr.response.data as { message?: string }).message || 'An error occurred during sign up'
          : typeof axiosErr?.response?.data === 'string'
            ? axiosErr.response.data
            : 'An error occurred during sign up'
      return { error: errorMessage }
    }
  }

  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token')
      if (!token) return

      const res = await axios.get('/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (res.data.success && res.data.data) {
        const { user: userData, profile, profileStatus: status } = res.data.data

        // Merge user and profile data
        const userWithProfile: User = {
          id: userData.id,
          email: userData.email,
          emailVerified: userData.emailVerified,
          firstName: profile.firstName,
          lastName: profile.lastName,
          phone: profile.phone || (profile as unknown as { mobile_number?: string })?.mobile_number || '',
          companySize: profile.companySize,
          industry: profile.industry,
          businessName: profile.businessName,
          website: profile.website,
          role: profile.role,
          picture: (() => {
            const avatarUrl = (profile as unknown as { avatar_url?: string | null; logo_url?: string | null; picture?: string | null })?.avatar_url ||
              (profile as unknown as { logo_url?: string | null; picture?: string | null })?.logo_url ||
              (profile as unknown as { picture?: string | null })?.picture ||
              null
            
            // Construct full URL if needed
            if (avatarUrl && !avatarUrl.startsWith('http')) {
              return `${window.location.origin}${avatarUrl}`
            }
            return avatarUrl
          })()
        }

        setUser(userWithProfile)
        setProfileStatus(status)
        localStorage.setItem('user', JSON.stringify(userWithProfile))
      }
    } catch (error: unknown) {
      console.error('Error fetching user profile:', error)
      // Fallback: try /profile endpoint to avoid blocking UI if /auth/me fails
      try {
        const fallback = await axios.get('/profile')
        const p: any = (fallback.data && fallback.data.data) ? fallback.data.data : fallback.data

        const mappedUser: User = {
          id: (p.user && p.user.id) || (p.user_id) || (JSON.parse(localStorage.getItem('user') || '{}').id) || '',
          email: p.email || (p.user && p.user.email) || JSON.parse(localStorage.getItem('user') || '{}').email || '',
          emailVerified: true,
          firstName: p.firstName || p.first_name || (p.full_name ? String(p.full_name).split(' ')[0] : ''),
          lastName: p.lastName || p.last_name || (p.full_name ? String(p.full_name).split(' ').slice(1).join(' ') : ''),
          phone: p.phone || p.mobile_number || '',
          companySize: p.companySize || p.company_size || '',
          industry: p.industry || '',
          businessName: p.businessName || p.business_name || '',
          website: p.website || '',
          role: p.role || JSON.parse(localStorage.getItem('user') || '{}').role,
          picture: (() => {
            const avatarUrl = p.avatar_url || p.logo_url || null
            // Construct full URL if needed
            if (avatarUrl && !avatarUrl.startsWith('http')) {
              return `${window.location.origin}${avatarUrl}`
            }
            return avatarUrl
          })()
        }

        setUser(mappedUser)
        setProfileStatus({ isComplete: true, missingFields: [], completionPercentage: 100, requiresCompletion: false })
        localStorage.setItem('user', JSON.stringify(mappedUser))
        return
      } catch (fallbackErr) {
        console.warn('Fallback /profile also failed:', fallbackErr)
      }
      // If token is invalid or user not found, clear auth state and redirect to login
      const axiosErr = error as { response?: { status?: number; data?: { message?: string } } }

      // Handle contractor rejection
      if (axiosErr?.response?.status === 403 && axiosErr?.response?.data?.message?.includes('rejected')) {
        console.log('Contractor rejected, clearing auth state')
        setUser(null)
        setProfileStatus(null)
        localStorage.removeItem('user')
        localStorage.removeItem('token')
        if (typeof window !== 'undefined') {
          // Show rejection message and redirect to home
          alert('Your contractor application has been rejected. You cannot access the system.')
          window.location.href = '/'
        }
        return
      }

      if (axiosErr?.response?.status === 401 || axiosErr?.response?.status === 404) {
        setUser(null)
        setProfileStatus(null)
        localStorage.removeItem('user')
        localStorage.removeItem('token')
        if (typeof window !== 'undefined') {
          window.location.href = '/auth'
        }
      }
    }
  }

  const googleSignIn = async (credential: string) => {
    try {
      setLoading(true)
      console.log('🌐 Google OAuth: Attempting to authenticate via API base url')
      const response = await axios.post(
        '/auth/google',
        { token: credential },
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          withCredentials: false
        }
      )

      const { data } = response

      if (data.success) {
        const userData = data.data.user
        const token = data.data.token
        const refreshToken = data.data.refreshToken

        console.log('🔐 Google OAuth: FULL RESPONSE:', data)
        console.log('🔐 Google OAuth: User data received:', userData)
        console.log('🔐 Google OAuth: Token received:', token ? 'Yes' : 'No')
        console.log('🔐 Google OAuth: User role:', userData?.role)

        // Create user object with Google data
        const googleUser: User = {
          id: userData.id,
          email: userData.email,
          emailVerified: userData.emailVerified || true, // Google users are verified
          firstName: userData.firstName,
          lastName: userData.lastName,
          phone: userData.phone || '',
          companySize: userData.companySize || '',
          industry: userData.industry || '',
          businessName: userData.businessName || '',
          website: userData.website || '',
          role: userData.role,
          picture: userData.picture || null
        }

        // Store in localStorage
        localStorage.setItem('user', JSON.stringify(googleUser))
        localStorage.setItem('token', token)
        localStorage.setItem('refreshToken', refreshToken)

        // Update state
        setUser(googleUser)

        return { error: null, user: googleUser }
      } else {
        return { error: data.message || 'Google sign in failed' }
      }
    } catch (error: unknown) {
      console.error('Google auth error:', error)
      console.error('Error details:', {
        message: (error as any).message,
        response: (error as any).response?.data,
        status: (error as any).response?.status,
        statusText: (error as any).response?.statusText
      })

      let errorMessage = 'An unexpected error occurred'
      if ((error as any).response?.status === 500) {
        errorMessage = 'Backend server error. Please try again.'
      } else if ((error as any).response?.status === 404) {
        errorMessage = 'Google OAuth endpoint not found. Check backend configuration.'
      } else if ((error as any).response?.status === 403) {
        errorMessage = 'Access forbidden. Check CORS configuration.'
      }

      return { error: errorMessage }
    } finally {
      setLoading(false)
    }
  }

  const getRedirectPath = (user: User): string => {
    const isContractor = user?.role === 'contractor'
    const isVA = user?.role === 'va_admin'

    if (isContractor) return '/contractor'
    if (isVA) return '/dashboard/va'
    return '/dashboard'
  }

  const signOut = async () => {
    setUser(null)
    setProfileStatus(null)
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    localStorage.removeItem('refreshToken')
    sessionStorage.removeItem('user')
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('refreshToken')
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        profileStatus,
        loading,
        isAuthenticated: !!(user && (localStorage.getItem('token') || sessionStorage.getItem('token'))),
        signIn,
        signUp,
        signOut,
        fetchUserProfile,
        googleSignIn,
        getRedirectPath
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
