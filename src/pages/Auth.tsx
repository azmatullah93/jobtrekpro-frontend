import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/hooks/use-toast'
import { GoogleLogin } from '@react-oauth/google'
import { Loader2 } from 'lucide-react'
import React, { useEffect, useState } from 'react'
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
        if (typeof error === 'string' && 
            (error.toLowerCase().includes('verify your email') || 
             error.includes('Please verify your email address before logging in'))) {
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const showVerificationMessage = user && !user.emailVerified

  return (
    <div className="w-screen h-screen overflow-y-auto" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
      <style>{`
            .overflow-y-auto::-webkit-scrollbar { width: 0 !important; background: transparent; }
          `}</style>
      <div className="flex w-full min-h-full">
        {/* Left Side - Form */}
        <div className="flex-1 bg-white overflow-y-auto lg:mr-[33%] xl:mr-[621px]">
          <div className="w-[534px] mx-auto mt-[166px] mb-[115px] auth-form-container">
            {/* Logo and Welcome Text Container */}
            <div className="w-[368px] mx-auto flex flex-col items-center text-center gap-[29px] ">
              <div className="flex flex-col items-center">
                <img src="/assets/images/Group.svg" alt="JobTrek Logo" className="h-[35px] w-[36px]" />
                <img src="/assets/images/Group1.svg" alt="JobTrek Logo1" className="h-[16px] w-[83px] mt-2" />
              </div>
              <div className="w-[534px]">
                <h2 className="text-black text-[45px] font-bold whitespace-nowrap leading-[1.2] mb-[8px]  ">
                  {isSignUp ? 'Register Your Business' : 'Welcome back!'}
                </h2>
                <p className="text-black whitespace-nowrap text-[18px] font-normal">
                  {isSignUp ? 'Create your account to manage your team & jobs.' : 'Please, enter your email & password'}
                </p>
              </div>
            </div>

            {/* Form Container */}
            <div className="w-full mt-[46px]">
              {!isSignUp ? (
                // Sign In Form
                <form onSubmit={handleSubmitSignIn(onSignIn)}>
                  <Input
                    {...registerSignIn('email')}
                    type="email"
                    required
                    placeholder="Email Address"
                    className="w-full h-[50px] mb-[24px] rounded-[10px] border-[1px] py-[11px] px-[15px] border-[#686D76] text-black text-base font-normal placeholder:text-[#6B7280]"
                  />
                  <Input
                    {...registerSignIn('password')}
                    type="password"
                    required
                    placeholder="Password"
                    className="w-full h-[50px] mb-[27px] rounded-[10px] border-[1px] py-[11px] px-[15px] border-[#686D76] text-black text-base font-normal placeholder:text-[#6B7280]"
                  />

                  <div className="mb-[46px] flex justify-between items-center w-full">
                    <div className="flex items-center gap-2.5 ml-4">
                      <Checkbox id="remember" className="rounded-[4px] border-2" {...registerSignIn('remember')} />
                      <label htmlFor="remember" className="text-[#6B7280] font-medium">
                        Remember me
                      </label>
                    </div>
                    <a
                      onClick={() => navigate('/forgot-password')}
                      className="text-[#0051FE] text-[16px] font-semibold cursor-pointer hover:underline mr-4"
                    >
                      Forget Password
                    </a>
                  </div>

                  <div className="text-center">
                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="w-[145px] h-[50px] rounded-[10px] text-base font-bold"
                    >
                      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Login
                    </Button>
                    <div className="text-center mt-[27px]">
                      <span className="text-black text-base font-medium">Don't have an account? </span>
                      <span
                        className="text-[#0051FE] text-base font-semibold cursor-pointer"
                        onClick={() => setIsSignUp(true)}
                      >
                        Signup
                      </span>
                    </div>
                  </div>
                </form>
              ) : (
                // Sign Up Form
                <form onSubmit={handleSubmitSignUp(onSignUp)} className="space-y-[24px]">
                  <Input
                    {...registerSignUp('email')}
                    type="email"
                    required
                    placeholder="Email Address"
                    className="w-full h-[50px] rounded-[10px] border-[1px] py-[11px] px-[15px] border-[#686D76] text-black text-base font-normal placeholder:text-[#6B7280]"
                  />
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
                    className={`w-full h-[50px] rounded-[10px] border-[1px] py-[11px] px-[15px] ${signUpErrors.password ? 'border-red-500' : 'border-[#686D76]'
                      }`}
                  />
                  {signUpErrors.password && (
                    <p className="text-red-500 text-sm mt-1">{signUpErrors.password.message}</p>
                  )}

                  {/* Password strength indicator */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Password strength:</span>
                      <span className={`font-medium ${password && password.length >= 8 &&
                        /[A-Z]/.test(password) &&
                        /[a-z]/.test(password) &&
                        /\d/.test(password) &&
                        /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
                        ? 'text-green-600'
                        : password && password.length > 0
                          ? 'text-yellow-600'
                          : 'text-gray-400'
                        }`}>
                        {password && password.length >= 8 &&
                          /[A-Z]/.test(password) &&
                          /[a-z]/.test(password) &&
                          /\d/.test(password) &&
                          /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
                          ? 'Strong'
                          : password && password.length > 0
                            ? 'Weak'
                            : 'Enter password'
                        }
                      </span>
                    </div>


                  </div>
                  <Input
                    {...registerSignUp('confirmPassword', {
                      required: 'Please confirm your password',
                      validate: (value) => value === password || 'Passwords do not match'
                    })}
                    type="password"
                    required
                    placeholder="Confirm your password"
                    className={`w-full h-[50px] rounded-[10px] border-[1px] py-[11px] px-[15px] ${signUpErrors.confirmPassword ? 'border-red-500' : 'border-[#686D76]'
                      }`}
                  />
                  {signUpErrors.confirmPassword && (
                    <p className="text-red-500 text-sm mt-1">{signUpErrors.confirmPassword.message}</p>
                  )}

                  <div className="mt-[27px] relative flex items-center gap-2.5">
                    <Checkbox id="terms" className="rounded-[4px] border-2" required />
                    <label htmlFor="terms" className="text-[#6B7280] text-base font-medium">
                      I Agree to the Terms & Conditions
                    </label>
                  </div>

                  <div className="mt-[46px] text-center">
                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="w-[167px] h-[50px] rounded-[10px] text-base font-bold"
                    >
                      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Create Account
                    </Button>
                    <div className="text-center mt-[27px]">
                      <span className="text-black text-base font-medium">Already have an account? </span>
                      <span
                        className="text-[#0051FE] text-base font-semibold cursor-pointer"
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

              {/* Google Sign-In (visible component) */}
              <div className="w-[534px] flex flex-col items-center">
                <GoogleLogin
                  onSuccess={async (credentialResponse) => {
                    if (credentialResponse.credential) {
                      try {
                        console.log('🔐 Google OAuth: Credential received, calling context function')
                        const { error, user: googleUser } = await googleSignIn(credentialResponse.credential)

                        if (error) {
                          toast({
                            title: 'Sign in failed',
                            description: error,
                            variant: 'destructive'
                          })
                        } else if (googleUser) {
                          toast({ title: 'Sign in successful', description: 'Welcome back!' })
                          const redirectPath = getRedirectPath(googleUser)
                          try {
                            window.location.href = redirectPath
                          } catch (navError) {
                            window.location.replace(redirectPath)
                          }
                        }
                      } catch (error) {
                        console.error('Google OAuth error:', error)
                        toast({ title: 'Sign in failed', description: 'An unexpected error occurred', variant: 'destructive' })
                      }
                    }
                  }}
                  onError={() => {
                    console.error('Google OAuth Error: Authentication failed')
                    toast({ title: 'Sign in failed', description: 'Google sign in failed - check console for details', variant: 'destructive' })
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Image */}
        <div className="hidden lg:flex fixed top-0 right-0 h-screen w-1/3 xl:w-[621px] image-container items-center justify-center bg-white">
          <img src="/assets/images/SAVE.png" alt="Large Logo" className="w-full h-full object-cover" />
        </div>
      </div>
    </div>
  )
}

export default Auth
