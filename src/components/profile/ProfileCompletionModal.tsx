import PaymentMethodSetup from '@/components/payment/PaymentMethodSetup'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/hooks/use-toast'
import { ChevronRight, Loader2, X } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'

interface ProfileCompletionData {
    firstName: string
    lastName: string
    businessName: string
    companySize: string
    website?: string
    businessAddress?: string
    businessEmail?: string
    businessPhone?: string
    businessDescription?: string
    industry: string[]
    licenseNumber?: string
    taxId?: string
    logoUrl?: string
    phone?: string
}

interface ProfileCompletionModalProps {
    open: boolean
    onComplete: () => void
    missingFields: string[]
    currentProfile: {
        firstName?: string
        lastName?: string
        businessName?: string
        company_size?: string
        website?: string
        phone?: string
        [key: string]: unknown
    }
}

const COUNTRIES = [
    { value: 'US', label: 'United States' },
    { value: 'CA', label: 'Canada' },
    { value: 'GB', label: 'United Kingdom' },
    { value: 'AU', label: 'Australia' },
    { value: 'DE', label: 'Germany' }
    // Add more countries as needed
]
const COMPANY_SIZES = [
    { value: 'Owner Operator', label: 'Owner Operator' },
    { value: '2 - 5 employees', label: '2 - 5 employees' },
    { value: '6 - 10 employees', label: '6 - 10 employees' },
    { value: '11+ employess', label: '11+ employees' }
]

const INDUSTRIES = [
    { value: 'Air Duct Cleaning', label: 'Air Duct Cleaning' },
    { value: 'Appliances', label: 'Appliances' },
    { value: 'Automotive', label: 'Automotive' },
    { value: 'Carpet Cleaning', label: 'Carpet Cleaning' },
    { value: 'Electrical', label: 'Electrical' },
    { value: 'Garage', label: 'Garage' },
    { value: 'General Contractor', label: 'General Contractor' },
    { value: 'Handyman', label: 'Handyman' },
    { value: 'Heating & Air Conditioning', label: 'Heating & Air Conditioning' },
    { value: 'Home Cleaning', label: 'Home Cleaning' },
    { value: 'Landscaping & Lawn', label: 'Landscaping & Lawn' },
    { value: 'Pest Control', label: 'Pest Control' },
    { value: 'Plumbing', label: 'Plumbing' },
    { value: 'Window & Exterior Cleaning', label: 'Window & Exterior Cleaning' },
    { value: 'Other', label: 'Other' }
]

const ProfileCompletionModal: React.FC<ProfileCompletionModalProps> = ({
    open,
    onComplete,
    missingFields,
    currentProfile
}) => {
    const { toast } = useToast()
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [businessLogoPreview, setBusinessLogoPreview] = useState<string | null>(null)
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
    const [isUploadingLogo, setIsUploadingLogo] = useState(false)
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)
    const [currentStep, setCurrentStep] = useState(0)
    const [pendingLogoFile, setPendingLogoFile] = useState<File | null>(null)
    const [pendingAvatarFile, setPendingAvatarFile] = useState<File | null>(null)
    const [selectedIndustries, setSelectedIndustries] = useState<string[]>([])
    const [paymentMethodAdded, setPaymentMethodAdded] = useState(false)
    const [canCompleteOnboarding, setCanCompleteOnboarding] = useState(false)
    const [isProcessingPayment, setIsProcessingPayment] = useState(false)
    const [hasAttemptedValidation, setHasAttemptedValidation] = useState(false)
    const addPaymentMethodRef = useRef<(() => Promise<void>) | null>(null)
    const steps = ['Business Information', 'Personal Information', 'Payment Information']

    const {
        register,
        handleSubmit,
        control,
        trigger,
        setValue,
        formState: { errors }
    } = useForm<ProfileCompletionData>({
        mode: 'onChange',
        reValidateMode: 'onChange',
        defaultValues: {
            firstName: (currentProfile?.firstName as string) || '',
            lastName: (currentProfile?.lastName as string) || '',
            businessName: (currentProfile?.businessName as string) || '',
            companySize: (currentProfile?.company_size as string) || '',
            website: (currentProfile?.website as string) || '',
            phone: (currentProfile?.phone as string) || '',
            industry: (currentProfile?.industry as string) ? [currentProfile?.industry as string] : []
        }
    })

    const { user } = useAuth()

    useEffect(() => {
        if (open && user?.picture && !avatarPreview) {
            setAvatarPreview(user.picture)
        }
    }, [open, user, avatarPreview])

    // Sync selectedIndustries with form data
    useEffect(() => {
        const currentIndustry = currentProfile?.industry as string
        if (currentIndustry) {
            setSelectedIndustries([currentIndustry])
        }
    }, [currentProfile?.industry])

    const onSubmit = async (data: ProfileCompletionData) => {
        // FORM SUBMISSION COMMENTED OUT - ONBOARDING SKIPPED FOR NOW
        // TODO: Re-enable form submission by uncommenting the code below
        /*
    setIsSubmitting(true)
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        throw new Error('No authentication token found')
      }

      // Validate that at least one industry is selected
      if (selectedIndustries.length === 0) {
        toast({
          title: 'Validation Error',
          description: 'Please select at least one industry',
          variant: 'destructive'
        })
        setIsSubmitting(false)
        return
      }

      // If we're on the payment step and skip is not checked, add payment method first
      if (currentStep === 2 && !canCompleteOnboarding) {
        toast({
          title: 'Payment Required',
          description: 'Please add a payment method or skip to continue',
          variant: 'destructive'
        })
        setIsSubmitting(false)
        return
      }

      // If we're on the payment step and can complete (card is complete or skip is checked),
      // we need to add the payment method if card is complete
      if (currentStep === 2 && canCompleteOnboarding && !paymentMethodAdded) {
        // This means the user has entered card details but hasn't skipped
        // We need to add the payment method first
        await handleAddPaymentMethod()
        if (!paymentMethodAdded) {
          setIsSubmitting(false)
          return
        }
      }

      const emptyToNull = (value: string | undefined) => {
        return value === '' ? null : value || null
      }

      // Upload any selected images now (deferred until save)
      if (pendingLogoFile) {
        const logoForm = new FormData()
        logoForm.append('logo', pendingLogoFile)
        await axios.post('/profile/upload-logo', logoForm, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        })
      }
      if (pendingAvatarFile) {
        const avatarForm = new FormData()
        avatarForm.append('avatar', pendingAvatarFile)
        await axios.post('/profile/upload-avatar', avatarForm, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        })
      }

      const response = await axios.put(
        '/profile/',
        {
          first_name: data.firstName,
          last_name: data.lastName,
          full_name: `${data.firstName} ${data.lastName}`,
          business_name: data.businessName,
          company_size: data.companySize,
          website: emptyToNull(data.website),
          phone: emptyToNull(data.phone),
          business_address: emptyToNull(data.businessAddress),
          business_email: emptyToNull(data.businessEmail),
          business_phone: emptyToNull(data.businessPhone),
          business_description: emptyToNull(data.businessDescription),
          industry: selectedIndustries.join(', '),
          license_number: emptyToNull(data.licenseNumber),
          tax_id: emptyToNull(data.taxId)
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      )

      if (response.data.success) {
        // Update local storage with new user data
        const storedUser = localStorage.getItem('user')
        if (storedUser) {
          const userData = JSON.parse(storedUser)
          const updatedUser = {
            ...userData,
            firstName: data.firstName,
            lastName: data.lastName,
            businessName: data.businessName,
            phone: data.phone,
            companySize: data.companySize,
            industry: selectedIndustries.join(', '),
            website: data.website || null
          }
          localStorage.setItem('user', JSON.stringify(updatedUser))

          // Redirect to appropriate dashboard based on role
          const redirectPath = userData.role === 'contractor' ? '/contractor' : '/dashboard'

          toast({
            title: 'Profile Updated',
            description: 'Your profile has been completed successfully! Redirecting to dashboard...',
            variant: 'default'
          })

          // Clean up and redirect
          setPendingLogoFile(null)
          setPendingAvatarFile(null)

          // Use window.location to force a full page reload with the new state
          setTimeout(() => {
            window.location.href = redirectPath
          }, 1500)
        }
      }
    } catch (error: unknown) {
      console.error('Profile update error:', error)
      const axiosErr = error as { response?: { data?: { message?: string } } }
      const errorMessage = axiosErr?.response?.data?.message || 'Failed to update profile'
      toast({
        title: 'Update Failed',
        description: errorMessage,
        variant: 'destructive'
      })
    } finally {
      setIsSubmitting(false)
    }
    */

        // Show success message without actually submitting
        toast({
            title: 'Form Filled',
            description: 'Onboarding form completed! (Submission disabled for demo)',
            variant: 'default'
        })
    }

    const handleNext = async () => {
        setHasAttemptedValidation(true)
        let fieldsToValidate: (keyof ProfileCompletionData)[] = []

        if (currentStep === 0) {
            fieldsToValidate = ['businessName', 'businessEmail', 'businessPhone', 'companySize']
            // Validate industry separately since it's now an array
            if (selectedIndustries.length === 0) {
                return
            }
        } else if (currentStep === 1) {
            fieldsToValidate = ['firstName', 'lastName']
        } else if (currentStep === 2) {
            // For payment step, allow skipping or adding payment method
            // The payment step is optional, so we can proceed regardless
            // The user can add payment method later if they skipped
        }

        if (fieldsToValidate.length > 0) {
            const isValid = await trigger(fieldsToValidate)
            if (!isValid) return
        }

        if (currentStep < steps.length - 1) {
            setCurrentStep(currentStep + 1)
            setHasAttemptedValidation(false) // Reset validation state for next step
        }
    }

    const handleBusinessLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        try {
            const reader = new FileReader()
            reader.onloadend = () => setBusinessLogoPreview(reader.result as string)
            reader.readAsDataURL(file)
            setPendingLogoFile(file)
            // toast({ title: "Logo selected" });
        } catch (_) {
            // File reading error - silently handled
        }
    }

    const handleRemoveBusinessLogo = () => {
        setBusinessLogoPreview(null)
        setPendingLogoFile(null)
        const fileInput = document.getElementById('business-logo-upload') as HTMLInputElement
        if (fileInput) fileInput.value = ''
    }

    const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        try {
            const reader = new FileReader()
            reader.onloadend = () => setAvatarPreview(reader.result as string)
            reader.readAsDataURL(file)
            setPendingAvatarFile(file)
            // toast({ title: "Avatar selected" });
        } catch (_) {
            // File reading error - silently handled
        }
    }

    const handleRemoveAvatar = () => {
        setAvatarPreview(null)
        setPendingAvatarFile(null)
        const fileInput = document.getElementById('avatar-upload') as HTMLInputElement
        if (fileInput) fileInput.value = ''
    }

    const handleAddIndustry = (industry: string) => {
        if (!selectedIndustries.includes(industry)) {
            const newIndustries = [...selectedIndustries, industry]
            setSelectedIndustries(newIndustries)
            setValue('industry', newIndustries)
            // Reset validation state when user makes a change
            if (hasAttemptedValidation && newIndustries.length > 0) {
                setHasAttemptedValidation(false)
            }
        }
    }

    const handleRemoveIndustry = (industry: string) => {
        const newIndustries = selectedIndustries.filter((i) => i !== industry)
        setSelectedIndustries(newIndustries)
        setValue('industry', newIndustries)
        // Reset validation state when user makes a change
        if (hasAttemptedValidation && newIndustries.length === 0) {
            setHasAttemptedValidation(false)
        }
    }

    const handlePaymentMethodSuccess = (message: string) => {
        setPaymentMethodAdded(true)
        toast({
            title: 'Success',
            description: message,
            variant: 'default'
        })
    }

    const handlePaymentMethodError = (message: string) => {
        toast({
            title: 'Payment Error',
            description: message,
            variant: 'destructive'
        })
    }

    const handlePaymentMethodSkip = () => {
        setPaymentMethodAdded(true)
        setCanCompleteOnboarding(true)
        toast({
            title: 'Payment Skipped',
            description: 'You can add a payment method later in your account settings.',
            variant: 'default'
        })
    }

    const handlePaymentStateChange = (canComplete: boolean) => {
        setCanCompleteOnboarding(canComplete)
    }

    const handleAddPaymentMethod = async () => {
        if (addPaymentMethodRef.current) {
            setIsProcessingPayment(true)
            try {
                await addPaymentMethodRef.current()
            } catch (error) {
                console.error('Payment method addition failed:', error)
            } finally {
                setIsProcessingPayment(false)
            }
        }
    }

    const isFieldMissing = (fieldName: string) => {
        const fieldMapping: Record<string, string> = {
            firstName: 'first_name',
            lastName: 'last_name',
            businessName: 'business_name',
            businessEmail: 'business_email',
            businessPhone: 'business_phone',
            companySize: 'company_size',
            industry: 'industry'
        }

        return missingFields.includes(fieldMapping[fieldName])
    }

    return (
        <div className="fixed inset-0 flex min-h-screen overflow-y-auto bg-white">
            {/* Left side - Form content with scrollable container */}
            <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] px-4 py-5 sm:px-6 md:px-8 md:py-0">
                <div className="flex items-center justify-center min-h-full py-8">
                    <div className="w-full max-w-[534px] mx-auto px-0 py-6 md:px-0">
                        {/* Logo */}
                        <div className="flex flex-col items-center xl:mb-[29px] mb-[22px]">
                            <img src="/assets/images/Group.svg" alt="JobTrek Logo" className="h-[35px] w-[36.36px]" />
                            <img
                                src="/assets/images/Group1.svg"
                                alt="JobTrek Logo1"
                                className="h-[16px] w-[83px] mt-[11px]"
                            />
                        </div>

                        {/* Header */}
                        <div className="xl:mb-[46px] mb-[30px]">
                            <h1 className="text-center items-center justify-center text-black xl:text-[45px] text-[36px] font-bold leading-[49.95px]">
                                Onboarding Form
                            </h1>
                        </div>

                        {/* Steps Indicator */}
                        <div className="xl:mb-[46px] mb-[30px]">
                            <div className="flex justify-center">
                                <div className="flex flex-col items-center">
                                    {/* Colored background div - same width as three lines (223px * 3 = 669px) */}
                                    <div className="w-full max-w-[720px] xl:h-[48px] h-[36px] bg-[#F6F7F9]"></div>

                                    {/* Step indicator lines and labels */}
                                    <div className="flex items-start space-x-1 w-full max-w-[720px]">
                                        {steps.map((step, index) => (
                                            <div key={index} className="flex flex-col items-center flex-1">
                                                {/* Step indicator line */}
                                                <div
                                                    className={`w-full xl:w-[237px] xl:h-[8px] h-[6px] ${index === currentStep ? 'bg-[#0051FE]' : 'bg-[#E0EAFE]'}`}
                                                ></div>
                                                {/* Step label */}
                                                <span className="xl:text-[16px] text-xs mt-2 text-center font-semibold text-black px-1">
                                                    <span className="xl:inline block">Step {index + 1} -</span>
                                                    <span className="xl:inline block">{step}</span>
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Form Content - No internal scrollbar */}
                        <div className="space-y-4">
                            {/* Step 1: Business Information */}
                            {currentStep === 0 && (
                                <div>
                                    <h2 className="xl:text-2xl text-xl font-semibold text-[#000000] mb-[24px]">
                                        Business Information
                                    </h2>

                                    {/* Business Profile */}
                                    <div className="xl:space-y-[24px] space-y-[16px]">
                                        <div>
                                            <Label className="justify-start text-black text-sm font-semibold">
                                                Business Profile
                                            </Label>
                                            <div className="flex items-center gap-4 mt-5">
                                                <div className="relative">
                                                    <label
                                                        htmlFor="business-logo-upload"
                                                        className="flex flex-col items-center justify-center w-[84px] h-[84px] border-2  rounded-full cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors"
                                                    >
                                                        {isUploadingLogo ? (
                                                            <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
                                                        ) : businessLogoPreview ? (
                                                            <img
                                                                src={businessLogoPreview}
                                                                alt="Logo preview"
                                                                className="w-full h-full object-cover rounded-full"
                                                            />
                                                        ) : (
                                                            <div className="flex flex-col items-center justify-center w-full h-full">
                                                                <div className="w-full h-full bg-[#FABE15] rounded-full flex items-center justify-center">
                                                                    <span className="text-black text-[48px] font-semibold">
                                                                        H
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        )}
                                                        <input
                                                            id="business-logo-upload"
                                                            type="file"
                                                            accept="image/*"
                                                            className="hidden"
                                                            onChange={handleBusinessLogoChange}
                                                        />
                                                    </label>
                                                    {businessLogoPreview && (
                                                        <button
                                                            type="button"
                                                            onClick={handleRemoveBusinessLogo}
                                                            className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5"
                                                            aria-label="Remove logo"
                                                        >
                                                            <X className="w-3 h-3" />
                                                        </button>
                                                    )}
                                                </div>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    className="w-[139px] h-[41px] rounded-[8px] bg-[#DFE9FF] border-[#0051FE] border-[1px]"
                                                    onClick={() =>
                                                        document.getElementById('business-logo-upload')?.click()
                                                    }
                                                >
                                                    Upload Image
                                                </Button>
                                            </div>
                                        </div>

                                        <div>
                                            <Input
                                                {...register('businessName', {
                                                    required: 'Business name is required',
                                                    onChange: (e) => {
                                                        const value = e.target.value
                                                        // Allow only letters, spaces, hyphens, and apostrophes
                                                        const filteredValue = value.replace(/[^a-zA-Z\s'-]/g, '')
                                                        e.target.value = filteredValue
                                                    }
                                                })}
                                                placeholder="Business Name"
                                                className="w-full h-[50px] mb-1 rounded-[10px] border-[#686D76] border-[1px] py-11px px-15px justify-start text-black text-base font-normal placeholder:text-[#686D76]"
                                            />
                                            {errors.businessName && (
                                                <p className="text-sm text-red-500 mb-5">
                                                    {errors.businessName.message}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <Input
                                                {...register('businessEmail', {
                                                    required: 'Business email is required',
                                                    pattern: {
                                                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                                        message: 'Invalid email address'
                                                    }
                                                })}
                                                placeholder="Business Email"
                                                className="w-full h-[50px] mb-1 rounded-[10px] border-[#686D76] border-[1px] py-11px px-15px justify-start text-black text-base font-normal placeholder:text-[#686D76]"
                                            />
                                            {errors.businessEmail && (
                                                <p className="text-sm text-red-500 mb-5">
                                                    {errors.businessEmail.message}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <Input
                                                {...register('businessPhone', {
                                                    required: 'Business phone is required',
                                                    onChange: (e) => {
                                                        const value = e.target.value
                                                        // Allow only numbers, +, -, (, ), and spaces
                                                        const filteredValue = value.replace(/[^0-9+()\- ]/g, '')
                                                        e.target.value = filteredValue
                                                    }
                                                })}
                                                type="tel"
                                                placeholder="+1 (555) 123-4567"
                                                className="w-full h-[50px] mb-1 rounded-[10px] border-[#686D76] border-[1px] py-11px px-15px justify-start text-black text-base font-normal placeholder:text-[#686D76]"
                                            />
                                            {errors.businessPhone && (
                                                <p className="text-sm text-red-500 mb-5">
                                                    {errors.businessPhone.message}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <div className="space-y-2">
                                                {/* Selected Industries Display */}
                                                {selectedIndustries.length > 0 && (
                                                    <div className="flex flex-wrap gap-2 mb-2">
                                                        {selectedIndustries.map((industry) => (
                                                            <div
                                                                key={industry}
                                                                className="flex items-center gap-1 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                                                            >
                                                                <span>{industry}</span>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleRemoveIndustry(industry)}
                                                                    className="ml-1 text-blue-600 hover:text-blue-800"
                                                                >
                                                                    <X className="w-3 h-3" />
                                                                </button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                {/* Industry Selection Dropdown */}
                                                <Select onValueChange={handleAddIndustry}>
                                                    <SelectTrigger className="w-full h-12 mb-1 [&>svg]:text-[#0051FE] rounded-[10px] placeholder:text-[#686D76] border-[#686D76] border-[1px] py-11px px-15px text-black text-base font-regular">
                                                        <SelectValue placeholder="Select Industry / Service Type" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {INDUSTRIES.filter(
                                                            (industry) => !selectedIndustries.includes(industry.value)
                                                        ).map((industry) => (
                                                            <SelectItem key={industry.value} value={industry.value}>
                                                                {industry.label}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>

                                                {selectedIndustries.length === 0 && hasAttemptedValidation && (
                                                    <p className="text-sm text-red-500 mb-5">
                                                        Please select at least one industry
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div>
                                            <Controller
                                                name="companySize"
                                                control={control}
                                                rules={{ required: 'Company size is required' }}
                                                render={({ field }) => (
                                                    <Select value={field.value} onValueChange={field.onChange}>
                                                        <SelectTrigger className="w-full h-12 mb-1 [&>svg]:text-[#0051FE] rounded-[10px] placeholder:text-[#686D76] border-[#686D76] border-[1px] py-11px px-15px  text-black text-base font-regular">
                                                            <SelectValue placeholder="No. of Employees" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {COMPANY_SIZES.map((size) => (
                                                                <SelectItem key={size.value} value={size.value}>
                                                                    {size.label}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                )}
                                            />
                                            {errors.companySize && (
                                                <p className="text-sm text-red-500 mb-5">
                                                    {errors.companySize.message}
                                                </p>
                                            )}
                                        </div>

                                        <Input
                                            id="businessAddress"
                                            {...register('businessAddress')}
                                            placeholder="Business Address (Optional)"
                                            className="w-full h-[50px] rounded-[10px] border-[#686D76] border-[1px] py-11px px-15px justify-start text-black text-base font-normal placeholder:text-[#686D76]"
                                        />
                                        {errors.businessAddress && (
                                            <p className="text-sm text-red-500">{errors.businessAddress.message}</p>
                                        )}

                                        <Textarea
                                            id="businessDescription"
                                            {...register('businessDescription')}
                                            placeholder="Business Description (Optional)"
                                            className="w-full h-[109px] rounded-[10px] placeholder:text-[#686D76] border-[#686D76] border-[1px] py-15px px-55px justify-start text-black text-base font-normal"
                                        />
                                        {errors.businessDescription && (
                                            <p className="text-sm text-red-500">{errors.businessDescription.message}</p>
                                        )}

                                        <Input
                                            id="website"
                                            {...register('website', {
                                                pattern: {
                                                    value: /^(https?:\/\/)?(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&//=]*)$/,
                                                    message: 'Please enter a valid URL (e.g., https://example.com)'
                                                }
                                            })}
                                            placeholder="Your Website Url (Optional)"
                                            className="w-full h-[50px] rounded-[10px] border-[#686D76] border-[1px] py-11px px-15px justify-start text-black text-base font-normal placeholder:text-[#686D76]"
                                        />
                                        {errors.website && (
                                            <p className="text-sm !-mt-0 relative text-red-500">
                                                {errors.website.message}
                                            </p>
                                        )}

                                        <Input
                                            id="licenseNumber"
                                            {...register('licenseNumber')}
                                            placeholder="License Number (Optional)"
                                            className="w-full h-[50px] rounded-[10px] border-[#686D76] border-[1px] py-11px px-15px justify-start text-black text-base font-normal placeholder:text-[#686D76]"
                                        />
                                        {errors.licenseNumber && (
                                            <p className="text-sm text-red-500">{errors.licenseNumber.message}</p>
                                        )}

                                        <Input
                                            id="taxId"
                                            {...register('taxId')}
                                            placeholder="Tax ID/EIN (Optional)"
                                            className="w-full h-[50px] rounded-[10px] border-[#686D76] border-[1px] py-11px px-15px justify-start text-black text-base font-normal placeholder:text-[#686D76]"
                                        />
                                        {errors.taxId && <p className="text-sm text-red-500">{errors.taxId.message}</p>}
                                    </div>

                                    {/* Consent Text for Business Information Step */}
                                    <p className="xl:text-sm text-xs text-[#000000] mt-[24px]">
                                        By clicking next, you provide your express written consent to receive marketing
                                        calls and text messages from us at the number you provide, including those made
                                        using an auto-dialer, pre-recorded voice, or AI generated voice technology. Your
                                        consent is not required to use our services.
                                    </p>
                                </div>
                            )}

                            {/* Step 2: Personal Information */}
                            {currentStep === 1 && (
                                <div>
                                    <h2 className="text-[24px] font-semibold text-[#000000] mb-[24px]">
                                        Personal Information
                                    </h2>

                                    <div className="xl:space-y-[24px] space-y-[16px]">
                                        <div>
                                            <Label className="justify-start text-black text-sm font-semibold">
                                                Your Profile
                                            </Label>
                                            <div className="flex items-center gap-4 mt-5">
                                                <div className="relative">
                                                    <label
                                                        htmlFor="avatar-upload"
                                                        className="flex flex-col items-center justify-center w-[84px] h-[84px] border-2 border-dashed rounded-full cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors"
                                                    >
                                                        {isUploadingAvatar ? (
                                                            <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
                                                        ) : avatarPreview ? (
                                                            <img
                                                                src={avatarPreview}
                                                                alt="Avatar preview"
                                                                className="w-full h-full object-cover rounded-full"
                                                            />
                                                        ) : (
                                                            <div className="flex flex-col items-center justify-center w-full h-full">
                                                                <div className="w-full h-full bg-[#FABE15] rounded-full flex items-center justify-center">
                                                                    <span className="text-black text-[48px] font-semibold">
                                                                        H
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        )}
                                                        <input
                                                            id="avatar-upload"
                                                            type="file"
                                                            accept="image/*"
                                                            className="hidden"
                                                            onChange={handleAvatarChange}
                                                        />
                                                    </label>
                                                    {avatarPreview && (
                                                        <button
                                                            type="button"
                                                            onClick={handleRemoveAvatar}
                                                            className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5"
                                                            aria-label="Remove avatar"
                                                        >
                                                            <X className="w-3 h-3" />
                                                        </button>
                                                    )}
                                                </div>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    className="w-[139px] h-[41px] rounded-[8px] bg-[#DFE9FF] border-[#0051FE] border-[1px]"
                                                    onClick={() => document.getElementById('avatar-upload')?.click()}
                                                >
                                                    Upload Image
                                                </Button>
                                            </div>
                                        </div>

                                        <div>
                                            <Input
                                                {...register('firstName', {
                                                    required: 'First name is required',
                                                    onChange: (e) => {
                                                        const value = e.target.value
                                                        // Allow only letters, spaces, hyphens, and apostrophes
                                                        const filteredValue = value.replace(/[^a-zA-Z\s'-]/g, '')
                                                        e.target.value = filteredValue
                                                    }
                                                })}
                                                placeholder="First Name"
                                                className="w-full h-[50px] mb-1 rounded-[10px] border-[#686D76] border-[1px] py-11px px-15px justify-start text-black text-base font-normal placeholder:text-[#686D76]"
                                            />
                                            {errors.firstName && (
                                                <p className="text-sm text-red-500 mb-5">{errors.firstName.message}</p>
                                            )}
                                        </div>

                                        <div>
                                            <Input
                                                {...register('lastName', {
                                                    required: 'Last name is required',
                                                    onChange: (e) => {
                                                        const value = e.target.value
                                                        // Allow only letters, spaces, hyphens, and apostrophes
                                                        const filteredValue = value.replace(/[^a-zA-Z\s'-]/g, '')
                                                        e.target.value = filteredValue
                                                    }
                                                })}
                                                placeholder="Last Name"
                                                className="w-full h-[50px] mb-1 rounded-[10px] border-[#686D76] border-[1px] py-11px px-15px justify-start text-black text-base font-normal placeholder:text-[#686D76]"
                                            />
                                            {errors.lastName && (
                                                <p className="text-sm text-red-500 mb-5">{errors.lastName.message}</p>
                                            )}
                                        </div>

                                        <Input
                                            {...register('phone')}
                                            placeholder="Phone Number (Optional)"
                                            className="w-full h-[50px] rounded-[10px] border-[#686D76] border-[1px] py-11px px-15px justify-start text-black text-base font-normal placeholder:text-[#686D76]"
                                        />
                                        {errors.phone && <p className="text-sm text-red-500">{errors.phone.message}</p>}
                                    </div>

                                    {/* Consent Text for Personal Information Step */}
                                    <p className="xl:text-sm text-xs text-[#000000] mt-[24px]">
                                        By clicking next, you provide your express written consent to receive marketing
                                        calls and text messages from us at the number you provide, including those made
                                        using an auto-dialer, pre-recorded voice, or AI generated voice technology. Your
                                        consent is not required to use our services.
                                    </p>
                                </div>
                            )}

                            {/* Step 3: Payment Information */}
                            {currentStep === 2 && (
                                <div>
                                    {paymentMethodAdded ? (
                                        <div className="text-center space-y-4">
                                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                                                <svg
                                                    className="w-8 h-8 text-green-600"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M5 13l4 4L19 7"
                                                    />
                                                </svg>
                                            </div>
                                            <h2 className="text-[24px] font-semibold text-[#000000]">
                                                Payment Setup Complete!
                                            </h2>
                                            <p className="text-gray-600">You can now complete your profile setup.</p>
                                            {/* REDIRECT COMMENTED OUT - ONBOARDING SKIPPED FOR NOW */}
                                            {/* TODO: Re-enable redirect by uncommenting the line below */}
                                            {/*
                      <p className="text-sm text-gray-500 mt-2">
                        Redirecting to dashboard in 3 seconds...
                      </p>
                      */}
                                        </div>
                                    ) : (
                                        <PaymentMethodSetup
                                            onSuccess={handlePaymentMethodSuccess}
                                            onError={handlePaymentMethodError}
                                            onSkip={handlePaymentMethodSkip}
                                            onPaymentStateChange={handlePaymentStateChange}
                                            onAddPaymentMethodRef={(ref) => {
                                                addPaymentMethodRef.current = ref
                                            }}
                                        />
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Navigation Buttons */}
                        <div
                            className={`flex ${currentStep > 0 ? 'justify-between' : 'justify-end lg:justify-center'} mt-[46px]`}
                        >
                            {currentStep > 0 && (
                                <Button
                                    type="button"
                                    onClick={() => {
                                        setCurrentStep((prev) => prev - 1)
                                        setHasAttemptedValidation(false) // Reset validation state when going back
                                    }}
                                    variant="outline"
                                    className="lg:w-[196px] lg:h-[50px] w-[152px] h-[46px] rounded-[10px] border-gray-300 text-gray-700 bg-white hover:bg-gray-50 text-center justify-center text-base font-bold"
                                >
                                    Back
                                </Button>
                            )}
                            {currentStep < steps.length - 1 ? (
                                <Button
                                    type="button"
                                    onClick={handleNext}
                                    className={`lg:w-[196px] lg:h-[50px] w-[152px] h-[46px] rounded-[10px] bg-[#0051FE] text-center justify-center text-white text-base font-bold ${
                                        currentStep > 0 ? '' : 'ml-0'
                                    }`}
                                >
                                    Next
                                    <ChevronRight className="w-[4.5px] h-[9px] ml-[5px]" />
                                </Button>
                            ) : (
                                <Button
                                    type="button"
                                    onClick={currentStep === 2 ? handleSubmit(onSubmit) : handleSubmit(onSubmit)}
                                    // disabled={isSubmitting || (currentStep === 2 && !canCompleteOnboarding)}
                                    disabled={currentStep === 2 && !canCompleteOnboarding}
                                    className="bg-[#0051FE] hover:bg-blue-700 rounded-[10px] w-[196px] h-[50px] text-center justify-center text-white text-base font-bold"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Processing...
                                        </>
                                    ) : (
                                        'Complete Onboarding'
                                    )}
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Right side - Logo/Image */}
            <div className="w-auto xl:flex items-center justify-center relative hidden">
                <img src="/assets/images/SAVE.png" alt="Large Logo" className="w-full h-full object-contain" />
            </div>
        </div>
    )
}

export default ProfileCompletionModal
