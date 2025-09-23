import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/hooks/use-toast'
import axios from '@/lib/axios'
import { getPasswordStrengthColor, getPasswordStrengthText, validatePassword } from '@/lib/passwordValidation'
import { ArrowLeft, ChevronLeft, Loader2 } from 'lucide-react'
import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useSearchParams } from 'react-router-dom'

type ResetPasswordForm = {
  newPassword: string
  confirmPassword: string
}

const ResetPassword: React.FC = () => {
  const { toast } = useToast()
  const { signIn, fetchUserProfile } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [isLoading, setIsLoading] = useState(false)
  const [passwordReset, setPasswordReset] = useState(false)
  const [userEmail, setUserEmail] = useState<string>('')

  const token = searchParams.get('token')

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch
  } = useForm<ResetPasswordForm>({
    defaultValues: { newPassword: '', confirmPassword: '' }
  })

  const newPassword = watch('newPassword')
  const passwordValidation = validatePassword(newPassword)

  const onSubmit = async (data: ResetPasswordForm) => {
    if (!token) {
      toast({
        title: 'Invalid reset link',
        description: 'The reset link is missing the required token.',
        variant: 'destructive'
      })
      return
    }

    // Validate password strength
    const { newPassword } = data
    const validation = validatePassword(newPassword)
    if (!validation.isValid) {
      toast({
        title: 'Password too weak',
        description: `Please ensure your password has: ${validation.errors.join(', ')}`,
        variant: 'destructive'
      })
      return
    }

    setIsLoading(true)

    try {
      // First, reset the password
      const response = await axios.post('/auth/new-password', {
        token,
        newPassword
      })

      // Get the user email from the response
      const userEmail = response.data.data?.email || ''
      setUserEmail(userEmail)

      if (!userEmail) {
        toast({
          title: 'Success',
          description: 'Password reset successful, redirecting to login...',
          variant: 'default'
        })
        // Auto redirect to login after 2 seconds
        setTimeout(() => {
          navigate('/auth')
        }, 2000)
        return
      }

      toast({
        title: 'Password reset successful',
        description: 'Your password has been reset successfully. Logging you in...'
      })

      // Automatically sign in the user with their new password
      const { error } = await signIn(userEmail, newPassword)

      if (error) {
        toast({
          title: 'Success',
          description: 'Password reset successful, redirecting to login...',
          variant: 'default'
        })
        // Auto redirect to login after 2 seconds
        setTimeout(() => {
          navigate('/auth')
        }, 2000)
      } else {
        // Refresh user/profile from backend to ensure first/last name are present
        try {
          await fetchUserProfile()
        } catch (_) {}

        toast({
          title: 'Welcome back!',
          description: 'You have been successfully logged in with your new password.'
        })

        const stored = localStorage.getItem('user')
        const u = stored ? JSON.parse(stored) : null
        const redirectPath =
          u?.role === 'contractor' ? '/contractor' : u?.role === 'va_admin' ? '/dashboard/va' : '/dashboard'
        // Force page reload to ensure fresh state
        window.location.href = redirectPath
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to reset password. The link may be expired or invalid.'
      const responseMessage = (error as { response?: { data?: { message?: string } } })?.response?.data?.message
      toast({
        title: 'Reset failed',
        description: responseMessage || errorMessage,
        variant: 'destructive'
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (!token) {
    return (
      <div className="w-screen h-screen overflow-y-auto" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
        <style>{`
            .overflow-y-auto::-webkit-scrollbar { width: 0 !important; background: transparent; }
          `}</style>
        <div className="flex-1 bg-white overflow-y-auto lg:mr-[33%] xl:mr-[621px] flex flex-col items-center pt-[227px] pb-10">
          {/* Main Content */}
          <div className="w-[534px] mx-auto flex flex-col">
            {/* Logo */}
            <div className="w-[368px] mx-auto flex flex-col items-center text-center gap-[29px]">
              <div className="flex flex-col items-center">
                <img src="/assets/images/Group.svg" alt="JobTrek Logo" className="h-[35px] w-[36px]" />
                <img src="/assets/images/Group1.svg" alt="JobTrek Logo1" className="h-[16px] w-[83px] mt-2" />
              </div>
              <div className="w-full">
                <h2 className="text-red-600 text-[45px] font-bold leading-[1.2] whitespace-nowrap text-center mb-[8px]">
                  Invalid Reset Link
                </h2>
                <p className="text-black text-[18px] font-normal text-center">
                  This password reset link is invalid or has expired. Please request a new one from the login page.
                </p>
              </div>
            </div>

            <div className="w-full mt-[46px] flex flex-col items-center">
              <Button
                onClick={() => navigate('/auth')}
                className="w-[167px] h-[50px] bg-[#0051FE] hover:bg-[#0046D9] text-white rounded-[10px] font-bold"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Return to Login
              </Button>
            </div>
          </div>
          {/* Right Side - Logo */}
          <div className="hidden lg:flex fixed top-0 right-0 h-screen w-1/3 xl:w-[621px] image-container items-center justify-center bg-white">
            <img src="/assets/images/SAVE.png" alt="Large Logo" className="w-full h-full object-cover" />
          </div>
        </div>
      </div>
    )
  }

  // if (passwordReset) {
  //   return (
  //     <div className="w-screen h-screen overflow-y-auto" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
  //       <style>{`
  //           .overflow-y-auto::-webkit-scrollbar { width: 0 !important; background: transparent; }
  //         `}</style>
  //       <div className="flex-1 bg-white overflow-y-auto lg:mr-[33%] xl:mr-[621px] flex flex-col items-center pt-[227px] pb-10">
  //         {/* Main Content */}
  //         <div className="w-[534px] mx-auto flex flex-col">
  //           {/* Logo */}
  //           <div className="w-[368px] mx-auto flex flex-col items-center text-center gap-[29px]">
  //             <div className="flex flex-col items-center">
  //               <img src="/assets/images/Group.svg" alt="JobTrek Logo" className="h-[35px] w-[36px]" />
  //               <img src="/assets/images/Group1.svg" alt="JobTrek Logo1" className="h-[16px] w-[83px] mt-2" />
  //             </div>
  //             <div className="w-full">
  //               <h2 className="text-green-600 text-[45px] font-bold leading-[1.2] whitespace-nowrap text-center mb-[8px]">
  //                 Password Reset <br /> Successful
  //               </h2>
  //               <p className="text-black text-[18px] font-normal text-center">
  //                 Your password has been reset. You can now sign in with your new password.
  //               </p>
  //             </div>
  //           </div>

  //           <div className="w-full mt-[46px] flex flex-col items-center">
  //             <Button
  //               onClick={() => navigate('/auth')}
  //               className="w-[167px] h-[50px] bg-[#0051FE] hover:bg-[#0046D9] text-white rounded-[10px] font-bold"
  //             >
  //               Go to Sign In
  //             </Button>
  //           </div>
  //         </div>
  //         {/* Right Side - Logo */}
  //         <div className="hidden lg:flex fixed top-0 right-0 h-screen w-1/3 xl:w-[621px] image-container items-center justify-center bg-white">
  //           <img src="/assets/images/SAVE.png" alt="Large Logo" className="w-full h-full object-cover" />
  //         </div>
  //       </div>
  //     </div>
  //   )
  // }

  return (
    <div className="w-screen h-screen overflow-y-auto" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
      <style>{`
            .overflow-y-auto::-webkit-scrollbar { width: 0 !important; background: transparent; }
          `}</style>
      <div className="flex-1 bg-white overflow-y-auto lg:mr-[33%] xl:mr-[621px] flex flex-col items-center lg:pt-[227px] pt-20 pb-10">
        {/* Main Content */}
        <div className="lg:w-[534px] mx-auto flex flex-col px-4 sm:px-6 lg:px-0">
          {/* Logo */}
          <div className="w-full mx-auto flex flex-col items-center text-center">
            <div className="flex flex-col items-center lg:mb-[29px] mb-[22px]">
              <img src="/assets/images/Group.svg" alt="JobTrek Logo" className="h-[35px] w-[36px]" />
              <img src="/assets/images/Group1.svg" alt="JobTrek Logo1" className="h-[16px] w-[83px] mt-[11px]" />
            </div>
            <div className="w-full">
              <h2 className="text-black text-[36px] lg:text-[45px] font-bold lg:whitespace-nowrap lg:text-left leading-[1.1]">
                Choose a New Password
              </h2>
            </div>
          </div>

          <div className="w-full lg:mt-[46px] mt-[30px]">
            <form onSubmit={handleSubmit(onSubmit)} className="w-full">
              <Input
                id="newPassword"
                {...register('newPassword', {
                  required: 'New password is required',
                  validate: (value) => {
                    const validation = validatePassword(value)
                    if (!validation.isValid) {
                      return validation.errors.join(', ')
                    }
                    return true
                  }
                })}
                type="password"
                placeholder="Create a strong password"
                className={`w-full h-[50px] rounded-[10px] border-[1px] py-[11px] px-[15px] mb-[22px] lg:mb-[24px] ${
                  errors.newPassword ? 'border-red-500' : 'border-[#686D76]'
                }`}
                aria-invalid={!!errors.newPassword}
              />
              {errors.newPassword && <p className="text-xs text-red-500 mt-1 mb-2">{errors.newPassword.message}</p>}

              {/* Password strength indicator */}
              {newPassword && (
                <div className="flex items-center justify-between text-sm mb-6">
                  <span className="text-gray-600">Password strength:</span>
                  <span className={`font-medium ${getPasswordStrengthColor(passwordValidation.strength)}`}>
                    {getPasswordStrengthText(passwordValidation.strength)}
                  </span>
                </div>
              )}

              <Input
                id="confirmPassword"
                {...register('confirmPassword', {
                  required: 'Please confirm your password',
                  validate: (value) => value === newPassword || 'Passwords do not match'
                })}
                type="password"
                placeholder="Confirm Password"
                className="w-full h-[50px] rounded-[10px] border-[1px] py-[11px] px-[15px] border-[#686D76] lg:mb-[46px] mb-[30px]"
                aria-invalid={!!errors.confirmPassword}
              />
              {errors.confirmPassword && (
                <p className="text-xs text-destructive mt-1 mb-[26px]">{errors.confirmPassword.message}</p>
              )}

              <div className="flex flex-col items-center mt-6">
                <Button
                  type="submit"
                  className="lg:w-[167px] lg:h-[50px] w-[152px] h-[46px] bg-[#0051FE] hover:bg-[#0046D9] text-[16px] text-white rounded-[10px] font-bold"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    'Submit Password'
                  )}
                </Button>
              </div>

              <a
                onClick={() => navigate('/auth')}
                className="text-[#0051FE] lg:text-base text-[15px] font-bold cursor-pointer flex items-center justify-center lg:mt-[27px] mt-[22px]"
              >
                <ChevronLeft className="mr-[5px] lg:h-[22px] lg:w-[22px] h-[20px] w-[20px]" />
                Return to Login
              </a>
            </form>
          </div>
        </div>
        {/* Right Side - Logo */}
        <div className="hidden lg:flex fixed top-0 right-0 h-screen w-1/3 xl:w-[621px] image-container items-center justify-center bg-white">
          <img src="/assets/images/SAVE.png" alt="Large Logo" className="w-full h-full object-cover" />
        </div>
      </div>
    </div>
  )
}

export default ResetPassword
