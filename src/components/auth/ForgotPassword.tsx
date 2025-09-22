import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useToast } from '@/hooks/use-toast'
import axios from '@/lib/axios'
import { ChevronLeft, Loader2 } from 'lucide-react'
import React, { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
type ForgotPasswordForm = {
  email: string
}
const ForgotPassword: React.FC = () => {
  const { toast } = useToast()
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submittedEmail, setSubmittedEmail] = useState('')
  // Resend handled via main submit state
  const centerEllipsis = (value: string, maxLength: number = 40): string => {
    if (!value) return ''
    if (value.length <= maxLength) return value
    const visible = maxLength - 3
    const start = Math.ceil(visible / 2)
    const end = Math.floor(visible / 2)
    return `${value.slice(0, start)}...${value.slice(value.length - end)}`
  }
  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    reset
  } = useForm<ForgotPasswordForm>({
    defaultValues: { email: '' }
  })
  const email = useWatch({ control, name: 'email' })
  const onSubmit = async (data: ForgotPasswordForm) => {
    setIsLoading(true)
    const emailToUse = isSuccess ? submittedEmail : data.email
    try {
      await axios.post('/auth/reset-password', { email: emailToUse })
      if (!isSuccess) {
        setSubmittedEmail(emailToUse)
        setIsSuccess(true)
        setError(null)
        reset()
      }
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to send reset link. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  // Resend handled by onSubmit when isSuccess is true
  return (
    <div className="w-screen h-screen overflow-y-auto" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
      <style>{`
            .overflow-y-auto::-webkit-scrollbar { width: 0 !important; background: transparent; }
          `}</style>
      <div className="flex-1 overflow-y-auto lg:mr-[33%] xl:mr-[621px] flex flex-col items-center lg:pt-[227px] pt-20 pb-10">
        {/* Main Content */}
        <div className="lg:w-[534px] mx-auto lg:mt-0 lg:mb-[115px] mt-20 mb-20 forgot-form-container px-4 sm:px-6 lg:px-0 max-w-md lg:max-w-none">
          {/* Logo */}
          <div className="lg:w-[368px] w-full mx-auto flex flex-col items-center text-center lg:gap-[29px] gap-[22px]">
            <div className="flex flex-col items-center">
              <img src="/assets/images/Group.svg" alt="JobTrek Logo" className="h-[35px] w-[36px]" />
              <img src="/assets/images/Group1.svg" alt="JobTrek Logo1" className="h-[16px] w-[83px] mt-2" />
            </div>
            <div className="w-full">
              <h2 className="text-black lg:text-[45px] text-[36px] font-bold leading-[1.2] whitespace-nowrap text-center mb-[8px]">
                Forgot Password?
              </h2>
              <p className="text-black lg:text-[18px] text-[15px] font-regular text-center">
                It’s Okay! Enter your account’s email and we’ll send you a link to reset your password.
              </p>
            </div>
          </div>

          {/* Inside the form - ONLY the form elements */}
          <div className="w-full lg:mt-[46px] mt-[30px]">
            <form onSubmit={handleSubmit(onSubmit)} className="w-full">
              <Input
                id="email"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: 'Enter a valid email'
                  }
                })}
                type="email"
                required
                placeholder="Email Address"
                className="w-full h-[50px] rounded-[10px] border-[1px] py-[11px] px-[15px] border-[#686D76] lg:mb-[46px] mb-[30px]"
                aria-invalid={!!errors.email}
              />
              {errors.email && <p className="text-xs text-destructive mt-1">{errors.email.message}</p>}

              <div className="flex flex-col items-center">
                <Button
                  type="submit"
                  className={`${isSuccess ? 'lg:w-[200px] w-[180px]' : 'lg:w-[167px] w-[152px]'} lg:h-[50px] h-[46px] bg-[#0051FE] hover:bg-[#0046D9] text-white rounded-[10px] font-bold text-[16px]`}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : isSuccess ? (
                    'Resend Reset Link'
                  ) : (
                    'Send Reset Link'
                  )}
                </Button>
              </div>

              <a
                onClick={() => navigate('/auth')}
                className="text-[#0051FE] lg:text-base text-[15px] font-bold cursor-pointer flex items-center justify-center lg:mt-[27px] mt-[22px]"
              >
                <ChevronLeft className="mr-1 w-[20px] h-[20px] lg:w-[22px] lg:h-[22px] " />
                Return to Login
              </a>
            </form>
          </div>

          {/* Outside the form - Success and error messages */}
          {isSuccess && (
            <div className="w-full px-4 fixed bottom-[50px] left-0 right-0 z-20 lg:static lg:mt-[30px]">
              <div className="space-y-4 lg:mt-10 mt-0">
                <div className="p-2 bg-[#02B25F] border rounded-lg flex items-start gap-3 w-full">
                  <img
                    src="/assets/images/Check.svg"
                    alt="Success"
                    className="w-[32px] h-[32px] ml-1 mt-0.5 bg-white rounded-md"
                  />
                  <p className="text-white text-sm font-semibold leading-tight">
                    We sent you an email to{' '}
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="break-all  cursor-help">{centerEllipsis(submittedEmail, 10)}</span>
                        </TooltipTrigger>
                        <TooltipContent side="top">{submittedEmail}</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>{' '}
                    with instructions to reset your password.
                  </p>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="w-full px-4 fixed bottom-[50px] left-0 right-0 z-20 lg:static lg:mt-[46px]">
              <div className="p-2 bg-red-500 border rounded-lg lg:mt-4 flex items-start gap-3 w-full">
                <img
                  src="/assets/images/crosss.png"
                  alt="Error"
                  className="w-[32px] h-[32px] mt-0.5 bg-white rounded-md ml-1"
                />
                <p className="text-white font-semibold text-sm">{error}</p>
              </div>
            </div>
          )}
        </div>
        {/* Right Side - Logo */}
        <div className="hidden lg:flex fixed top-0 right-0 h-screen w-1/3 xl:w-[621px] image-container items-center justify-center bg-white">
          <img src="/assets/images/SAVE.png" alt="Large Logo" className="w-full h-full object-cover" />
        </div>
      </div>
    </div>
  )
}
export default ForgotPassword
