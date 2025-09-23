import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/hooks/use-toast'
import { GoogleLogin } from '@react-oauth/google'
import { Loader2 } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'

type SignInForm = {
  email: string
  password: string
  remember?: boolean
}

type SignUpForm = {
  email: string
  password: string
  confirmPassword: string
}

const Auth: React.FC = () => {
  const { user, loading, isAuthenticated, signIn, signUp, googleSignIn, getRedirectPath } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  const [isSignUp, setIsSignUp] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const googleBtnContainerRef = useRef<HTMLDivElement | null>(null)
  const [googleReady, setGoogleReady] = useState(false)

  // Read client id directly here as a runtime fallback in case the hidden widget is not available
  const googleClientId =
    (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID ||
    '27638132099-uph9r8t7qs7dnj9bu949h5lq5fao23ck.apps.googleusercontent.com'

  useEffect(() => {
    if (isAuthenticated) {
      const stored = localStorage.getItem('user')
      const u = stored ? JSON.parse(stored) : user
      const redirectPath = getRedirectPath(u)
      console.log('🔄 Auth useEffect: Redirecting to:', redirectPath)
      navigate(redirectPath, {
        replace: true
      })
    }
  }, [isAuthenticated, navigate, user, getRedirectPath])

  // Detect when the hidden Google button is rendered so we can enable the custom button
  useEffect(() => {
    const container = googleBtnContainerRef.current
    if (!container) return

    const checkReady = () => {
      const btn = container.querySelector('[role="button"]') as HTMLElement | null
      if (btn) {
        setGoogleReady(true)
        return true
      }
      return false
    }

    // Immediate check in case it's already rendered
    if (checkReady()) return

    // Observe DOM changes for when Google injects the button
    const observer = new MutationObserver(() => {
      if (checkReady()) {
        observer.disconnect()
      }
    })
    observer.observe(container, { childList: true, subtree: true })

    // Polling fallback in case MutationObserver misses it
    const intervalId = window.setInterval(() => {
      if (checkReady()) {
        window.clearInterval(intervalId)
        observer.disconnect()
      }
    }, 300)

    return () => {
      window.clearInterval(intervalId)
      observer.disconnect()
    }
  }, [])

  const {
    register: registerSignIn,
    handleSubmit: handleSubmitSignIn,
    formState: { errors: signInErrors },
    reset: resetSignIn,
    setError: setSignInError
  } = useForm<SignInForm>({
    defaultValues: { email: '', password: '', remember: true }
  })

  const onSignIn = async (data: SignInForm) => {
    setIsLoading(true)
    const { email, password, remember } = data

    try {
      const { error } = await signIn(email, password, remember ?? true)
      if (error) {
        const message = typeof error === 'string' ? error : 'Sign in failed'

        // Debug: Log the error message
        console.log('Login error message:', message)

        // Check if email needs verification
        if (
          typeof error === 'string' &&
          (error.toLowerCase().includes('verify your email') ||
            error.includes('Please verify your email address before logging in'))
        ) {
          // Store email for verification page and redirect
          localStorage.setItem('pendingVerificationEmail', email)
          toast({
            title: 'Email verification required',
            description: 'Please verify your email address to continue. Redirecting to verification page...'
          })
          navigate('/verify-email', { replace: true })
          return
        }

        // Map specific errors to inline field messages for clarity
        if (typeof error === 'string' && error.toLowerCase().includes('email not registered')) {
          setSignInError('email', {
            type: 'manual',
            message: 'Email not registered. Please sign up.'
          })
        } else if (typeof error === 'string' && error.toLowerCase().includes('invalid credentials')) {
          setSignInError('password', {
            type: 'manual',
            message: 'Invalid email or password'
          })
        }
        toast({
          title: 'Sign in failed',
          description: message,
          variant: 'destructive'
        })
      } else if (error === 'profile_incomplete') {
        toast({
          title: 'Profile Incomplete',
          description: 'Please complete your profile to continue.',
          variant: 'default'
        })
        navigate('/verify-email', { replace: true })
      } else {
        toast({ title: 'Sign in successful', description: 'Welcome back!' })
        resetSignIn()
        const stored = localStorage.getItem('user')
        const u = stored ? JSON.parse(stored) : user
        const redirectPath = getRedirectPath(u)
        console.log('🚀 Regular Sign In: Redirect path:', redirectPath)
        navigate(redirectPath, {
          replace: true
        })
      }
    } catch (err) {
      console.error('Sign in error:', err)
      toast({
        title: 'Sign in failed',
        description: 'An unexpected error occurred. Please try again.',
        variant: 'destructive'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const {
    register: registerSignUp,
    handleSubmit: handleSubmitSignUp,
    formState: { errors: signUpErrors },
    watch
  } = useForm<SignUpForm>()

  const password = watch('password')

  // Password validation function
  const validatePassword = (password: string) => {
    const errors: string[] = []

    if (password.length < 8) {
      errors.push('At least 8 characters')
    }
    if (!/[A-Z]/.test(password)) {
      errors.push('One uppercase letter')
    }
    if (!/[a-z]/.test(password)) {
      errors.push('One lowercase letter')
    }
    if (!/\d/.test(password)) {
      errors.push('One number')
    }
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push('One special character')
    }

    return errors
  }

  const onSignUp = async (data: SignUpForm) => {
    setIsLoading(true)
    try {
      const { email, password, confirmPassword } = data

      // Validate password strength
      const passwordErrors = validatePassword(password)
      if (passwordErrors.length > 0) {
        setIsLoading(false)
        return toast({
          title: 'Password too weak',
          description: `Please ensure your password has: ${passwordErrors.join(', ')}`,
          variant: 'destructive'
        })
      }

      if (password !== confirmPassword) {
        setIsLoading(false)
        return toast({
          title: 'Sign up failed',
          description: 'Passwords do not match',
          variant: 'destructive'
        })
      }
      const { error } = await signUp(email, password)
      if (error) {
        toast({
          title: 'Sign up failed',
          description: typeof error === 'string' ? error : 'Sign up failed',
          variant: 'destructive'
        })
      } else {
        // Store the email for verification page
        localStorage.setItem('pendingVerificationEmail', email)
        // Store the initial signup timestamp for cooldown
        localStorage.setItem('signupTimestamp', Date.now().toString())
        toast({
          title: 'Account created successfully',
          description: 'Verification email sent to your email address. Please check your inbox and verify your account.'
        })
        navigate('/verify-email', { replace: true })
      }
    } catch (err) {
      console.error('Sign up error:', err)
      toast({
        title: 'Sign up failed',
        description: 'An unexpected error occurred. Please try again.',
        variant: 'destructive'
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Google ID token login handler (GoogleLogin component provides ID token)
  const onGoogleSuccess = async (credential?: string | null) => {
    if (!credential) {
      toast({ title: 'Sign in failed', description: 'Missing Google credential', variant: 'destructive' })
      return
    }
    setGoogleLoading(true)
    try {
      const { error, user: googleUser } = await googleSignIn(credential)
      if (error) {
        toast({ title: 'Sign in failed', description: error, variant: 'destructive' })
        return
      }
      if (googleUser) {
        toast({ title: 'Sign in successful', description: 'Welcome back!' })
        const redirectPath = getRedirectPath(googleUser)
        try {
          window.location.href = redirectPath
        } catch (_) {
          window.location.replace(redirectPath)
        }
      }
    } catch (err) {
      console.error('Google ID token sign-in error:', err)
      toast({ title: 'Sign in failed', description: 'An unexpected error occurred', variant: 'destructive' })
    } finally {
      setGoogleLoading(false)
    }
  }

  // Load Google script at runtime if it's missing
  const loadGoogleScript = (): Promise<void> => {
    return new Promise((resolve, reject) => {
      const win = window as unknown as { google?: any }
      if (win.google && win.google.accounts && win.google.accounts.id) {
        resolve()
        return
      }
      const existing = document.querySelector(
        'script[src="https://accounts.google.com/gsi/client"]'
      ) as HTMLScriptElement | null
      if (existing) {
        existing.addEventListener('load', () => resolve())
        existing.addEventListener('error', () => reject(new Error('Failed to load Google script')))
        return
      }
      const script = document.createElement('script')
      script.src = 'https://accounts.google.com/gsi/client'
      script.async = true
      script.defer = true
      script.onload = () => resolve()
      script.onerror = () => reject(new Error('Failed to load Google script'))
      document.head.appendChild(script)
    })
  }

  const programmaticGoogleClick = async () => {
    await loadGoogleScript()
    const win = window as unknown as { google?: any }
    if (!win.google?.accounts?.id) throw new Error('Google API not available')

    // Initialize and render a temporary button, then click it
    win.google.accounts.id.initialize({
      client_id: googleClientId,
      callback: (resp: { credential?: string | null }) => onGoogleSuccess(resp?.credential)
    })
    const temp = document.createElement('div')
    temp.style.position = 'absolute'
    temp.style.left = '-9999px'
    temp.style.top = '0'
    document.body.appendChild(temp)
    try {
      win.google.accounts.id.renderButton(temp, { type: 'standard', theme: 'outline', size: 'large' })
      const btn = temp.querySelector('[role="button"]') as HTMLElement | null
      if (!btn) throw new Error('Google button not rendered')
      btn.click()
    } finally {
      // Clean up a bit later to allow popup to open
      window.setTimeout(() => {
        if (temp && temp.parentNode) temp.parentNode.removeChild(temp)
      }, 4000)
    }
  }

  const handleCustomGoogleClick = async () => {
    if (googleLoading) return
    setGoogleLoading(true)
    try {
      // Prefer the hidden widget if it exists and is ready
      const container = googleBtnContainerRef.current
      const googleButton: HTMLElement | null = container?.querySelector('[role="button"]') as HTMLElement | null
      if (googleReady && googleButton) {
        googleButton.click()
        return
      }

      // Fallback: load and invoke Google sign-in programmatically
      await programmaticGoogleClick()
    } catch (err) {
      console.error('Google sign-in initialization failed:', err)
      toast({ title: 'Sign in failed', description: 'Unable to initialize Google Sign-In.', variant: 'destructive' })
    } finally {
      setGoogleLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const showVerificationMessage = user && !user.emailVerified

  return (
    <div className="w-full h-screen overflow-hidden" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
      <style>{`
            .overflow-y-auto::-webkit-scrollbar { width: 0 !important; background: transparent; }
            .overflow-y-auto::-webkit-scrollbar-thumb { background: transparent; }
            .overflow-hidden::-webkit-scrollbar { width: 0 !important; background: transparent; }
            body::-webkit-scrollbar { width: 0 !important; background: transparent; }
          `}</style>
      <div className="flex w-full h-full">
        {/* Left Side - Form */}
        <div
          className="flex-1 bg-white overflow-y-auto h-screen"
          style={{
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            WebkitOverflowScrolling: 'touch',
            minWidth: '0',
            flex: '1 1 0%'
          }}
        >
          <div className="lg:w-[534px] mx-auto 2xl:mt-[166px] lg:mt-[100px] lg:mb-[115px] mt-20 mb-20 auth-form-container px-4 sm:px-6 lg:px-0 max-w-md lg:max-w-none">
            {/* Logo and Welcome Text Container */}
            <div className="lg:w-[368px] mx-auto flex flex-col items-center text-center lg:gap-[29px] gap-[22px]">
              <div className="flex flex-col items-center">
                <img src="/assets/images/Group.svg" alt="JobTrek Logo" className="h-[35px] w-[36px]" />
                <img src="/assets/images/Group1.svg" alt="JobTrek Logo1" className="h-[16px] w-[83px] mt-2" />
              </div>
              <div className="lg:w-[534px]">
                <h2
                  className={`text-black lg:text-[45px] ${isSignUp ? 'text-[30px]' : 'text-[36px]'} font-bold whitespace-nowrap leading-[1.2] mb-[8px]`}
                >
                  {isSignUp ? 'Register Your Business' : 'Welcome back!'}
                </h2>
                <p className="text-black whitespace-nowrap lg:text-[18px] text-[15px] font-regular">
                  {isSignUp ? 'Create your account to manage your team & jobs.' : 'Please, enter your email & password'}
                </p>
              </div>
            </div>

            {/* Form Container */}
            <div className="w-full lg:mt-[46px] mt-[30px]">
              {!isSignUp ? (
                // Sign In Form
                <form onSubmit={handleSubmitSignIn(onSignIn)} className="">
                  <Input
                    {...registerSignIn('email')}
                    type="email"
                    required
                    placeholder="Email Address"
                    className="w-full h-[50px] lg:mb-[24px] mb-[16px] rounded-[10px] border-[1px] py-[11px] px-[15px] border-[#686D76] text-black text-base font-normal placeholder:text-[#6B7280]"
                  />
                  <Input
                    {...registerSignIn('password')}
                    type="password"
                    required
                    placeholder="Password"
                    className="w-full h-[50px] lg:mb-[27px] mb-[22px] rounded-[10px] border-[1px] py-[11px] px-[15px] border-[#686D76] text-black text-base font-normal placeholder:text-[#6B7280]"
                  />

                  <div className="mb-[46px] flex justify-between items-center w-full px-1">
                    <div className="flex items-center gap-2.5 ml-4">
                      <Checkbox id="remember" className="rounded-[4px] border-2" {...registerSignIn('remember')} />
                      <label htmlFor="remember" className="text-[#6B7280] font-medium lg:text-[16px] text-[15px]">
                        Remember me
                      </label>
                    </div>
                    <a
                      onClick={() => navigate('/forgot-password')}
                      className="text-[#0051FE] lg:text-[16px] text-[15px] font-semibold cursor-pointer hover:underline mr-4"
                    >
                      Forget Password
                    </a>
                  </div>

                  <div className="text-center">
                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="lg:w-[145px] lg:h-[50px] w-[133px] h-[46px] text-[16px] rounded-[10px] font-bold"
                    >
                      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Login
                    </Button>
                    <div className="text-center lg:mt-[27px] mt-[22px]">
                      <span className="text-black lg:text-base text-[15px] font-regular">Don't have an account? </span>
                      <span
                        className="text-[#0051FE] lg:text-base text-[15px] font-medium cursor-pointer"
                        onClick={() => setIsSignUp(true)}
                      >
                        Signup
                      </span>
                    </div>
                  </div>
                </form>
              ) : (
                // Sign Up Form
                <form onSubmit={handleSubmitSignUp(onSignUp)} className="">
                  {/* Email Field */}
                  <div className="lg:mb-[24px] mb-[16px]">
                    <Input
                      {...registerSignUp('email')}
                      type="email"
                      required
                      placeholder="Email Address"
                      className="w-full h-[50px] rounded-[10px] border-[1px] py-[11px] px-[15px] border-[#686D76] text-black text-base font-normal placeholder:text-[#6B7280]"
                    />
                  </div>

                  {/* Password Field */}
                  <div className="lg:mb-[24px] mb-[16px]">
                    <Input
                      {...registerSignUp('password', {
                        required: 'Password is required',
                        validate: (value) => {
                          const errors = validatePassword(value)
                          if (errors.length > 0) {
                            return errors.join(', ')
                          }
                          return true
                        }
                      })}
                      type="password"
                      required
                      placeholder="Create a strong password"
                      className={`w-full h-[50px] rounded-[10px] border-[1px] py-[11px] px-[15px] ${
                        signUpErrors.password ? 'border-red-500' : 'border-[#686D76]'
                      }`}
                    />
                    {signUpErrors.password && (
                      <p className="text-red-500 text-sm mt-2">{signUpErrors.password.message}</p>
                    )}

                    {/* Dynamic Password strength indicator */}
                    {password && password.length > 0 && (
                      <p
                        className={`text-sm mt-2 ${
                          password.length >= 8 &&
                          /[A-Z]/.test(password) &&
                          /[a-z]/.test(password) &&
                          /\d/.test(password) &&
                          /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
                            ? 'text-green-600'
                            : 'text-red-500'
                        }`}
                      >
                        {password.length >= 8 &&
                        /[A-Z]/.test(password) &&
                        /[a-z]/.test(password) &&
                        /\d/.test(password) &&
                        /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
                          ? 'Strong password'
                          : 'Weak password'}
                      </p>
                    )}
                  </div>

                  {/* Confirm Password Field */}
                  <div className="lg:mb-[24px] mb-[16px]">
                    <Input
                      {...registerSignUp('confirmPassword', {
                        required: 'Please confirm your password',
                        validate: (value) => value === password || 'Passwords do not match'
                      })}
                      type="password"
                      required
                      placeholder="Confirm your password"
                      className={`w-full h-[50px] rounded-[10px] border-[1px] py-[11px] px-[15px] ${
                        signUpErrors.confirmPassword ? 'border-red-500' : 'border-[#686D76]'
                      }`}
                    />
                    {signUpErrors.confirmPassword && (
                      <p className="text-red-500 text-sm mt-2">{signUpErrors.confirmPassword.message}</p>
                    )}
                  </div>

                  <div className="lg:mt-[27px] mt-[22px] relative flex items-center gap-2.5">
                    <Checkbox id="terms" className="rounded-[4px] border-2" required />
                    <label htmlFor="terms" className="text-[#6B7280] lg:text-base text-[15px] font-medium">
                      I Agree to the Terms & Conditions
                    </label>
                  </div>

                  <div className="lg:mt-[46px] mt-[30px] text-center">
                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="lg:w-[167px] lg:h-[50px] w-[152px] h-[46px] rounded-[10px] lg:text-base text-[16px] font-bold"
                    >
                      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Create Account
                    </Button>
                    <div className="text-center lg:mt-[27px] mt-[22px]">
                      <span className="text-black lg:text-base text-[15px] font-regular">
                        Already have an account?{' '}
                      </span>
                      <span
                        className="text-[#0051FE] lg:text-base text-[15px] font-medium cursor-pointer"
                        onClick={() => setIsSignUp(false)}
                      >
                        Login
                      </span>
                    </div>
                  </div>
                </form>
              )}

              {/* OR Separator */}
              <div className="relative w-full my-[30px]">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-white px-2 text-[#808080] text-sm">Or</span>
                </div>
              </div>

              {/* Google Sign-In (keep original styling) */}
              <div className="w-full flex justify-center mb-6 lg:mb-0">
                {/* Hidden GoogleLogin button to obtain ID token */}
                <div ref={googleBtnContainerRef} style={{ position: 'absolute', left: '-9999px', top: 0, opacity: 0 }}>
                  <GoogleLogin
                    onSuccess={(response) => onGoogleSuccess(response.credential)}
                    onError={() => {
                      setGoogleLoading(false)
                      toast({ title: 'Sign in failed', description: 'Google sign in failed', variant: 'destructive' })
                    }}
                    useOneTap={false}
                  />
                </div>

                {/* Original button UI */}
                <button
                  onClick={handleCustomGoogleClick}
                  disabled={googleLoading}
                  className="w-full h-[45px] rounded-[10px] border-[1px] border-[#686D76] bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-[#000000] text-[16px] font-semibold transition-colors"
                >
                  {googleLoading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      <svg width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        />
                      </svg>
                      Google
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Image */}
        <div
          className="hidden lg:flex h-screen flex-shrink-0 items-center justify-center bg-white"
          style={{
            width: 'min(621px, max(300px, 33.333vw))',
            minWidth: '300px',
            maxWidth: '621px'
          }}
        >
          <img src="/assets/images/SAVE.png" alt="Large Logo" className="w-full h-full object-cover" />
        </div>
      </div>
    </div>
  )
}

export default Auth
