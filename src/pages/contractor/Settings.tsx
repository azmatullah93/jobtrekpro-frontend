import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/hooks/use-toast'
import api from '@/lib/axios'
import { Edit3, Loader2, Plus, X } from 'lucide-react'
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

  // Tags state
  const [selectedTags, setSelectedTags] = useState<Array<{ name: string; color: string }>>([])
  const [customTags, setCustomTags] = useState<Array<{ name: string; color: string }>>([])
  const [newTagName, setNewTagName] = useState('')
  const [newTagColor, setNewTagColor] = useState('#0051FE')
  const [showColorPicker, setShowColorPicker] = useState(false)
  const [hue, setHue] = useState(220)
  const [saturation, setSaturation] = useState(100)
  const [lightness, setLightness] = useState(50)
  const [opacity, setOpacity] = useState(100)

  // HSL to Hex conversion function
  const hslToHex = (h: number, s: number, l: number) => {
    h = h / 360
    s = s / 100
    l = l / 100
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1
      if (t > 1) t -= 1
      if (t < 1 / 6) return p + (q - p) * 6 * t
      if (t < 1 / 2) return q
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
      return p
    }
    let r, g, b
    if (s === 0) {
      r = g = b = l
    } else {
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s
      const p = 2 * l - q
      r = hue2rgb(p, q, h + 1 / 3)
      g = hue2rgb(p, q, h)
      b = hue2rgb(p, q, h - 1 / 3)
    }
    const toHex = (c: number) => {
      const hex = Math.round(c * 255).toString(16)
      return hex.length === 1 ? '0' + hex : hex
    }
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`
  }

  // Tag management functions
  const addCustomTag = () => {
    if (!newTagName.trim()) return
    const newTag = { name: newTagName.trim(), color: newTagColor }
    setSelectedTags(prev => [...prev, newTag])
    setCustomTags(prev => [...prev, newTag])
    setNewTagName('')
    setNewTagColor('#0051FE')
    setShowColorPicker(false)
  }

  const removeSelectedTag = (tagName: string) => {
    setSelectedTags(prev => prev.filter(tag => tag.name !== tagName))
  }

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
        
        // Load tags
        if (c?.tags && Array.isArray(c.tags)) {
          setSelectedTags(c.tags)
        }
        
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
        ownsTools: form.ownsTools,
        tags: selectedTags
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
                {avatarUrl && !uploadingAvatar && (
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-[20px] h-[20px] flex items-center justify-center transition-colors duration-200 shadow-md"
                    title="Remove avatar"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="bg-[#DFE9FF] w-[139px] h-[41px] rounded-[8px] border-[1px] border-[#0051FE]"
                  onClick={() => document.getElementById('contractor-avatar-upload')?.click()}
                  disabled={uploadingAvatar}
                >
                  {uploadingAvatar ? 'Uploading...' : 'Upload Image'}
                </Button>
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
                onChange={(e) => {
                  const value = e.target.value
                  // Allow only letters, spaces, hyphens, and apostrophes
                  const filteredValue = value.replace(/[^a-zA-Z\s'-]/g, '')
                  setForm({ ...form, firstName: filteredValue })
                }}
                className="w-full h-10 border-[1px] border-[#D1D5DB] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black font-regular text-[14px] placeholder:text-[#6B7280]"
              />
              {errors.firstName && <span className="text-red-500 text-sm font-medium">{errors.firstName}</span>}
            </div>
            <div>
              <Label className="block font-semibold text-[14px] text-[#000000] mb-1">Last name</Label>
              <Input
                value={form.lastName}
                onChange={(e) => {
                  const value = e.target.value
                  // Allow only letters, spaces, hyphens, and apostrophes
                  const filteredValue = value.replace(/[^a-zA-Z\s'-]/g, '')
                  setForm({ ...form, lastName: filteredValue })
                }}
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

          {/* Tags Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Contractor Tags</h3>
            
            {/* Show Current Tags */}
            {selectedTags.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">Current Tags</Label>
                <div className="flex flex-wrap gap-2">
                  {selectedTags.map((tag, index) => (
                    <Badge
                      key={index}
                      className="px-3 py-1 text-xs rounded-full flex items-center gap-1"
                      style={{ backgroundColor: tag.color, color: 'black' }}
                    >
                      {tag.name}
                      <X
                        size={12}
                        className="cursor-pointer hover:bg-black/10 rounded"
                        onClick={() => removeSelectedTag(tag.name)}
                      />
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Add New Tag */}
            <div className="space-y-3">
              <Label className="text-sm font-medium text-gray-700">Add New Tag</Label>
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <Input
                    placeholder="Enter tag name e.g. 'Emergency'"
                    value={newTagName}
                    onChange={(e) => setNewTagName(e.target.value)}
                    className="pr-8"
                  />
                  <Edit3 size={16} className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400" />
                </div>
                <Button
                  type="button"
                  onClick={() => setShowColorPicker(!showColorPicker)}
                  variant="outline"
                  className="px-3"
                >
                  <div
                    className="w-4 h-4 rounded border"
                    style={{ backgroundColor: newTagColor }}
                  />
                </Button>
                <Button
                  type="button"
                  onClick={addCustomTag}
                  disabled={!newTagName.trim()}
                  className="px-3"
                >
                  <Plus size={16} />
                </Button>
              </div>

              {/* Color Picker */}
              {showColorPicker && (
                <div className="p-4 border rounded-lg bg-white shadow-lg space-y-4">
                  <div className="text-sm font-medium">Choose Color</div>

                  {/* Main Color Square */}
                  <div className="relative">
                    <div
                      className="w-48 h-48 rounded border-2 border-gray-300 cursor-crosshair relative overflow-hidden"
                      style={{
                        background: `linear-gradient(to right, 
                          hsl(${hue}, 0%, 100%) 0%, 
                          hsl(${hue}, 100%, 50%) 100%
                        ), linear-gradient(to bottom, 
                          transparent 0%, 
                          hsl(${hue}, 100%, 0%) 100%
                        )`
                      }}
                      onMouseDown={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect()
                        const x = e.clientX - rect.left
                        const y = e.clientY - rect.top
                        const newSaturation = Math.round((x / rect.width) * 100)
                        const newLightness = Math.round(100 - (y / rect.height) * 100)
                        setSaturation(Math.max(0, Math.min(100, newSaturation)))
                        setLightness(Math.max(0, Math.min(100, newLightness)))
                      }}
                    >
                      <div
                        className="absolute w-4 h-4 border-2 border-white rounded-full shadow-lg pointer-events-none"
                        style={{
                          left: `${saturation}%`,
                          top: `${100 - lightness}%`,
                          transform: 'translate(-50%, -50%)',
                          backgroundColor: `hsl(${hue}, ${saturation}%, ${lightness}%)`
                        }}
                      />
                    </div>
                  </div>

                  {/* Hue Slider */}
                  <div>
                    <div className="text-xs font-medium mb-2">Hue</div>
                    <div className="relative">
                      <div
                        className="w-full h-6 rounded border border-gray-300 cursor-pointer"
                        style={{
                          background:
                            'linear-gradient(to right, #ff0000 0%, #ffff00 16.66%, #00ff00 33.33%, #00ffff 50%, #0000ff 66.66%, #ff00ff 83.33%, #ff0000 100%)'
                        }}
                        onMouseDown={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect()
                          const x = e.clientX - rect.left
                          const newHue = Math.round((x / rect.width) * 360)
                          setHue(Math.max(0, Math.min(360, newHue)))
                        }}
                      >
                        <div
                          className="absolute top-0 w-1 h-full bg-white border border-gray-400 rounded pointer-events-none"
                          style={{ left: `${(hue / 360) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Opacity Slider */}
                  <div>
                    <div className="text-xs font-medium mb-2">Opacity</div>
                    <div className="relative">
                      <div
                        className="w-full h-6 rounded border border-gray-300 cursor-pointer relative"
                        style={{
                          background: `linear-gradient(to right, 
                            transparent 0%, 
                            hsl(${hue}, ${saturation}%, ${lightness}%) 100%
                          ), 
                          repeating-conic-gradient(#808080 0% 25%, transparent 0% 50%) 50% / 8px 8px`
                        }}
                        onMouseDown={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect()
                          const x = e.clientX - rect.left
                          const newOpacity = Math.round((x / rect.width) * 100)
                          setOpacity(Math.max(0, Math.min(100, newOpacity)))
                        }}
                      >
                        <div
                          className="absolute top-0 w-1 h-full bg-white border border-gray-400 rounded pointer-events-none"
                          style={{ left: `${opacity}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Color Preview */}
                  <div className="flex items-center gap-2">
                    <div className="text-xs font-medium">Preview:</div>
                    <div
                      className="w-8 h-8 rounded border border-gray-300"
                      style={{
                        backgroundColor: `hsla(${hue}, ${saturation}%, ${lightness}%, ${opacity / 100})`
                      }}
                    />
                    <div className="text-xs text-gray-600">
                      {hslToHex(hue, saturation, lightness)}
                    </div>
                  </div>

                  {/* Update color when sliders change */}
                  <div className="hidden">
                    {(() => {
                      const newColor = hslToHex(hue, saturation, lightness)
                      if (newColor !== newTagColor) {
                        setNewTagColor(newColor)
                      }
                      return null
                    })()}
                  </div>
                </div>
              )}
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
