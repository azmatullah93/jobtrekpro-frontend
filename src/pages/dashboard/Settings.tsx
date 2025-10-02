import AccountDeletionSection from '@/components/compliance/AccountDeletionSection'
import AuditLogsSection from '@/components/compliance/AuditLogsSection'
import DataExportSection from '@/components/compliance/DataExportSection'
import PrivacyPolicyModal from '@/components/compliance/PrivacyPolicyModal'
import VAAccessControl from '@/components/settings/VAAccessControl'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/hooks/use-toast'
import api from '@/lib/axios'
import axios from 'axios'
import { BriefcaseBusiness, Loader2, LockKeyhole, User, X } from 'lucide-react'
import React, { useCallback, useEffect, useState } from 'react'

interface UserProfile {
  id: string
  user_id: string
  full_name: string
  business_phone: string
  company_name: string
  business_name: string
  business_address: string
  business_email: string
  logo_url: string
  business_description: string
  industry: string
  company_size: string
  tax_id: string
  license_number: string
  role: string
  website: string
  phone: string
}

const Settings = () => {
  const { user, loading: authLoading, fetchUserProfile } = useAuth()
  const isVA = user?.role === 'va_admin'
  const { toast } = useToast()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [removingPersonalAvatar, setRemovingPersonalAvatar] = useState(false)
  const [tempLogoObjectUrl, setTempLogoObjectUrl] = useState<string | null>(null)
  const [showPrivacyModal, setShowPrivacyModal] = useState(false)
  const [hasValidConsent, setHasValidConsent] = useState(false)
  const [uploadingPersonalAvatar, setUploadingPersonalAvatar] = useState(false)
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>([])
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)

  const [formData, setFormData] = useState({
    // Personal Information
    full_name: '',
    first_name: '',
    last_name: '',
    business_phone: '',
    phone: '',
    website: '',
    // Business Information
    business_name: '',
    business_address: '',
    business_email: '',
    business_description: '',
    industry: [] as string[],
    company_size: '',
    tax_id: '',
    license_number: '',
    logo_url: ''
  })

  // Add validation state
  const [errors, setErrors] = useState({
    business_name: '',
    business_email: '',
    business_phone: '',
    industry: '',
    company_size: '',
    full_name: ''
  })
  async function getProfile() {
    try {
      const endpoint = isVA ? '/api/va/me' : '/api/profile'
      const response = await axios.get(endpoint)
      console.log('Profile data:', response.data)
    } catch (error) {
      console.error('Error fetching profile:', error.response?.data || error.message)
    }
  }
  useEffect(() => {
    if (!authLoading && user) {
      fetchProfile()
      checkConsent()
    } else if (!authLoading && !user) {
      setLoading(false)
    }
  }, [user, authLoading /* eslint-disable-line react-hooks/exhaustive-deps */])

  // Sync selectedIndustries with formData.industry
  useEffect(() => {
    setSelectedIndustries(formData.industry)
  }, [formData.industry])

  const checkConsent = useCallback(async () => {
    if (!user) return

    try {
      // Skip consent check for VA users - they don't need business consents
      if (isVA) {
        setHasValidConsent(true)
        return
      }

      const response = await api.get('/profile')
      const data = response.data.data

      // Check if user has all required consents
      const requiredConsents = ['privacy_policy', 'terms_of_service', 'data_processing']
      const grantedConsents = data?.map((c) => c.consent_type) || []
      const hasAllConsents = requiredConsents.every((consent) => grantedConsents.includes(consent))

      setHasValidConsent(hasAllConsents)

      // Show privacy modal if user hasn't granted all consents
      if (!hasAllConsents) {
        setShowPrivacyModal(true)
      }
    } catch (error) {
      console.error('Error checking consent:', error)
    }
  }, [user, isVA])

  const fetchProfile = useCallback(async () => {
    setLoading(true)

    try {
      // Use VA-specific API for VA users, general profile API for others
      const endpoint = isVA ? '/va/me' : '/profile'
      const response = await api.get(endpoint)
      const data = response.data.data
      console.log('Fetched profile data:', data)

      if (data) {
        setProfile(data)

        if (isVA) {
          // VA profile data structure
          setFormData({
            full_name: data.full_name || '',
            first_name: data.first_name || '',
            last_name: data.last_name || '',
            phone: data.phone || '',
            business_phone: '',
            business_name: '',
            business_address: '',
            business_email: '',
            business_description: '',
            industry: [],
            company_size: '',
            tax_id: '',
            license_number: '',
            logo_url: data.avatar_url || '',
            website: ''
          })
        } else {
          // Regular profile data structure
          setFormData({
            full_name: data.full_name || '',
            first_name: data.first_name || '',
            last_name: data.last_name || '',
            phone: data.phone || '',
            business_phone: data.business_phone || '',
            business_name: data.business_name || '',
            business_address: data.business_address || '',
            business_email: data.business_email || '',
            business_description: data.business_description || '',
            industry: data.industry
              ? typeof data.industry === 'string'
                ? data.industry.split(', ')
                : data.industry
              : [],
            company_size: data.company_size || '',
            tax_id: data.tax_id || '',
            license_number: data.license_number || '',
            logo_url: data.logo_url || '',
            website: data.website || ''
          })
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
      toast({
        title: 'Error',
        description: 'Failed to load profile information',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }, [toast, isVA])

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file || !user) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: 'Error',
        description: 'Please upload an image file',
        variant: 'destructive'
      })
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: 'Error',
        description: 'Image size must be less than 5MB',
        variant: 'destructive'
      })
      return
    }

    // Show immediate local preview
    const objectUrl = URL.createObjectURL(file)
    if (tempLogoObjectUrl) URL.revokeObjectURL(tempLogoObjectUrl)
    setTempLogoObjectUrl(objectUrl)
    setFormData((prev) => ({ ...prev, logo_url: objectUrl }))

    setUploadingLogo(true)
    try {
      // Create file path with user ID and timestamp
      const fileExt = file.name.split('.').pop()
      const filePath = `${user.id}/logo_${Date.now()}.${fileExt}`

      // Upload to backend
      const formData = new FormData()
      formData.append('logo', file)

      // Skip logo upload for VA users - they don't have business logos
      if (isVA) {
        toast({
          title: 'Info',
          description: "VA users don't upload business logos"
        })
        return
      }

      const response = await api.post('/profile/upload-logo', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      const { logoUrl, logo_url, logoPath } = response.data?.data || {}
      const baseUrl = logoUrl || (logoPath ? `${window.location.origin}${logoPath}` : logo_url || '')
      const cacheBustedUrl = baseUrl ? `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}t=${Date.now()}` : baseUrl

      // Update form data with a displayable URL and bust cache so it shows immediately
      setFormData((prev) => ({ ...prev, logo_url: cacheBustedUrl }))

      // Revoke temp object URL
      if (tempLogoObjectUrl) {
        URL.revokeObjectURL(tempLogoObjectUrl)
        setTempLogoObjectUrl(null)
      }

      toast({
        title: 'Success',
        description: 'Logo uploaded successfully'
      })
    } catch (error) {
      console.error('Error uploading logo:', error)
      toast({
        title: 'Error',
        description: 'Failed to upload logo. Please try again.',
        variant: 'destructive'
      })
    } finally {
      setUploadingLogo(false)
    }
  }

  // Add validation function
  const validateForm = () => {
    const newErrors = {
      business_name: '',
      business_email: '',
      business_phone: '',
      industry: '',
      company_size: '',
      full_name: ''
    }

    let isValid = true

    // Validate business name
    if (!formData.business_name.trim()) {
      newErrors.business_name = 'Business name is required'
      isValid = false
    }

    // Validate business email
    if (!formData.business_email.trim()) {
      newErrors.business_email = 'Business email is required'
      isValid = false
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.business_email)) {
      newErrors.business_email = 'Please enter a valid email address'
      isValid = false
    }

    // Validate business phone
    if (!formData.business_phone.trim()) {
      newErrors.business_phone = 'Business phone is required'
      isValid = false
    }

    // Validate industry (business type)
    if (!formData.industry || formData.industry.length === 0) {
      newErrors.industry = 'Business type is required'
      isValid = false
    }

    // Validate company size
    if (!formData.company_size.trim()) {
      newErrors.company_size = 'Company size is required'
      isValid = false
    }

    // Validate full name (check first and last name separately)
    if (!formData.first_name.trim() || !formData.last_name.trim()) {
      newErrors.full_name = 'Full name is required (both first and last name)'
      isValid = false
    }

    setErrors(newErrors)
    return isValid
  }

  // Personal avatar upload (show overlay loader, no interim toast)
  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file || !user) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: 'Invalid File Type',
        description: 'Please upload an image file (JPG, PNG, GIF)',
        variant: 'destructive'
      })
      event.target.value = '' // Clear the input
      return
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: 'File Too Large',
        description: 'Image size must be less than 5MB',
        variant: 'destructive'
      })
      event.target.value = '' // Clear the input
      return
    }

    try {
      setUploadingPersonalAvatar(true)
      const form = new FormData()
      form.append('avatar', file)

      console.log('🚀 Starting avatar upload:', file.name, file.size, file.type)

      const response = await api.post(isVA ? '/va/upload-avatar' : '/profile/upload-avatar', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      console.log('✅ Avatar upload successful:', response.data)

      const { avatarUrl, avatar_url } = response.data?.data || {}
      const finalAvatarUrl = avatarUrl || avatar_url

      // Construct full URL if needed
      const fullAvatarUrl = finalAvatarUrl?.startsWith('http') 
        ? finalAvatarUrl 
        : finalAvatarUrl 
          ? `${window.location.origin}${finalAvatarUrl}`
          : ''

      console.log('🖼️ Avatar URL constructed:', { avatarUrl, avatar_url, finalAvatarUrl, fullAvatarUrl })

      // Update local profile state
      setProfile((prev) => {
        if (!prev) return prev
        const updated: UserProfile = { ...prev } as UserProfile
        // Update both avatar_url and logo_url for compatibility
        ;(updated as unknown as { avatar_url?: string }).avatar_url = fullAvatarUrl
        ;(updated as unknown as { logo_url?: string }).logo_url = fullAvatarUrl
        return updated
      })

      // Show success message
      toast({
        title: 'Avatar Uploaded!',
        description: 'Your profile picture has been updated successfully'
      })

      // Refresh user profile to sync with backend
      try {
        await fetchUserProfile?.()
        console.log('✅ User profile refreshed after avatar upload')
      } catch (error) {
        console.error('❌ Error refreshing profile:', error)
      }

      // Also refresh the local profile data
      try {
        await fetchProfile()
        console.log('✅ Local profile refreshed after avatar upload')
      } catch (error) {
        console.error('❌ Error refreshing local profile:', error)
      }

      // Clear the file input
      event.target.value = ''
    } catch (error) {
      console.error('❌ Avatar upload failed:', error)

      let errorMessage = 'Failed to upload avatar. Please try again.'

      if (error.response) {
        if (error.response.status === 400) {
          errorMessage = 'Invalid image file. Please check the format and size.'
        } else if (error.response.status === 401) {
          errorMessage = 'Unauthorized. Please log in again.'
        } else if (error.response.status === 413) {
          errorMessage = 'File too large. Please choose a smaller image.'
        } else if (error.response.data?.message) {
          errorMessage = error.response.data.message
        }
      }

      toast({
        title: 'Upload Failed',
        description: errorMessage,
        variant: 'destructive'
      })

      // Clear the file input on error
      event.target.value = ''
    } finally {
      setUploadingPersonalAvatar(false)
    }
  }

  const handleSave = async () => {
    if (!user) return

    // Validate form before saving
    if (!validateForm()) {
      return
    }

    setSaving(true)
    try {
      console.log('Sending profile update data:', formData)
      const payload = isVA
        ? {
            first_name: formData.first_name,
            last_name: formData.last_name,
            full_name: `${formData.first_name} ${formData.last_name}`.trim(),
            phone: formData.phone
          }
        : {
            ...formData,
            first_name: formData.first_name,
            last_name: formData.last_name,
            full_name: `${formData.first_name} ${formData.last_name}`.trim(),
            industry: formData.industry.join(', ')
          }
      const response = await (isVA ? api.put('/va/me', payload) : api.put('/profile', payload))
      console.log('Profile update response:', response.data)

      // Update the profile state with the response data and preserve avatar_url if missing
      if (response.data.data) {
        const updated = response.data.data as unknown as {
          avatar_url?: string
        }
        setProfile((prev) => {
          const prevAvatar = (prev as unknown as { avatar_url?: string })?.avatar_url
          if (!updated.avatar_url && prevAvatar) {
            return {
              ...(updated as object),
              avatar_url: prevAvatar
            } as unknown as UserProfile
          }
          return updated as unknown as UserProfile
        })
      }

      // Refresh global user/profile to keep header avatar in sync
      try {
        fetchUserProfile?.()
      } catch (_) {}

      toast({
        title: 'Success',
        description: 'Profile updated successfully'
      })
    } catch (error: unknown) {
      console.error('Error saving profile:', error)
      let errorMessage = 'Failed to save profile. Please try again.'
      if (typeof error === 'object' && error !== null) {
        const maybeResp = (error as { response?: { data?: unknown } }).response
        const data = maybeResp?.data as unknown
        if (typeof data === 'string') errorMessage = data
        else if (typeof data === 'object' && data && 'message' in (data as Record<string, unknown>)) {
          const msg = (data as Record<string, unknown>).message
          if (typeof msg === 'string') errorMessage = msg
        }
      }
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive'
      })
    } finally {
      setSaving(false)
    }
  }

  const industryTypes = [
    'Air Duct Cleaning',
    'Appliances',
    'Automotive',
    'Carpet Cleaning',
    'Electrical',
    'Garage',
    'General Contractor',
    'Handyman',
    'Heating & Air Conditioning',
    'Home Cleaning',
    'Landscaping & Lawn',
    'Pest Control',
    'Plumbing',
    'Window & Exterior Cleaning',
    'Other'
  ]

  const companySizes = ['Owner Operator', '2 - 5 employees', '6 - 10 employees', '11+ employees']

  const handleAddIndustry = (industry: string) => {
    if (!selectedIndustries.includes(industry)) {
      const newIndustries = [...selectedIndustries, industry]
      setSelectedIndustries(newIndustries)
      setFormData((prev) => ({ ...prev, industry: newIndustries }))
    }
  }

  const handleRemoveIndustry = (industry: string) => {
    console.log('Removing industry:', industry)
    console.log('Current selectedIndustries:', selectedIndustries)
    const newIndustries = selectedIndustries.filter((i) => i !== industry)
    console.log('New industries after removal:', newIndustries)
    setSelectedIndustries(newIndustries)
    setFormData((prev) => ({ ...prev, industry: newIndustries }))
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      if (!target.closest('.multi-select-container')) {
        setIsDropdownOpen(false)
      }
    }

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isDropdownOpen])

  return (
    <div className="min-h-screen bg-[#F5F8FF]">
      {/* Hero Section */}
      <div className="mx-6 mb-6">
        <div>
          <h1 className="text-[30px] font-bold text-[#000000] mb-[8px]">Account Settings</h1>
          <p className="font-regular text-[14px] text-[#6B7280]">Manage your personal and business information</p>
        </div>
      </div>

      <div className="animate-fade-in rounded-[45px] bg-[#FFFFFF] border-[1px] border-border/50">
        <Tabs defaultValue={isVA ? 'personal' : 'business'} className="space-y-0">
          <TabsList className="grid h-[64px] rounded-[99px] w-full grid-cols-4 p-[4px] bg-[#DFE9FF] border border-border/50">
            {!isVA && (
              <TabsTrigger
                value="business"
                className="group h-[56px] rounded-[99px] flex items-center font-semibold justify-center gap-2 data-[state=active]:bg-white data-[state=active]:text-[#0051FE] text-[#000000] "
              >
                <BriefcaseBusiness className="h-6 w-6 text-[#000000] group-data-[state=active]:text-[#FA7E16] transition-colors" />
                Business Info
              </TabsTrigger>
            )}
            <TabsTrigger
              value="personal"
              className="group h-[56px] rounded-[99px] flex items-center font-semibold justify-center gap-2 data-[state=active]:bg-white data-[state=active]:text-[#0051FE] text-[#000000]"
            >
              <User className="h-6 w-6 text-[#000000] group-data-[state=active]:text-[#FA7E16] transition-colors" />
              Personal Info
            </TabsTrigger>
            {!isVA && (
              <TabsTrigger
                value="va-access"
                className="group h-[56px] rounded-[99px] flex items-center font-semibold justify-center gap-2 data-[state=active]:bg-white data-[state=active]:text-[#0051FE] text-[#000000]"
              >
                <img
                  src="/assets/images/Va-Access.svg"
                  className="h-6 w-6 transition-colors group-data-[state=active]:hidden"
                  alt="VA Access"
                />
                <img
                  src="/assets/images/Va-Access-active.svg"
                  className="h-6 w-6 transition-colors hidden group-data-[state=active]:block"
                  alt="VA Access Active"
                />
                <span>VA Access Control</span>
              </TabsTrigger>
            )}
            {!isVA && (
              <TabsTrigger
                value="security"
                className="group h-[56px] rounded-[99px] flex items-center font-semibold justify-center gap-2 data-[state=active]:bg-white data-[state=active]:text-[#0051FE] text-[#000000]"
              >
                <LockKeyhole className="h-6 w-6 text-[#000000] group-data-[state=active]:text-[#FA7E16] transition-colors" />
                Security
              </TabsTrigger>
            )}
          </TabsList>

          {/* Business Information Tab */}
          {!isVA && (
            <TabsContent value="business" className=" mt-0 pt-0">
              <Card className="glass-card border-none">
                <CardHeader>
                  <CardTitle className="flex items-center font-semibold text-[24px] text-[#000000] gap-2">
                    <div className="flex items-center w-[22.86px] h-[22.86px] rounded-[4px] justify-center border-2 border-[#D1D5DB]">
                      <img
                        src="/assets/images/business-info.svg"
                        className="h-[18px] w-[18px] text-blue-600 pr-[2.38px] pl-[2.48px] pt-[2.26px] pb-[2.6px]"
                      />
                    </div>
                    Business Information
                  </CardTitle>
                  <p className="ml-8 text-[#6B7280] font-regular text-[14px]">
                    Update your business details and branding
                  </p>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Business Logo (Upload + Remove) */}
                  <div className="space-y-4">
                    <Label className="text-base text-[#000000] text-[14px] font-semibold">Profile</Label>
                    <div className="flex items-center gap-6">
                      <div className="relative">
                        <Avatar className="w-[84px] h-[84px]">
                          <AvatarImage src={formData.logo_url} alt="Business Logo" />
                          <AvatarFallback className="bg-[#FABE15] text-black text-5xl">
                            {formData.business_name?.charAt(0) || 'B'}
                          </AvatarFallback>
                        </Avatar>
                        {formData.logo_url && (
                          <button
                            type="button"
                            onClick={async () => {
                              if (!confirm('Do you want to remove your business logo?')) return
                              try {
                                if (isVA) {
                                  toast({
                                    title: 'Info',
                                    description: "VA users don't have business logos"
                                  })
                                  return
                                }
                                await api.delete('/profile/logo')
                                setFormData((prev) => ({
                                  ...prev,
                                  logo_url: ''
                                }))
                                toast({
                                  title: 'Business Logo Removed',
                                  description: 'Your business logo has been removed successfully.'
                                })
                              } catch (e) {
                                toast({
                                  title: 'Remove Failed',
                                  description: 'Failed to remove business logo. Please try again.',
                                  variant: 'destructive'
                                })
                              }
                            }}
                            className="absolute top-0 right-0 -mt-2 -mr-2 bg-red-500 text-white rounded-full p-1 shadow-lg hover:bg-red-600 transition-colors"
                            aria-label="Remove business logo"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                        {uploadingLogo && (
                          <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                            <Loader2 className="h-6 w-6 text-white animate-spin" />
                          </div>
                        )}
                      </div>
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            onClick={() => document.getElementById('logo-upload')?.click()}
                            disabled={uploadingLogo}
                            className="bg-[#DFE9FF] w-[139px] h-[41px] rounded-[8px] border-[1px] border-[#0051FE]"
                          >
                            {uploadingLogo ? 'Uploading...' : 'Upload Image'}
                          </Button>
                          <input
                            id="logo-upload"
                            type="file"
                            accept="image/*"
                            onChange={handleLogoUpload}
                            className="hidden"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Business Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2 w-full">
                      <Label htmlFor="business_name" className="block font-semibold text-[14px] text-[#000000] mb-1">
                        Business Name
                      </Label>
                      <Input
                        id="business_name"
                        value={formData.business_name}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            business_name: e.target.value
                          })
                        }
                        placeholder="Your Business Name"
                        className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px] placeholder:text-[#6B7280]"
                      />
                      {errors.business_name && (
                        <span className="text-red-500 text-sm font-medium">{errors.business_name}</span>
                      )}
                    </div>

                    <div className="space-y-2 w-full">
                      <Label htmlFor="industry" className="block font-semibold text-[14px] text-[#000000] mb-1">
                        Business Type
                      </Label>

                      {/* Custom multi-select with separate trigger and dropdown */}
                      <div className="relative multi-select-container">
                        <div
                          className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black placeholder:text-[#6B7280] font-regular text-[14px] flex items-center justify-between gap-2 overflow-x-auto cursor-pointer"
                          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        >
                          {/* Left: Placeholder or selected industries */}
                          <div className="flex items-center gap-1 flex-1 min-w-0">
                            {selectedIndustries.length === 0 ? (
                              <div className="truncate text-[#6B7280]">Select business type</div>
                            ) : (
                              <>
                                {selectedIndustries.slice(0, 3).map((industry) => (
                                  <div
                                    key={industry}
                                    className="flex items-center gap-1 bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full text-xs max-w-[110px] truncate"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <span className="truncate">{industry}</span>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.preventDefault()
                                        e.stopPropagation()
                                        console.log('Button clicked for industry:', industry)
                                        handleRemoveIndustry(industry)
                                      }}
                                      className="ml-1 text-blue-600 hover:text-blue-800 flex-shrink-0 hover:bg-blue-200 rounded-full p-0.5"
                                    >
                                      <X className="w-3 h-3" />
                                    </button>
                                  </div>
                                ))}
                                {selectedIndustries.length > 3 && (
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <div className="flex items-center bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full text-xs cursor-pointer">
                                          +{selectedIndustries.length - 3} more
                                        </div>
                                      </TooltipTrigger>
                                      <TooltipContent className="bg-white p-3 rounded-lg shadow-lg border border-gray-200 min-w-[200px] max-w-xs">
                                        <div className="flex flex-wrap gap-2">
                                          {selectedIndustries.slice(3).map((industry) => (
                                            <div
                                              key={industry}
                                              className="flex items-center gap-1 bg-blue-50 text-blue-800 px-2 py-1 rounded-full text-xs"
                                            >
                                              <span className="truncate max-w-[150px]">{industry}</span>
                                              <button
                                                type="button"
                                                onClick={(e) => {
                                                  e.preventDefault()
                                                  e.stopPropagation()
                                                  console.log('Tooltip button clicked for industry:', industry)
                                                  handleRemoveIndustry(industry)
                                                }}
                                                className="ml-1 text-blue-600 hover:text-blue-800 flex-shrink-0 hover:bg-blue-200 rounded-full p-0.5"
                                              >
                                                <X className="w-3 h-3" />
                                              </button>
                                            </div>
                                          ))}
                                        </div>
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                )}
                              </>
                            )}
                          </div>
                          {/* Right: Dropdown arrow */}
                          <div className="flex-shrink-0">
                            <svg
                              className={`w-4 h-4 text-[#0051FE] transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          </div>
                        </div>

                        {/* Dropdown content */}
                        {isDropdownOpen && (
                          <div className="absolute top-full left-0 right-0 z-20 mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto">
                            {industryTypes
                              .filter((type) => !selectedIndustries.includes(type))
                              .map((type) => (
                                <button
                                  key={type}
                                  type="button"
                                  onClick={() => {
                                    handleAddIndustry(type)
                                    setIsDropdownOpen(false)
                                  }}
                                  className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm"
                                >
                                  {type}
                                </button>
                              ))}
                          </div>
                        )}
                      </div>
                      {errors.industry && <span className="text-red-500 text-sm font-medium">{errors.industry}</span>}
                    </div>

                    <div className="space-y-2 w-full">
                      <Label htmlFor="business_email" className="block font-semibold text-[14px] text-[#000000] mb-1">
                        Business Email
                      </Label>
                      <div className="relative w-full">
                        <Input
                          id="business_email"
                          type="email"
                          value={formData.business_email}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              business_email: e.target.value
                            })
                          }
                          placeholder="Your Business Email"
                          className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px] placeholder:text-[#6B7280]"
                        />
                      </div>
                      {errors.business_email && (
                        <span className="text-red-500 text-sm font-medium">{errors.business_email}</span>
                      )}
                    </div>

                    <div className="space-y-2 w-full">
                      <Label htmlFor="business_phone" className="block font-semibold text-[14px] text-[#000000] mb-1">
                        Business Phone
                      </Label>
                      <div className="relative w-full">
                        <Input
                          id="business_phone"
                          value={formData.business_phone}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              business_phone: e.target.value
                            })
                          }
                          placeholder="+34"
                          className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px] placeholder:text-[#6B7280]"
                        />
                      </div>
                      {errors.business_phone && (
                        <span className="text-red-500 text-sm font-medium">{errors.business_phone}</span>
                      )}
                    </div>

                    <div className="space-y-2 w-full">
                      <Label htmlFor="website" className="block font-semibold text-[14px] text-[#000000] mb-1">
                        Website Url
                      </Label>
                      <div className="relative w-full">
                        <Input
                          id="website"
                          value={formData.website}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              website: e.target.value
                            })
                          }
                          placeholder="Your Website Url"
                          className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px] placeholder:text-[#6B7280]"
                        />
                      </div>
                    </div>

                    <div className="space-y-2 w-full">
                      <Label htmlFor="tax_id" className="block font-semibold text-[14px] text-[#000000] mb-1">
                        Tax ID / EIN
                      </Label>
                      <div className="relative w-full">
                        <Input
                          id="tax_id"
                          value={formData.tax_id}
                          onChange={(e) => setFormData({ ...formData, tax_id: e.target.value })}
                          placeholder="XX-XXXXXXX"
                          className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px] placeholder:text-[#6B7280]"
                        />
                      </div>
                    </div>

                    <div className="space-y-2 w-full">
                      <Label htmlFor="company_size" className="block font-semibold text-[14px] text-[#000000] mb-1">
                        Company Size
                      </Label>
                      <Select
                        value={formData.company_size}
                        onValueChange={(value) => setFormData({ ...formData, company_size: value })}
                      >
                        <SelectTrigger className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black placeholder:text-[#6B7280] font-regular text-[14px] [&>svg]:text-[#0051FE] [&>svg]:w-[18px] [&>svg]:h-[18px]">
                          <SelectValue placeholder="Select business type" />
                        </SelectTrigger>
                        <SelectContent>
                          {companySizes.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2 w-full">
                      <Label htmlFor="license_number" className="block font-semibold text-[14px] text-[#000000] mb-1">
                        License Number
                      </Label>
                      <Input
                        id="license_number"
                        value={formData.license_number}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            license_number: e.target.value
                          })
                        }
                        placeholder="Professional License Number"
                        className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px] placeholder:text-[#6B7280]"
                      />
                    </div>
                  </div>

                  <div className="space-y-2 w-full">
                    <Label htmlFor="business_address" className="block font-semibold text-[14px] text-[#000000] mb-1">
                      Business Address
                    </Label>
                    <div className="relative w-full">
                      <Input
                        id="business_address"
                        value={formData.business_address}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            business_address: e.target.value
                          })
                        }
                        placeholder="Your Business Address"
                        className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px] placeholder:text-[#6B7280]"
                      />
                    </div>
                  </div>

                  <div className="space-y-2 w-full">
                    <Label
                      htmlFor="business_description"
                      className="block font-semibold text-[14px] text-[#000000] mb-2"
                    >
                      Business Description
                    </Label>
                    <Textarea
                      id="business_description"
                      value={formData.business_description}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          business_description: e.target.value
                        })
                      }
                      placeholder="Describe your business & services..."
                      className="w-full min-h-[128px] p-4 border-[1px] border-[#D1D5DB] outline outline-1 text-black outline-offset-[-0.50px] outline-gray-300 placeholder:text-[#6B7280] font-regular text-[14px] rounded-lg"
                    />
                  </div>

                  {/* Save Button */}
                  <div className="flex justify-center pb-4">
                    <Button
                      onClick={handleSave}
                      disabled={saving}
                      className="bg-[#0051FE] w-[139px] h-[41px] rounded-[8px] text-[#FFFFFF] font-bold text-[14px]"
                    >
                      Save Changes
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* Personal Information Tab */}
          <TabsContent value="personal" className="space-y-6">
            <Card className="glass-card border-none">
              <CardHeader>
                <CardTitle className="flex items-center font-semibold text-[24px] text-[#000000] gap-2">
                  <div className="flex items-center w-[22.86px] h-[22.86px] rounded-[4px] justify-center border-2 border-[#D1D5DB]">
                    <img
                      src="/assets/images/business-info.svg"
                      className="h-[18px] w-[18px] text-blue-600 pr-[2.38px] pl-[2.48px] pt-[2.26px] pb-[2.6px]"
                    />
                  </div>
                  Personal Information
                </CardTitle>
                <p className="ml-8 text-[#6B7280] font-regular text-[14px]">
                  Update your personal details & contact information
                </p>
              </CardHeader>
              <CardContent className="">
                {/* Personal Avatar (Upload + Remove) */}
                <div className="space-y-4">
                  <Label className="text-base text-[#000000] text-[14px] font-semibold">Personal Avatar</Label>
                  <div className="flex items-center gap-6">
                    <div className="relative">
                      <Avatar className="w-[84px] h-[84px]">
                        <AvatarImage
                          src={
                            (profile as unknown as { logo_url?: string })?.logo_url ||
                            (profile as unknown as { avatar_url?: string; logo_url?: string })?.avatar_url ||
                            user?.picture ||
                            ''
                          }
                          alt="Personal Avatar"
                        />
                        <AvatarFallback className="bg-[#FABE15] text-black text-5xl">
                          {(formData.first_name || formData.full_name)?.charAt(0) || 'U'}
                        </AvatarFallback>
                      </Avatar>

                      {/* Loader overlay for personal avatar upload */}
                      {uploadingPersonalAvatar && (
                        <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                          <Loader2 className="h-6 w-6 text-white animate-spin" />
                        </div>
                      )}

                      {/* Loader overlay for personal avatar removal */}
                      {removingPersonalAvatar && (
                        <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                          <Loader2 className="h-6 w-6 text-white animate-spin" />
                        </div>
                      )}

                      {Boolean(
                        (profile as unknown as { logo_url?: string })?.logo_url ||
                        (profile as unknown as { avatar_url?: string; logo_url?: string })?.avatar_url ||
                        user?.picture
                      ) && (
                        <button
                          type="button"
                          onClick={async () => {
                            if (!confirm('Are you sure you want to remove your personal profile picture?')) return
                            setRemovingPersonalAvatar(true)
                            try {
                              await api.delete(isVA ? '/va/avatar' : '/profile/avatar')
                              setProfile((prev) => {
                                if (!prev) return prev
                                const updated: UserProfile = {
                                  ...prev
                                } as UserProfile
                                // Clear both avatar_url and logo_url
                                ;(updated as unknown as { avatar_url?: string }).avatar_url = ''
                                ;(updated as unknown as { logo_url?: string }).logo_url = ''
                                return updated
                              })
                              toast({
                                title: 'Personal Avatar Removed',
                                description: 'Your personal profile picture has been removed successfully.'
                              })
                              try {
                                fetchUserProfile?.()
                              } catch (_) {}
                              // Also refresh the local profile data
                              try {
                                await fetchProfile()
                                console.log('✅ Local profile refreshed after avatar removal')
                              } catch (error) {
                                console.error('❌ Error refreshing local profile after removal:', error)
                              }
                            } catch (e) {
                              toast({
                                title: 'Remove Failed',
                                description: 'Failed to remove personal profile picture. Please try again.',
                                variant: 'destructive'
                              })
                            } finally {
                              setRemovingPersonalAvatar(false)
                            }
                          }}
                          disabled={removingPersonalAvatar}
                          className="absolute top-0 right-0 -mt-2 -mr-2 bg-red-500 text-white rounded-full p-1 shadow-lg hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          aria-label="Remove personal avatar"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    <div className="space-y-3 flex-1">
                      {/* Upload Button - Show for all users */}
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          onClick={() => document.getElementById('avatar-upload')?.click()}
                          className="bg-[#DFE9FF] w-[139px] h-[41px] rounded-[8px] border-[1px] border-[#0051FE]"
                        >
                          Upload New Avatar
                        </Button>
                        <input
                          id="avatar-upload"
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarUpload}
                          className="hidden"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-5">
                  <div className="space-y-2 w-full">
                    <Label htmlFor="first_name" className="block font-semibold text-[14px] text-[#000000] mb-1">
                      Full Name
                    </Label>
                    <Input
                      id="first_name"
                      value={`${formData.first_name || ''} ${formData.last_name || ''}`.trim()}
                      onChange={(e) => {
                        const fullName = e.target.value.trim()
                        const [firstName, ...lastNameParts] = fullName.split(' ')
                        const lastName = lastNameParts.join(' ')
                        setFormData({
                          ...formData,
                          first_name: firstName || '',
                          last_name: lastName
                        })
                      }}
                      placeholder="John Doe"
                      className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px] placeholder:text-[#6B7280]"
                    />
                    {errors.full_name && <span className="text-red-500 text-sm font-medium">{errors.full_name}</span>}
                  </div>

                  <div className="space-y-2 w-full">
                    <Label htmlFor="role" className="block font-semibold text-[14px] text-[#000000] mb-1">
                      Account Role
                    </Label>
                    <Input
                      id="role"
                      value={profile?.role || 'owner'}
                      readOnly
                      className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px] bg-[#DFE9FF]"
                    />
                  </div>

                  <div className="space-y-2 w-full">
                    <Label htmlFor="email" className="block font-semibold text-[14px] text-[#000000] mb-1">
                      Personal Email Address
                    </Label>
                    <p className="text-[14px] font-regular text-[#DA2323] mb-2">
                      (Email can't be changed here. Contact Support if you want to change)
                    </p>
                    <Input
                      id="email"
                      type="email"
                      value={user?.email || ''}
                      readOnly
                      className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px] bg-[#DFE9FF]"
                    />
                  </div>

                  <div className="space-y-2 w-full mt-7">
                    <Label htmlFor="phone" className="block font-semibold text-[14px] text-[#000000] mb-1">
                      Personal Phone Number
                    </Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          phone: e.target.value
                        })
                      }
                      placeholder="(555) 987-6543"
                      className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px]"
                    />
                  </div>
                </div>
                <div className="flex justify-center pb-8">
                  <Button
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-[#0051FE] w-[139px] h-[41px] rounded-[8px] text-[#FFFFFF] font-bold text-[14px] mt-[44px]"
                  >
                    Save Changes
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          {!isVA && (
            <TabsContent value="security" className="space-y-6 bg-[#FFFFFF] mt-0 pt-0">
              <Card className="glass-card border-none ">
                <CardContent className="space-y-6">
                  {/* Data Export Section */}
                  <DataExportSection />

                  {/* Audit Logs Section */}
                  <AuditLogsSection />

                  {/* Account Deletion Section */}
                  <AccountDeletionSection />
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* VA Access Control Tab */}
          {!isVA && (
            <TabsContent value="va-access" className="space-y-6">
              <VAAccessControl />
            </TabsContent>
          )}
        </Tabs>
      </div>

      <PrivacyPolicyModal
        open={showPrivacyModal}
        onOpenChange={setShowPrivacyModal}
        onConsentGranted={() => {
          setHasValidConsent(true)
          checkConsent()
        }}
      />
    </div>
  )
}

export default Settings
