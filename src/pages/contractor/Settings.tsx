import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/hooks/use-toast'
import api from '@/lib/axios'
import { Loader2 } from 'lucide-react'
import React, { useEffect, useState } from 'react'

const ContractorSettings: React.FC = () => {
  const { toast } = useToast()
  const { fetchUserProfile, user } = useAuth()
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    homeBaseAddress: '',
    licenseNumber: '',
    licenseState: '',
    insuranceProvider: '',
    emergencyContactPhone: '',
    specializations: '' as string, // single value to match onboarding
    skillLevel: '' as 'beginner' | 'intermediate' | 'advanced' | 'expert' | '',
    yearsExperience: '' as number | string,
    hourlyRate: '' as number | string,
    serviceAreas: '' as string, // comma-separated
    serviceRadius: '' as number | string,
    hasVehicle: false,
    vehicleType: '',
    ownsTools: false
  })
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [errors, setErrors] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    homeBaseAddress: ''
  })

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const res = await api.get('/contractors/me')
        const c = res.data?.data
        setForm({
          firstName: c?.firstName || '',
          lastName: c?.lastName || '',
          email: c?.email || '',
          phone: c?.phone || '',
          // Ensure HTML date input friendly format (YYYY-MM-DD)
          dateOfBirth: c?.dateOfBirth ? String(c.dateOfBirth).split('T')[0] : '',
          homeBaseAddress: c?.homeBaseAddress || '',
          licenseNumber: c?.licenseNumber || '',
          licenseState: c?.licenseState || '',
          insuranceProvider: c?.insuranceProvider || '',
          emergencyContactPhone: c?.emergencyContactPhone || '',
          specializations: (c?.specializations || [])[0] || '',
          skillLevel: c?.skillLevel || '',
          yearsExperience: c?.yearsExperience ?? '',
          hourlyRate: c?.hourlyRate ?? '',
          serviceAreas: (c?.serviceAreas || []).join(', '),
          serviceRadius: c?.serviceRadius ?? '',
          hasVehicle: !!c?.hasVehicle,
          vehicleType: c?.vehicleType || '',
          ownsTools: !!c?.ownsTools
        })
        // Also load personal avatar for this contractor from /profile
        try {
          const prof = await api.get('/profile')
          console.log('Profile response:', prof.data)
          const url = prof?.data?.data?.avatar_url || null
          console.log('Extracted avatar URL from profile:', url)
          setAvatarUrl(url)
        } catch (error) {
          console.log('No profile avatar found:', error)
          setAvatarUrl(null)
        }
      } catch (error: any) {
        const message = error?.response?.data?.message || 'Failed to load contractor settings'
        toast({ title: 'Error', description: message, variant: 'destructive' })
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast({ title: 'Error', description: 'Please upload an image file', variant: 'destructive' })
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: 'Error', description: 'Image size must be less than 5MB', variant: 'destructive' })
      return
    }
    setUploadingAvatar(true)
    try {
      const formData = new FormData()
      formData.append('avatar', file)
      console.log('Uploading avatar file:', file.name, file.size, file.type)

      const resp = await api.post('/profile/upload-avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      console.log('Upload response:', resp.data)
      const newUrl = resp?.data?.data?.avatarUrl || resp?.data?.avatarUrl
      console.log('Extracted avatar URL:', newUrl)

      if (newUrl) {
        setAvatarUrl(newUrl)
        console.log('Avatar URL set to state:', newUrl)
      } else {
        console.log('No avatar URL found in response')
      }

      toast({ title: 'Success', description: 'Profile photo uploaded' })
      try {
        await fetchUserProfile?.()
      } catch (error) {
        console.log('Failed to refresh user profile')
      }
    } catch (err: any) {
      console.error('Upload error:', err)
      const msg = err?.response?.data?.message || 'Failed to upload profile photo'
      toast({ title: 'Error', description: msg, variant: 'destructive' })
    } finally {
      setUploadingAvatar(false)
      // clear file input value so same file can be re-selected
      e.currentTarget.value = ''
    }
  }

  const handleRemoveAvatar = async () => {
    setUploadingAvatar(true)
    try {
      await api.delete('/profile/avatar')
      setAvatarUrl(null)
      toast({ title: 'Success', description: 'Profile photo removed' })
      try {
        await fetchUserProfile?.()
      } catch (error) {
        console.log('Failed to refresh user profile')
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Failed to remove profile photo'
      toast({ title: 'Error', description: msg, variant: 'destructive' })
    } finally {
      setUploadingAvatar(false)
    }
  }

  // Add validation function
  const validateForm = () => {
    const newErrors = {
      firstName: '',
      lastName: '',
      dateOfBirth: '',
      homeBaseAddress: ''
    }

    let isValid = true

    // Validate firstName
    if (!form.firstName.trim()) {
      newErrors.firstName = 'First name is required'
      isValid = false
    }

    // Validate lastName
    if (!form.lastName.trim()) {
      newErrors.lastName = 'Last name is required'
      isValid = false
    }

    // Validate dateOfBirth
    if (!form.dateOfBirth.trim()) {
      newErrors.dateOfBirth = 'Date of birth is required'
      isValid = false
    }

    // Validate homeBaseAddress
    if (!form.homeBaseAddress.trim()) {
      newErrors.homeBaseAddress = 'Home base address is required'
      isValid = false
    }

    setErrors(newErrors)
    return isValid
  }

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate form before saving
    if (!validateForm()) {
      return
    }

    setSaving(true)
    try {
      await api.put('/contractors/me', {
        firstName: form.firstName || undefined,
        lastName: form.lastName || undefined,
        phone: form.phone || undefined,
        // Send ISO date (YYYY-MM-DD) if present
        dateOfBirth: form.dateOfBirth ? new Date(form.dateOfBirth).toISOString() : undefined,
        homeBaseAddress: form.homeBaseAddress || undefined,
        licenseNumber: form.licenseNumber || undefined,
        licenseState: form.licenseState || undefined,
        insuranceProvider: form.insuranceProvider || undefined,
        emergencyContactPhone: form.emergencyContactPhone || undefined,
        specializations: form.specializations ? [form.specializations] : undefined,
        skillLevel: form.skillLevel || undefined,
        yearsExperience: form.yearsExperience === '' ? undefined : Number(form.yearsExperience),
        hourlyRate: form.hourlyRate === '' ? undefined : Number(form.hourlyRate),
        serviceAreas: form.serviceAreas
          ? form.serviceAreas
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : undefined,
        serviceRadius: form.serviceRadius === '' ? undefined : Number(form.serviceRadius),
        hasVehicle: form.hasVehicle,
        vehicleType: form.vehicleType || undefined,
        ownsTools: form.ownsTools
      })
      toast({ title: 'Saved', description: 'Settings updated successfully' })
    } catch (error: any) {
      const message = error?.response?.data?.message || 'Failed to update settings'
      toast({ title: 'Error', description: message, variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-12">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              <p className="text-sm text-muted-foreground">Loading settings...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Settings</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-6" onSubmit={onSave}>
          <div className="space-y-3">
            <Label className="text-base text-[#000000] text-[14px] font-semibold">Profile Photo (Optional)</Label>
            <div className="flex items-center gap-4">
              <div className="relative">
                <Avatar className="w-[84px] h-[84px] border">
                  <AvatarImage src={avatarUrl || undefined} alt="Profile" />
                  <AvatarFallback>{/* {(form.firstName || 'U').charAt(0)} */}</AvatarFallback>
                </Avatar>
                {uploadingAvatar && (
                  <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                    <Loader2 className="h-6 w-6 text-white animate-spin" />
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="bg-[#DFE9FF] w-[139px] h-[41px] rounded-[8px] border-[1px] border-[#0051FE]"
                    onClick={() => document.getElementById('contractor-avatar-upload')?.click()}
                    disabled={uploadingAvatar}
                  >
                    {uploadingAvatar ? 'Uploading...' : 'Upload Image'}
                  </Button>
                  {avatarUrl && (
                    <Button
                      type="button"
                      variant="outline"
                      className="bg-background text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={handleRemoveAvatar}
                      disabled={uploadingAvatar}
                    >
                      Remove
                    </Button>
                  )}
                </div>
                <input
                  id="contractor-avatar-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="block font-semibold text-[14px] text-[#000000] mb-1">First name</Label>
              <Input
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px] placeholder:text-[#6B7280]"
              />
              {errors.firstName && <span className="text-red-500 text-sm font-medium">{errors.firstName}</span>}
            </div>
            <div>
              <Label className="block font-semibold text-[14px] text-[#000000] mb-1">Last name</Label>
              <Input
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px] placeholder:text-[#6B7280]"
              />
              {errors.lastName && <span className="text-red-500 text-sm font-medium">{errors.lastName}</span>}
            </div>
            <div>
              <Label className="block font-semibold text-[14px] text-[#000000] mb-1">Email</Label>
              <Input
                value={form.email}
                disabled
                className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px] bg-[#DFE9FF]"
              />
            </div>
            <div>
              <Label className="block font-semibold text-[14px] text-[#000000] mb-1">Phone</Label>
              <Input
                type="tel"
                value={form.phone}
                onChange={(e) => {
                  const value = e.target.value
                  // Allow only numbers, +, (, ), and spaces
                  const filteredValue = value.replace(/[^0-9+() ]/g, '')
                  setForm({ ...form, phone: filteredValue })
                }}
                placeholder="+1 (555) 123-4567"
                className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px] placeholder:text-[#6B7280]"
              />
            </div>
            <div>
              <Label className="block font-semibold text-[14px] text-[#000000] mb-1">Date of Birth</Label>
              <Input
                type="date"
                value={form.dateOfBirth}
                onChange={(e) => {
                  const selectedDate = e.target.value
                  if (selectedDate) {
                    const today = new Date()
                    const birthDate = new Date(selectedDate)
                    const age = today.getFullYear() - birthDate.getFullYear()
                    const monthDiff = today.getMonth() - birthDate.getMonth()

                    // Check if birthday hasn't occurred this year
                    const actualAge =
                      monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate()) ? age - 1 : age

                    if (actualAge < 18) {
                      // Don't update the date if under 18
                      return
                    }
                  }
                  setForm({ ...form, dateOfBirth: e.target.value })
                }}
                max={new Date(new Date().setFullYear(new Date().getFullYear() - 18)).toISOString().split('T')[0]}
                className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px] placeholder:text-[#6B7280]"
              />
              {errors.dateOfBirth && <span className="text-red-500 text-sm font-medium">{errors.dateOfBirth}</span>}
            </div>
            <div>
              <Label className="block font-semibold text-[14px] text-[#000000] mb-1">Home base address</Label>
              <Input
                value={form.homeBaseAddress}
                onChange={(e) => setForm({ ...form, homeBaseAddress: e.target.value })}
                className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px] placeholder:text-[#6B7280]"
              />
              {errors.homeBaseAddress && (
                <span className="text-red-500 text-sm font-medium">{errors.homeBaseAddress}</span>
              )}
            </div>
            <div>
              <Label className="block font-semibold text-[14px] text-[#000000] mb-1">License Number</Label>
              <Input
                value={form.licenseNumber}
                onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })}
                className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px] placeholder:text-[#6B7280]"
              />
            </div>
            <div>
              <Label className="block font-semibold text-[14px] text-[#000000] mb-1">License State</Label>
              <Input
                value={form.licenseState}
                onChange={(e) => setForm({ ...form, licenseState: e.target.value })}
                className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px] placeholder:text-[#6B7280]"
              />
            </div>
            <div>
              <Label className="block font-semibold text-[14px] text-[#000000] mb-1">Insurance Provider</Label>
              <Input
                value={form.insuranceProvider}
                onChange={(e) => setForm({ ...form, insuranceProvider: e.target.value })}
                className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px] placeholder:text-[#6B7280]"
              />
            </div>
            <div>
              <Label className="block font-semibold text-[14px] text-[#000000] mb-1">Emergency Contact Phone</Label>
              <Input
                type="tel"
                value={form.emergencyContactPhone}
                onChange={(e) => {
                  const value = e.target.value
                  // Allow only numbers, +, (, ), and spaces
                  const filteredValue = value.replace(/[^0-9+() ]/g, '')
                  setForm({ ...form, emergencyContactPhone: filteredValue })
                }}
                placeholder="+1 (555) 123-4567"
                className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px] placeholder:text-[#6B7280]"
              />
            </div>
            <div>
              <Label className="block font-semibold text-[14px] text-[#000000] mb-1">Specialization</Label>
              <Select
                value={form.specializations}
                onValueChange={(value) => setForm({ ...form, specializations: value })}
              >
                <SelectTrigger className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black placeholder:text-[#6B7280] font-regular text-[14px] [&>svg]:text-[#0051FE] [&>svg]:w-[18px] [&>svg]:h-[18px]">
                  <SelectValue placeholder="Select specialization" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cleaning">Cleaning</SelectItem>
                  <SelectItem value="plumbing">Plumbing</SelectItem>
                  <SelectItem value="electrical">Electrical</SelectItem>
                  <SelectItem value="hvac">HVAC</SelectItem>
                  <SelectItem value="landscaping">Landscaping</SelectItem>
                  <SelectItem value="painting">Painting</SelectItem>
                  <SelectItem value="carpentry">Carpentry</SelectItem>
                  <SelectItem value="roofing">Roofing</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="block font-semibold text-[14px] text-[#000000] mb-1">Skill Level</Label>
              <Select value={form.skillLevel} onValueChange={(value) => setForm({ ...form, skillLevel: value as any })}>
                <SelectTrigger className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black placeholder:text-[#6B7280] font-regular text-[14px] [&>svg]:text-[#0051FE] [&>svg]:w-[18px] [&>svg]:h-[18px]">
                  <SelectValue placeholder="Select skill level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                  <SelectItem value="expert">Expert</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="block font-semibold text-[14px] text-[#000000] mb-1">Years Experience</Label>
              <Input
                type="number"
                min="1"
                max="100"
                value={form.yearsExperience}
                onChange={(e) => {
                  const value = parseInt(e.target.value) || 1
                  const clampedValue = Math.min(Math.max(value, 1), 100)
                  setForm({ ...form, yearsExperience: clampedValue })
                }}
                className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px] placeholder:text-[#6B7280]"
              />
            </div>
            <div>
              <Label className="block font-semibold text-[14px] text-[#000000] mb-1">Hourly Rate</Label>
              <Input
                type="number"
                min="0"
                value={form.hourlyRate}
                onChange={(e) => {
                  const value = parseInt(e.target.value) || 0
                  const clampedValue = Math.max(value, 0)
                  setForm({ ...form, hourlyRate: clampedValue })
                }}
                className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px] placeholder:text-[#6B7280]"
              />
            </div>
            <div className="md:col-span-2">
              <Label className="block font-semibold text-[14px] text-[#000000] mb-1">
                Service Areas (comma separated)
              </Label>
              <Input
                value={form.serviceAreas}
                onChange={(e) => setForm({ ...form, serviceAreas: e.target.value })}
                className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px] placeholder:text-[#6B7280]"
              />
            </div>
            <div>
              <Label className="block font-semibold text-[14px] text-[#000000] mb-1">Service Radius (miles)</Label>
              <Input
                type="number"
                value={form.serviceRadius}
                onChange={(e) => setForm({ ...form, serviceRadius: e.target.value })}
                className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px] placeholder:text-[#6B7280]"
              />
            </div>
            <div>
              <Label className="block font-semibold text-[14px] text-[#000000] mb-1">Vehicle Type</Label>
              <Select value={form.vehicleType} onValueChange={(value) => setForm({ ...form, vehicleType: value })}>
                <SelectTrigger className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black placeholder:text-[#6B7280] font-regular text-[14px] [&>svg]:text-[#0051FE] [&>svg]:w-[18px] [&>svg]:h-[18px]">
                  <SelectValue placeholder="Select vehicle type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="car">Car</SelectItem>
                  <SelectItem value="truck">Truck</SelectItem>
                  <SelectItem value="van">Van</SelectItem>
                  <SelectItem value="suv">SUV</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="hasVehicle"
                checked={form.hasVehicle}
                onCheckedChange={(checked) => setForm({ ...form, hasVehicle: checked === true })}
              />
              <Label htmlFor="hasVehicle">Has Vehicle</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="ownsTools"
                checked={form.ownsTools}
                onCheckedChange={(checked) => setForm({ ...form, ownsTools: checked === true })}
              />
              <Label htmlFor="ownsTools">Owns Tools</Label>
            </div>
          </div>
          <div className="flex justify-center">
            <Button
              type="submit"
              disabled={saving}
              className="bg-[#0051FE] w-[139px] h-[41px] rounded-[8px] text-[#FFFFFF] font-bold text-[14px]"
            >
              Save Changes
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

export default ContractorSettings
