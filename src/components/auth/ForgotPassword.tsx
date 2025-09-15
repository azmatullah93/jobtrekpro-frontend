import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
  const [resending, setResending] = useState(false)
  const [resendSuccess, setResendSuccess] = useState(false)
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
    const { email } = data
    try {
      const response = await axios.post('/auth/reset-password', { email })
      setSubmittedEmail(email)
      setIsSuccess(true)
      setError(null)
      setResendSuccess(false)
      reset()
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to send reset link. Please try again.')
      setIsSuccess(false)
    } finally {
      setIsLoading(false)
    }
  }

  const resendResetEmail = async () => {
    if (!submittedEmail) {
      toast({
        title: 'Error',
        description: 'No email address found',
        variant: 'destructive'
      })
      return
    }

    setResending(true)
    try {
      const response = await axios.post('/auth/reset-password', {
        email: submittedEmail
      })

      if (response.data.success) {
        setResendSuccess(true)
        toast({
          title: 'Reset email sent',
          description: 'Password reset email sent successfully. Please check your inbox.'
        })
      }
    } catch (error: any) {
      console.error('Resend reset email error:', error)
      const errorMessage = error.response?.data?.message || 'Failed to resend reset email'
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive'
      })
    } finally {
      setResending(false)
    }
  }
  return (
    <div className="w-screen h-screen overflow-y-auto" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
      <style>{`
            .overflow-y-auto::-webkit-scrollbar { width: 0 !important; background: transparent; }
          `}</style>
      <div className="flex-1 bg-white overflow-y-auto lg:mr-[33%] xl:mr-[621px] flex flex-col items-center pt-[227px] pb-10">
        {/* Main Content */}
        <div className="w-[534px] mx-auto flex flex-col forgot-form-container ">
          {/* Logo */}
          <div className="w-[368px] mx-auto flex flex-col items-center text-center gap-[29px]">
            <div className="flex flex-col items-center">
              <img src="/assets/images/Group.svg" alt="JobTrek Logo" className="h-[35px] w-[36px]" />
              <img src="/assets/images/Group1.svg" alt="JobTrek Logo1" className="h-[16px] w-[83px] mt-2" />
            </div>
            <div className="w-full">
              <h2 className="text-black text-[45px] font-bold leading-[1.2] whitespace-nowrap text-center mb-[8px]">
                Forgot Password?
              </h2>
              <p className="text-black text-[18px] font-normal text-center">
                Enter your account's email and we'll send you a link to reset your password.
              </p>
            </div>
          </div>

          <div className="w-full mt-[46px]">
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
                className="w-full h-[50px] rounded-[10px] border-[1px] py-[11px] px-[15px] border-[#686D76] mb-[46px]"
                aria-invalid={!!errors.email}
              />
              {errors.email && <p className="text-xs text-destructive mt-1">{errors.email.message}</p>}

              <div className="flex flex-col items-center">
                <Button
                  type="submit"
                  className="w-[167px] h-[50px] bg-[#0051FE] hover:bg-[#0046D9] text-white rounded-[10px] font-bold"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    'Send Reset Link'
                  )}
                </Button>
              </div>

              <a
                onClick={() => navigate('/auth')}
                className="text-[#0051FE] text-base font-bold cursor-pointer flex items-center justify-center mt-[27px]"
              >
                <ChevronLeft className="mr-1" />
                Return to Login
              </a>

              {isSuccess ? (
                <div className="space-y-4 mt-4">
                  <div className="p-3 bg-[#02B25F] border rounded-lg flex items-start gap-3 w-[90%] ml-5">
                    <img src="/assets/images/Check.svg" alt="Success" className="w-10 h-10 mt-0.5 bg-white rounded-md" />
                    <p className="text-white text-sm">
                      We sent you an email to <span className="font-semibold">{submittedEmail}</span> with instructions to
                      reset your password.
                    </p>
                  </div>
                  
                  {resendSuccess && (
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg w-[90%] ml-5">
                      <p className="text-sm text-green-800">
                        ✅ Password reset email sent successfully! Please check your email.
                      </p>
                    </div>
                  )}
                  
                  <div className="flex flex-col items-center space-y-3">
                    <Button
                      onClick={resendResetEmail}
                      disabled={resending}
                      variant="outline"
                      className="w-[200px] h-[40px] border-[#0051FE] text-[#0051FE] hover:bg-[#0051FE] hover:text-white"
                    >
                      {resending ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        'Resend Reset Email'
                      )}
                    </Button>
                  </div>
                </div>
              ) : (
                error && (
                  <div className="p-3 bg-red-500 border rounded-lg mt-4 flex items-start gap-3 w-[90%] ml-5">
                    <img src="/assets/images/cross.png" alt="Error" className="w-10 h-10 mt-0.5 bg-white rounded-md" />
                    <p className="text-white text-sm">{error}</p>
                  </div>
                )
              )}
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
export default ForgotPassword
