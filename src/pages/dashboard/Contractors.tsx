import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import api from '@/lib/axios'
import { cn } from '@/lib/utils'
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Edit3, Users, X } from 'lucide-react'
import { useEffect, useState } from 'react'

interface ContractorProfile {
    avatarUrl: any
    id: string
    firstName: string
    lastName: string
    email: string
    phone: string
    dateOfBirth?: string
    specializations: string[]
    skillLevel: string
    yearsExperience: number
    hourlyRate: number
    homeBaseAddress: string
    serviceRadius: number
    serviceAreas: string[]
    hasVehicle: boolean
    vehicleType: string
    ownsTools: boolean
    licenseNumber: string
    licenseState: string
    insuranceProvider?: string
    emergencyContactName?: string
    emergencyContactPhone?: string
    status: 'pending' | 'approved' | 'rejected' | 'suspended'
    onboardingCompleted: boolean
    createdAt: string
    lastActive: string
    creatorName?: string
    creatorEmail?: string
}

const Contractors = () => {
    const { toast } = useToast()
    const [contractors, setContractors] = useState<ContractorProfile[]>([])
    const [loading, setLoading] = useState(true)
    const [isOnboardingOpen, setIsOnboardingOpen] = useState(false)
    const [onboardingStep, setOnboardingStep] = useState(1)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [selectedContractor, setSelectedContractor] = useState<ContractorProfile | null>(null)
    const [isDetailsOpen, setIsDetailsOpen] = useState(false)
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
    const [isEditOnboarding, setIsEditOnboarding] = useState(false)
    const [isPendingOpen, setIsPendingOpen] = useState(false)
    const [isPendingDetailsOpen, setIsPendingDetailsOpen] = useState(false)
    const [showInlineDetails, setShowInlineDetails] = useState(false)
    // Contractor Step 3 Tags (replicate job tags UI)
    const [contractorSelectedTags, setContractorSelectedTags] = useState<Array<{ name: string; color: string }>>([])
    const [contractorCustomTags, setContractorCustomTags] = useState<Array<{ name: string; color: string }>>([])
    const [contractorNewTagName, setContractorNewTagName] = useState('')
    const [contractorNewTagColor, setContractorNewTagColor] = useState('#0051FE')
    const [contractorShowColorPicker, setContractorShowColorPicker] = useState(false)
    const [contractorHue, setContractorHue] = useState(220)
    const [contractorSaturation, setContractorSaturation] = useState(100)
    const [contractorLightness, setContractorLightness] = useState(50)
    const [contractorOpacity, setContractorOpacity] = useState(100)

    const contractorSuggestedTags = [
        { name: 'Urgent', color: '#EF4444' },
        { name: 'Regular', color: '#10B981' },
        { name: 'Maintenance', color: '#3B82F6' },
        { name: 'Emergency', color: '#F59E0B' },
        { name: 'Installation', color: '#8B5CF6' },
        { name: 'Repair', color: '#EC4899' }
    ]
    const contractorAllAvailableTags = [...contractorSuggestedTags, ...contractorCustomTags]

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

    useEffect(() => {
        const hexColor = hslToHex(contractorHue, contractorSaturation, contractorLightness)
        setContractorNewTagColor(hexColor)
    }, [contractorHue, contractorSaturation, contractorLightness])

    const contractorAddCustomTag = () => {
        if (!contractorNewTagName.trim()) return
        const tagExists = contractorCustomTags.some(
            (tag) => tag.name.toLowerCase() === contractorNewTagName.toLowerCase()
        )
        if (tagExists) return
        const newTag = { name: contractorNewTagName.trim(), color: contractorNewTagColor }
        setContractorCustomTags([...contractorCustomTags, newTag])
        setContractorSelectedTags([...contractorSelectedTags, newTag]) // Auto-select when added
        setContractorNewTagName('')
        setContractorShowColorPicker(false)
    }

    const contractorToggleTagSelection = (tag: { name: string; color: string }) => {
        const isSelected = contractorSelectedTags.some((t) => t.name === tag.name)
        if (isSelected) {
            setContractorSelectedTags([]) // single-select like job UI
        } else {
            setContractorSelectedTags([tag])
        }
    }

    const contractorRemoveSelectedTag = (tagName: string) => {
        setContractorSelectedTags(contractorSelectedTags.filter((t) => t.name !== tagName))
    }

    const contractorConfirmDeleteTag = (tag: { name: string; color: string }) => {
        setContractorTagToDelete(tag)
    }

    const [contractorTagToDelete, setContractorTagToDelete] = useState<{ name: string; color: string } | null>(null)
    const contractorDeleteTag = () => {
        if (!contractorTagToDelete) return
        setContractorCustomTags(contractorCustomTags.filter((t) => t.name !== contractorTagToDelete.name))
        setContractorSelectedTags(contractorSelectedTags.filter((t) => t.name !== contractorTagToDelete.name))
        setContractorTagToDelete(null)
    }
    const contractorCancelDeleteTag = () => setContractorTagToDelete(null)

    // Helper function to normalize avatar URL
    const normalizeAvatarUrl = (url: string | null | undefined): string | null => {
        if (!url || url === 'null' || url === '') return null

        // If it's already a full URL, return as is
        if (url.startsWith('http://') || url.startsWith('https://')) {
            return url
        }

        // If it's a relative path, convert to full URL
        if (url.startsWith('/')) {
            return `${window.location.origin}${url}`
        }

        // If it's just a filename, assume it's in the uploads directory
        return `${window.location.origin}/uploads/${url}`
    }

    const [newContractor, setNewContractor] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        dateOfBirth: '',
        specializations: [],
        skillLevel: '',
        yearsExperience: 0,
        hourlyRate: 0,
        homeBaseAddress: '',
        serviceRadius: 25,
        serviceAreas: [],
        hasVehicle: false,
        vehicleType: '',
        ownsTools: false,
        licenseNumber: '',
        licenseState: '',
        insuranceProvider: '',
        emergencyContactName: '',
        emergencyContactPhone: ''
    })

    const loadContractors = async () => {
        console.log('🔄 Loading contractors...')
        setLoading(true)
        try {
            const response = await api.get('/contractors')
            const data = response.data.data

            // Debug raw contractor data from backend
            console.log('🔄 Raw contractor data from backend:', data)
            if (Array.isArray(data)) {
                data.forEach((contractor, index) => {
                    console.log(`Raw contractor ${index + 1}:`, {
                        name: `${contractor.firstName} ${contractor.lastName}`,
                        avatar_url: contractor.avatar_url,
                        avatarUrl: contractor.avatarUrl,
                        user: contractor.user,
                        metadata: contractor.user?.metadata
                    })
                })
            }

            const transformedData = (data || []).map(
                (contractor: {
                    id: string
                    firstName: string
                    lastName: string
                    email: string
                    phone?: string | null
                    dateOfBirth?: string | null
                    specializations?: string[]
                    skillLevel?: string | null
                    yearsExperience?: number | null
                    hourlyRate?: number | null
                    homeBaseAddress?: string | null
                    serviceRadius?: number | null
                    serviceAreas?: string[]
                    hasVehicle?: boolean | null
                    vehicleType?: string | null
                    ownsTools?: boolean | null
                    licenseNumber?: string | null
                    licenseState?: string | null
                    insuranceProvider?: string | null
                    emergencyContactName?: string | null
                    emergencyContactPhone?: string | null
                    status: 'pending' | 'approved' | 'rejected' | 'suspended'
                    createdAt?: string
                    lastActive?: string
                    avatarUrl?: string | null
                    avatar_url?: string | null
                    creator_name?: string | null
                    creator_email?: string | null
                }) => ({
                    id: contractor.id,
                    firstName: contractor.firstName,
                    lastName: contractor.lastName,
                    email: contractor.email,
                    phone: contractor.phone || '',
                    dateOfBirth: contractor.dateOfBirth?.split('T')[0] || '',
                    specializations: contractor.specializations || [],
                    skillLevel: contractor.skillLevel || '',
                    yearsExperience: contractor.yearsExperience || 0,
                    hourlyRate: contractor.hourlyRate || 0,
                    homeBaseAddress: contractor.homeBaseAddress || '',
                    serviceRadius: contractor.serviceRadius || 25,
                    serviceAreas: contractor.serviceAreas || [],
                    hasVehicle: contractor.hasVehicle || false,
                    vehicleType: contractor.vehicleType || '',
                    ownsTools: contractor.ownsTools || false,
                    licenseNumber: contractor.licenseNumber || '',
                    licenseState: contractor.licenseState || '',
                    insuranceProvider: contractor.insuranceProvider || '',
                    emergencyContactName: contractor.emergencyContactName || '',
                    emergencyContactPhone: contractor.emergencyContactPhone || '',
                    status: contractor.status as 'pending' | 'approved' | 'rejected' | 'suspended',
                    onboardingCompleted: true,
                    createdAt: contractor.createdAt?.split('T')[0] || '',
                    lastActive: contractor.lastActive?.split('T')[0] || '',
                    // pass through avatar for cards/details
                    avatarUrl: normalizeAvatarUrl(contractor.avatar_url || contractor.avatarUrl) || undefined,
                    creatorName: contractor.creator_name || 'Unknown',
                    creatorEmail: contractor.creator_email || null
                })
            )
            console.log('🔄 Transformed contractors:', transformedData)

            // Debug avatar data for contractors
            transformedData.forEach((contractor, index) => {
                console.log(`Contractor ${index + 1} avatar data:`, {
                    name: `${contractor.firstName} ${contractor.lastName}`,
                    avatarUrl: contractor.avatarUrl,
                    hasAvatar: !!contractor.avatarUrl && contractor.avatarUrl !== 'null' && contractor.avatarUrl !== ''
                })
            })

            setContractors(transformedData)
        } catch (error) {
            console.error('💥 Exception in loadContractors:', error)
            setContractors([])
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadContractors()
    }, [])

    const approvedContractors = contractors.filter((c) => c.status === 'approved')
    const pendingContractors = contractors.filter((c) => c.status === 'pending')
    const rejectedContractors = contractors.filter((c) => c.status === 'rejected')
    const displayedContractors = contractors.filter((c) => ['approved', 'rejected'].includes(c.status))

    // Responsive pagination layout for Contractor Directory
    const [layoutConfig, setLayoutConfig] = useState({ cardsPerRow: 4, rowsPerPage: 2 })
    const cardsPerPage = layoutConfig.cardsPerRow * layoutConfig.rowsPerPage
    const [currentPage, setCurrentPage] = useState(0)

    useEffect(() => {
        if (typeof window === 'undefined') return

        const calculateLayout = () => {
            const width = window.innerWidth
            if (width >= 1536) {
                return { cardsPerRow: 4, rowsPerPage: 2 }
            }
            if (width >= 1280) {
                return { cardsPerRow: 3, rowsPerPage: 2 }
            }
            if (width >= 768) {
                return { cardsPerRow: 2, rowsPerPage: 2 }
            }
            return { cardsPerRow: 1, rowsPerPage: 2 }
        }

        const applyLayout = () => {
            const next = calculateLayout()
            setLayoutConfig((prev) =>
                prev.cardsPerRow === next.cardsPerRow && prev.rowsPerPage === next.rowsPerPage ? prev : next
            )
        }

        applyLayout()
        window.addEventListener('resize', applyLayout)
        return () => window.removeEventListener('resize', applyLayout)
    }, [])

    const totalPages = Math.max(1, Math.ceil(displayedContractors.length / cardsPerPage))

    useEffect(() => {
        if (currentPage > totalPages - 1) {
            setCurrentPage(totalPages - 1)
        }
    }, [totalPages])

    const goPrev = () => setCurrentPage((p) => Math.max(0, p - 1))
    const goNext = () => setCurrentPage((p) => Math.min(totalPages - 1, p + 1))

    // Compute a sliding window of visible page indices (show up to 1 number)
    const MAX_VISIBLE_PAGES = 1
    const visiblePageIndices = (() => {
        const pages: number[] = []
        if (totalPages <= MAX_VISIBLE_PAGES) {
            for (let i = 0; i < totalPages; i++) pages.push(i)
            return pages
        }
        let start = Math.max(0, currentPage - Math.floor(MAX_VISIBLE_PAGES / 2))
        let end = start + MAX_VISIBLE_PAGES - 1
        if (end > totalPages - 1) {
            end = totalPages - 1
            start = end - (MAX_VISIBLE_PAGES - 1)
        }
        for (let i = start; i <= end; i++) pages.push(i)
        return pages
    })()

    const nextStep = () => {
        // Validate step 1 fields before proceeding
        if (onboardingStep === 1) {
            setFieldErrors({})

            // Validate all required fields for step 1
            const errors: Record<string, string> = {}

            if (!newContractor.firstName?.trim()) {
                errors.firstName = 'First name is required'
            }
            if (!newContractor.lastName?.trim()) {
                errors.lastName = 'Last name is required'
            }
            if (!newContractor.email?.trim()) {
                errors.email = 'Email is required'
            }
            if (!newContractor.phone?.trim()) {
                errors.phone = 'Phone number is required'
            }
            if (!newContractor.dateOfBirth?.trim()) {
                errors.dateOfBirth = 'Date of birth is required'
            }
            if (!newContractor.homeBaseAddress?.trim()) {
                errors.homeBaseAddress = 'Home base address is required'
            }

            // If there are validation errors, show them and don't proceed
            if (Object.keys(errors).length > 0) {
                setFieldErrors(errors)
                toast({
                    title: 'Required fields missing',
                    description: 'Please fill in all required fields before proceeding',
                    variant: 'destructive'
                })
                return
            }
        }

        // Validate step 2 fields before proceeding
        if (onboardingStep === 2) {
            setFieldErrors({})

            // Validate all required fields for step 2
            const errors: Record<string, string> = {}

            if (!newContractor.specializations || newContractor.specializations.length === 0) {
                errors.specializations = 'Specialization is required'
            }
            if (!newContractor.skillLevel?.trim()) {
                errors.skillLevel = 'Skill level is required'
            }
            if (
                !newContractor.yearsExperience ||
                newContractor.yearsExperience < 1 ||
                newContractor.yearsExperience > 100
            ) {
                errors.yearsExperience = 'Years of experience must be between 1 and 100'
            }
            if (!newContractor.hourlyRate || newContractor.hourlyRate <= 0) {
                errors.hourlyRate = 'Hourly rate is required'
            }
            if (!newContractor.phone || newContractor.phone.trim() === '') {
                errors.phone = 'Phone number is required'
            }

            // If there are validation errors, show them and don't proceed
            if (Object.keys(errors).length > 0) {
                setFieldErrors(errors)
                toast({
                    title: 'Required fields missing',
                    description: 'Please fill in all required fields before proceeding',
                    variant: 'destructive'
                })
                return
            }
        }

        // Validate step 3 fields before proceeding
        if (onboardingStep === 3) {
            setFieldErrors({})

            // Validate all required fields for step 3
            const errors: Record<string, string> = {}

            // If they have a vehicle, vehicle type is required
            if (newContractor.hasVehicle && !newContractor.vehicleType?.trim()) {
                errors.vehicleType = 'Vehicle type is required when you have a reliable vehicle'
            }

            // If they own tools, tools/equipment details are required
            if (newContractor.ownsTools && !newContractor.ownsTools) {
                errors.ownsTools = 'Please provide details about your tools/equipment'
            }

            // If there are validation errors, show them and don't proceed
            if (Object.keys(errors).length > 0) {
                setFieldErrors(errors)
                toast({
                    title: 'Required fields missing',
                    description: 'Please fill in all required fields before proceeding',
                    variant: 'destructive'
                })
                return
            }
        }

        if (onboardingStep < 4) {
            setOnboardingStep(onboardingStep + 1)
        }
    }

    const prevStep = () => {
        if (onboardingStep > 1) {
            setOnboardingStep(onboardingStep - 1)
        }
    }

    const handleRejectContractor = async (contractorId: string) => {
        try {
            await api.patch(`/contractors/${contractorId}/reject`)

            // Update local state
            setContractors(contractors.map((c) => (c.id === contractorId ? { ...c, status: 'rejected' } : c)))

            toast({
                title: 'Success',
                description: 'Contractor rejected',
                variant: 'default'
            })
        } catch (error: unknown) {
            console.error('Error rejecting contractor:', error)
            const err = error as { response?: { data?: { message?: string } } }
            const errorMessage = err.response?.data?.message || 'Failed to reject contractor'
            toast({
                title: 'Error',
                description: errorMessage,
                variant: 'destructive'
            })
        }
    }

    const handleDeleteContractor = async (contractorId: string) => {
        if (!confirm('Are you sure you want to permanently delete this contractor? This action cannot be undone.')) {
            return
        }

        try {
            const response = await api.delete(`/contractors/${contractorId}`)

            // Update local state
            setContractors(contractors.filter((c) => c.id !== contractorId))

            toast({
                title: 'Success',
                description: 'Contractor deleted successfully',
                variant: 'default'
            })

            // Close details modal if this contractor was selected
            if (selectedContractor?.id === contractorId) {
                setIsDetailsOpen(false)
                setSelectedContractor(null)
            }
        } catch (error: unknown) {
            console.error('Error deleting contractor:', error)
            const err = error as { response?: { data?: { message?: string } } }
            const errorMessage = err.response?.data?.message || 'Failed to delete contractor'
            toast({
                title: 'Error',
                description: errorMessage,
                variant: 'destructive'
            })
        }
    }

    const openContractorDetails = (contractor: ContractorProfile) => {
        setSelectedContractor(contractor)
        setIsDetailsOpen(false)
        setShowInlineDetails(true)
    }

    const handleCompleteOnboarding = async () => {
        console.log('🚀 Submit button clicked!')

        if (isSubmitting) {
            console.log('Already submitting, ignoring click')
            return
        }

        setIsSubmitting(true)
        setFieldErrors({})
        console.log('🔄 Setting isSubmitting to true')

        try {
            // Validate required fields (show one-by-one, stop at the first missing)
            console.log('🔍 Validating fields...')
            if (!newContractor.firstName) {
                setFieldErrors({ firstName: 'First name is required' })
                toast({ title: 'First name is required', variant: 'destructive' })
                setIsSubmitting(false)
                return
            }
            if (!newContractor.lastName) {
                setFieldErrors({ lastName: 'Last name is required' })
                toast({ title: 'Last name is required', variant: 'destructive' })
                setIsSubmitting(false)
                return
            }
            if (!newContractor.email) {
                setFieldErrors({ email: 'Email is required' })
                toast({ title: 'Email is required', variant: 'destructive' })
                setIsSubmitting(false)
                return
            }
            // Frontend duplicate email guard
            const normalizedNewEmail = newContractor.email.trim().toLowerCase()
            const isDuplicate = contractors.some((c) => (c.email || '').trim().toLowerCase() === normalizedNewEmail)
            if (isDuplicate) {
                setFieldErrors({ email: 'A contractor with this email already exists' })
                toast({
                    title: 'Duplicate email',
                    description: 'A contractor with this email already exists',
                    variant: 'destructive'
                })
                setIsSubmitting(false)
                return
            }
            if (!newContractor.homeBaseAddress.trim()) {
                setFieldErrors({ homeBaseAddress: 'Home base address is required' })
                toast({ title: 'Home base address is required', variant: 'destructive' })
                setIsSubmitting(false)
                return
            }
            console.log('✅ Validation passed')

            // Prepare contractor data (send nulls for empty optional fields)
            const contractorData = {
                firstName: newContractor.firstName, // camelCase
                lastName: newContractor.lastName, // camelCase
                email: newContractor.email,
                phone: newContractor.phone || null,
                dateOfBirth: newContractor.dateOfBirth || null, // camelCase
                specializations: newContractor.specializations,
                skillLevel: newContractor.skillLevel || null, // camelCase
                yearsExperience: newContractor.yearsExperience || null, // camelCase
                hourlyRate: newContractor.hourlyRate || null, // camelCase
                homeBaseAddress: newContractor.homeBaseAddress, // camelCase
                serviceRadius: newContractor.serviceRadius || null, // camelCase
                serviceAreas: newContractor.serviceAreas || [], // camelCase
                hasVehicle: newContractor.hasVehicle || false, // camelCase
                vehicleType: newContractor.vehicleType || null, // camelCase
                ownsTools: newContractor.ownsTools || false, // camelCase
                licenseNumber: newContractor.licenseNumber?.trim() ? newContractor.licenseNumber : null,
                licenseState: newContractor.licenseState?.trim() ? newContractor.licenseState : null,
                insuranceProvider: newContractor.insuranceProvider || null, // camelCase
                emergencyContactName: newContractor.emergencyContactName || null, // camelCase
                emergencyContactPhone: newContractor.emergencyContactPhone || null, // camelCase
                tags: contractorSelectedTags, // Add selected tags to database
                status: 'pending'
            }
            console.log('💾 Inserting contractor data:', contractorData)

            // Insert into database
            const response = await api.post('/contractors', contractorData)
            const data = response.data.data

            console.log('✅ Contractor inserted successfully:', data)

            // Success! Don't wait for email
            console.log('🎉 Onboarding completed successfully')
            toast({
                title: 'Success!',
                description: 'Contractor onboarded successfully!',
                variant: 'default'
            })

            // Reset form and close modal
            setIsOnboardingOpen(false)
            setOnboardingStep(1)
            setNewContractor({
                firstName: '',
                lastName: '',
                email: '',
                phone: '',
                dateOfBirth: '',
                specializations: [],
                skillLevel: '',
                yearsExperience: 0,
                hourlyRate: 0,
                homeBaseAddress: '',
                serviceRadius: 25,
                serviceAreas: [],
                hasVehicle: false,
                vehicleType: '',
                ownsTools: false,
                licenseNumber: '',
                licenseState: '',
                insuranceProvider: '',
                emergencyContactName: '',
                emergencyContactPhone: ''
            })
            // Reset contractor tags
            setContractorSelectedTags([])
            setContractorCustomTags([])
            setContractorNewTagName('')
            setContractorNewTagColor('#0051FE')
            setContractorShowColorPicker(false)

            // Reload contractors list
            await loadContractors()
        } catch (error: unknown) {
            console.error('💥 Unexpected error:', error)
            const err = error as { response?: { data?: { data?: { details?: string[] }; message?: string } } }
            const details: string[] | undefined = err?.response?.data?.data?.details
            if (details && details.length) {
                const parsed: Record<string, string> = {}
                details.forEach((msg) => {
                    const m = msg.match(/"([^"]+)"/)
                    const key = m && m[1] ? m[1] : 'form'
                    parsed[key] = msg
                })
                setFieldErrors(parsed)
                toast({
                    title: 'Please fix the highlighted fields',
                    description: details[0],
                    variant: 'destructive'
                })
            } else {
                const baseMessage: string =
                    err?.response?.data?.message || (error as { message?: string }).message || 'Something went wrong'
                toast({
                    title: 'Error',
                    description: baseMessage,
                    variant: 'destructive'
                })
            }
        } finally {
            console.log('🏁 Setting isSubmitting to false')
            setIsSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen bg-gradient-secondary/20">
            {!showInlineDetails && (
                <div>
                    <div className="mx-auto">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                            <div className="flex-1 min-w-0 ">
                                <h1 className="lg:text-[30px] text-[24px] font-bold tracking-tight mb-[14px] lg:mb-[8px] text-[#000000]">
                                    Contractor Management
                                </h1>
                                <p className=" text-[14px] font-regular text-[#6B7280] leading-[1.4]">
                                    Manage your contractor network, review applications, and track performance
                                </p>
                            </div>

                            <div className="mt-4 md:mt-0 flex space-x-3">
                                <Dialog
                                    open={isOnboardingOpen}
                                    onOpenChange={(open) => {
                                        setIsOnboardingOpen(open)
                                        if (!open) {
                                            setOnboardingStep(1)
                                            setFieldErrors({})
                                            setIsSubmitting(false)
                                            setNewContractor({
                                                firstName: '',
                                                lastName: '',
                                                email: '',
                                                phone: '',
                                                dateOfBirth: '',
                                                specializations: [],
                                                skillLevel: '',
                                                yearsExperience: 0,
                                                hourlyRate: 0,
                                                homeBaseAddress: '',
                                                serviceRadius: 25,
                                                serviceAreas: [],
                                                hasVehicle: false,
                                                vehicleType: '',
                                                ownsTools: false,
                                                licenseNumber: '',
                                                licenseState: '',
                                                insuranceProvider: '',
                                                emergencyContactName: '',
                                                emergencyContactPhone: ''
                                            })
                                            // Reset contractor tags
                                            setContractorSelectedTags([])
                                            setContractorCustomTags([])
                                            setContractorNewTagName('')
                                            setContractorNewTagColor('#0051FE')
                                            setContractorShowColorPicker(false)
                                        } else {
                                            // Opening fresh: ensure step and errors reset too
                                            setOnboardingStep(1)
                                            setFieldErrors({})
                                        }
                                    }}
                                >
                                    <DialogTrigger asChild>
                                        <Button className="bg-[#0051FE] pt-[11.5px] pb-[12.5px] pr-[15px] pl-[14px] text-sm font-bold text-white w-[137px] h-[41px] rounded-[8px]">
                                            + Add Contractor
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent className="w-full sm:w-[90vw] lg:w-[80vw] max-w-[100vw] max-h-[90vh] rounded-xl overflow-y-auto p-6 sm:p-10 lg:p-14 flex flex-col [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                                        <DialogHeader className="mb-4 sm:mb-6">
                                            <DialogTitle className="text-2xl sm:text-[38px] lg:text-[45px] font-bold leading-tight sm:leading-[44px] lg:leading-[49.95px] text-center mb-6 sm:mb-8">
                                                Contractor Onboarding
                                            </DialogTitle>

                                            {/* Steps Indicator */}
                                            <div className="mt-8 sm:mt-12 mb-6 sm:mb-8">
                                                <div className="flex justify-center">
                                                    <div className="flex flex-col items-center w-full px-2 sm:px-0">
                                                        {/* Colored background div - same width as four lines (169px * 4 = 676px) */}
                                                        <div className="hidden sm:block w-[686px] h-[48px] bg-[#F6F7F9]"></div>

                                                        {/* Step indicator lines and labels */}
                                                        <div className="mt-4 sm:mt-0 flex items-start justify-between gap-4 sm:gap-1 overflow-x-auto w-full max-w-[686px] [&::-webkit-scrollbar]:hidden">
                                                            {[
                                                                'Personal Information',
                                                                'Skills & Experience',
                                                                'Location & Equipment',
                                                                'Vehicle & Insurance'
                                                            ].map((step, index) => (
                                                                <div
                                                                    key={index}
                                                                    className="flex flex-col items-center flex-shrink-0 w-[130px] sm:w-[150px] lg:w-[169px]"
                                                                >
                                                                    {/* Step indicator line */}
                                                                    <div
                                                                        className={`w-full h-[6px] sm:h-[8px] rounded-full ${
                                                                            index + 1 < onboardingStep
                                                                                ? 'bg-[#0051FE]'
                                                                                : index + 1 === onboardingStep
                                                                                  ? 'bg-[#0051FE]'
                                                                                  : 'bg-[#E0EAFE]'
                                                                        }`}
                                                                    ></div>
                                                                    {/* Step label */}
                                                                    <span className="mt-2 text-center font-medium text-black text-xs sm:text-sm">
                                                                        Step {index + 1} - {step}
                                                                    </span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </DialogHeader>

                                        {onboardingStep === 1 && (
                                            <div className="space-y-6">
                                                <h3 className="text-lg font-semibold">Personal Information</h3>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div>
                                                        <Label
                                                            htmlFor="firstName"
                                                            className="block font-semibold text-[14px] text-[#000000] mb-1"
                                                        >
                                                            First Name <span className="text-destructive">*</span>
                                                        </Label>
                                                        <Input
                                                            id="firstName"
                                                            value={newContractor.firstName}
                                                            onChange={(e) =>
                                                                setNewContractor({
                                                                    ...newContractor,
                                                                    firstName: e.target.value
                                                                })
                                                            }
                                                            placeholder="Enter first name"
                                                            className="w-full h-[50px] rounded-[10px] border-[#686D76] border-[1px] py-11px px-15px justify-start text-black text-base font-normal placeholder:text-[#686D76] focus-visible:ring-[#6B7280]"
                                                        />
                                                        {fieldErrors.firstName && (
                                                            <p className="text-sm text-destructive mt-1">
                                                                {fieldErrors.firstName}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <Label
                                                            htmlFor="lastName"
                                                            className="block font-semibold text-[14px] text-[#000000] mb-1"
                                                        >
                                                            Last Name <span className="text-destructive">*</span>
                                                        </Label>
                                                        <Input
                                                            id="lastName"
                                                            value={newContractor.lastName}
                                                            onChange={(e) =>
                                                                setNewContractor({
                                                                    ...newContractor,
                                                                    lastName: e.target.value
                                                                })
                                                            }
                                                            placeholder="Enter last name"
                                                            className="w-full h-[50px] rounded-[10px] border-[#686D76] border-[1px] py-11px px-15px justify-start text-black text-base font-normal placeholder:text-[#686D76] focus-visible:ring-[#6B7280]"
                                                        />
                                                        {fieldErrors.lastName && (
                                                            <p className="text-sm text-destructive mt-1">
                                                                {fieldErrors.lastName}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <Label
                                                            htmlFor="email"
                                                            className="block font-semibold text-[14px] text-[#000000] mb-1"
                                                        >
                                                            Email <span className="text-destructive">*</span>
                                                        </Label>
                                                        <Input
                                                            id="email"
                                                            type="email"
                                                            value={newContractor.email}
                                                            onChange={(e) =>
                                                                setNewContractor({
                                                                    ...newContractor,
                                                                    email: e.target.value
                                                                })
                                                            }
                                                            placeholder="contractor@email.com"
                                                            className="w-full h-[50px] rounded-[10px] border-[#686D76] border-[1px] py-11px px-15px justify-start text-black text-base font-normal placeholder:text-[#686D76] focus-visible:ring-[#6B7280]"
                                                        />
                                                        {fieldErrors.email && (
                                                            <p className="text-sm text-destructive mt-1">
                                                                {fieldErrors.email}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <Label
                                                            htmlFor="phone"
                                                            className="block font-semibold text-[14px] text-[#000000] mb-1"
                                                        >
                                                            Phone Number <span className="text-destructive">*</span>
                                                        </Label>
                                                        <Input
                                                            id="phone"
                                                            type="tel"
                                                            value={newContractor.phone}
                                                            onChange={(e) => {
                                                                const value = e.target.value
                                                                // Allow only numbers, +, (, ), and spaces
                                                                const filteredValue = value.replace(/[^0-9+() ]/g, '')
                                                                setNewContractor({
                                                                    ...newContractor,
                                                                    phone: filteredValue
                                                                })
                                                            }}
                                                            placeholder="+1 (555) 123-4567"
                                                            className="w-full h-[50px] rounded-[10px] border-[#686D76] border-[1px] py-11px px-15px justify-start text-black text-base font-normal placeholder:text-[#686D76] focus-visible:ring-[#6B7280]"
                                                        />
                                                        {fieldErrors.phone && (
                                                            <p className="text-sm text-destructive mt-1">
                                                                {fieldErrors.phone}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <Label
                                                            htmlFor="dateOfBirth"
                                                            className="block font-semibold text-[14px] text-[#000000] mb-1"
                                                        >
                                                            Date of Birth <span className="text-destructive">*</span>
                                                        </Label>
                                                        <Input
                                                            id="dateOfBirth"
                                                            type="date"
                                                            value={newContractor.dateOfBirth}
                                                            onChange={(e) => {
                                                                const selectedDate = e.target.value
                                                                if (selectedDate) {
                                                                    const today = new Date()
                                                                    const birthDate = new Date(selectedDate)
                                                                    const age =
                                                                        today.getFullYear() - birthDate.getFullYear()
                                                                    const monthDiff =
                                                                        today.getMonth() - birthDate.getMonth()

                                                                    // Check if birthday hasn't occurred this year
                                                                    const actualAge =
                                                                        monthDiff < 0 ||
                                                                        (monthDiff === 0 &&
                                                                            today.getDate() < birthDate.getDate())
                                                                            ? age - 1
                                                                            : age

                                                                    if (actualAge < 18) {
                                                                        // Don't update the date if under 18, but show error
                                                                        return
                                                                    }
                                                                }
                                                                setNewContractor({
                                                                    ...newContractor,
                                                                    dateOfBirth: e.target.value
                                                                })
                                                            }}
                                                            max={
                                                                new Date(
                                                                    new Date().setFullYear(
                                                                        new Date().getFullYear() - 18
                                                                    )
                                                                )
                                                                    .toISOString()
                                                                    .split('T')[0]
                                                            }
                                                            className="w-full h-[50px] rounded-[10px] border-[#686D76] border-[1px] py-11px px-15px justify-start text-black text-base font-normal placeholder:text-[#686D76] focus-visible:ring-[#6B7280]"
                                                        />
                                                        {fieldErrors.dateOfBirth && (
                                                            <p className="text-sm text-destructive mt-1">
                                                                {fieldErrors.dateOfBirth}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <Label
                                                            htmlFor="homeBaseAddress"
                                                            className="block font-semibold text-[14px] text-[#000000] mb-1"
                                                        >
                                                            Home Base Address{' '}
                                                            <span className="text-destructive">*</span>
                                                        </Label>
                                                        <Input
                                                            id="homeBaseAddress"
                                                            value={newContractor.homeBaseAddress}
                                                            onChange={(e) =>
                                                                setNewContractor({
                                                                    ...newContractor,
                                                                    homeBaseAddress: e.target.value
                                                                })
                                                            }
                                                            placeholder="123 Main St, City, State, ZIP"
                                                            className="w-full h-[50px] rounded-[10px] border-[#686D76] border-[1px] py-11px px-15px justify-start text-black text-base font-normal placeholder:text-[#686D76] focus-visible:ring-[#6B7280]"
                                                        />
                                                        {fieldErrors.homeBaseAddress && (
                                                            <p className="text-sm text-destructive mt-1">
                                                                {fieldErrors.homeBaseAddress}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="flex justify-center">
                                                    <Button
                                                        onClick={nextStep}
                                                        className="bg-blue-600 h-[41px] rounded-[8px] font-bold text-[14px] hover:bg-blue-700"
                                                    >
                                                        Next: Skills & Experience
                                                    </Button>
                                                </div>
                                            </div>
                                        )}

                                        {onboardingStep === 2 && (
                                            <div className="space-y-6">
                                                <h3 className="text-lg font-semibold">Skills & Experience</h3>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div>
                                                        <Label
                                                            htmlFor="specializations"
                                                            className="block font-semibold text-[14px] text-[#000000] mb-1"
                                                        >
                                                            Specializations <span className="text-destructive">*</span>
                                                        </Label>
                                                        <Select
                                                            value={newContractor.specializations[0] ?? undefined}
                                                            onValueChange={(value) =>
                                                                setNewContractor({
                                                                    ...newContractor,
                                                                    specializations: [value]
                                                                })
                                                            }
                                                        >
                                                            <SelectTrigger className="w-full h-[50px] border-[1px] border-[#686D76] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black placeholder:text-[#6B7280] font-regular text-[14px] [&>svg]:text-[#0051FE] [&>svg]:w-[18px] [&>svg]:h-[18px] focus-visible:ring-[#6B7280]">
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
                                                        {fieldErrors.specializations && (
                                                            <p className="text-sm text-destructive mt-1">
                                                                {fieldErrors.specializations}
                                                            </p>
                                                        )}
                                                    </div>

                                                    <div>
                                                        <Label
                                                            htmlFor="skillLevel"
                                                            className="block font-semibold text-[14px] text-[#000000] mb-1"
                                                        >
                                                            Skill Level <span className="text-destructive">*</span>
                                                        </Label>
                                                        <Select
                                                            value={newContractor.skillLevel}
                                                            onValueChange={(value) =>
                                                                setNewContractor({
                                                                    ...newContractor,
                                                                    skillLevel: value
                                                                })
                                                            }
                                                        >
                                                            <SelectTrigger className="w-full h-[50px] border-[1px] border-[#686D76] px-4 py-2 rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 text-black placeholder:text-[#6B7280] font-regular text-[14px] [&>svg]:text-[#0051FE] [&>svg]:w-[18px] [&>svg]:h-[18px] focus-visible:ring-[#6B7280]">
                                                                <SelectValue placeholder="Select skill level" />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="beginner">Beginner</SelectItem>
                                                                <SelectItem value="intermediate">
                                                                    Intermediate
                                                                </SelectItem>
                                                                <SelectItem value="advanced">Advanced</SelectItem>
                                                                <SelectItem value="expert">Expert</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                        {fieldErrors.skillLevel && (
                                                            <p className="text-sm text-destructive mt-1">
                                                                {fieldErrors.skillLevel}
                                                            </p>
                                                        )}
                                                    </div>

                                                    <div>
                                                        <Label
                                                            htmlFor="yearsExperience"
                                                            className="block font-semibold text-[14px] text-[#000000] mb-1"
                                                        >
                                                            Years of Experience{' '}
                                                            <span className="text-destructive">*</span>
                                                        </Label>
                                                        <Input
                                                            id="yearsExperience"
                                                            type="number"
                                                            value={newContractor.yearsExperience}
                                                            onChange={(e) => {
                                                                const value = parseInt(e.target.value) || 1
                                                                const clampedValue = Math.min(Math.max(value, 1), 100)
                                                                setNewContractor({
                                                                    ...newContractor,
                                                                    yearsExperience: clampedValue
                                                                })
                                                            }}
                                                            placeholder="1"
                                                            min="1"
                                                            max="100"
                                                            className="w-full h-[50px] rounded-[10px] border-[#686D76] border-[1px] py-11px px-15px justify-start text-black text-base font-normal placeholder:text-[#686D76] focus-visible:ring-[#6B7280]"
                                                        />
                                                        {fieldErrors.yearsExperience && (
                                                            <p className="text-sm text-destructive mt-1">
                                                                {fieldErrors.yearsExperience}
                                                            </p>
                                                        )}
                                                    </div>

                                                    <div>
                                                        <Label
                                                            htmlFor="hourlyRate"
                                                            className="block font-semibold text-[14px] text-[#000000] mb-1"
                                                        >
                                                            Hourly Rate ($) <span className="text-destructive">*</span>
                                                        </Label>
                                                        <Input
                                                            id="hourlyRate"
                                                            type="number"
                                                            value={newContractor.hourlyRate}
                                                            onChange={(e) =>
                                                                setNewContractor({
                                                                    ...newContractor,
                                                                    hourlyRate: parseInt(e.target.value) || 0
                                                                })
                                                            }
                                                            placeholder="0"
                                                            min="0"
                                                            className="w-full h-[50px] rounded-[10px] border-[#686D76] border-[1px] py-11px px-15px justify-start text-black text-base font-normal placeholder:text-[#686D76] focus-visible:ring-[#6B7280]"
                                                        />
                                                        {fieldErrors.hourlyRate && (
                                                            <p className="text-sm text-destructive mt-1">
                                                                {fieldErrors.hourlyRate}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="flex justify-center gap-2">
                                                    <Button
                                                        onClick={prevStep}
                                                        variant="outline"
                                                        className="h-[41px] rounded-[8px] font-bold text-[14px]"
                                                    >
                                                        Previous
                                                    </Button>
                                                    <Button
                                                        onClick={nextStep}
                                                        className="h-[41px] rounded-[8px] font-bold text-[14px] bg-blue-600 hover:bg-blue-700"
                                                    >
                                                        Next: Location & Equipment
                                                    </Button>
                                                </div>
                                            </div>
                                        )}

                                        {onboardingStep === 3 && (
                                            <div className="space-y-6">
                                                <h3 className="text-lg font-semibold">Location & Equipment</h3>

                                                <div className="space-y-4">
                                                    {/* Contractor Tags (before Service Radius) */}
                                                    <div className="space-y-4">
                                                        <h5 className="text-sm font-medium text-gray-700">
                                                            Contractor Tags
                                                        </h5>

                                                        {/* Show Added Tags */}
                                                        {contractorSelectedTags.length > 0 && (
                                                            <div className="flex flex-wrap gap-2 mb-4">
                                                                {contractorSelectedTags.map((tag, index) => (
                                                                    <Badge
                                                                        key={index}
                                                                        className="px-3 py-1 text-xs rounded-full flex items-center gap-1"
                                                                        style={{
                                                                            backgroundColor: tag.color,
                                                                            color: 'black'
                                                                        }}
                                                                    >
                                                                        {tag.name}
                                                                        <X
                                                                            size={12}
                                                                            className="cursor-pointer hover:bg-black/10 rounded"
                                                                            onClick={() =>
                                                                                contractorRemoveSelectedTag(tag.name)
                                                                            }
                                                                        />
                                                                    </Badge>
                                                                ))}
                                                            </div>
                                                        )}

                                                        {/* Add New Custom Tag */}
                                                        <div className="space-y-3">
                                                            <div className="text-xs font-medium">
                                                                Add New Custom Tag
                                                            </div>
                                                            <div className="flex gap-2">
                                                                <div className="flex-1 relative">
                                                                    <Input
                                                                        placeholder="Enter Tag e.g. 'Urgent'"
                                                                        value={contractorNewTagName}
                                                                        onChange={(e) =>
                                                                            setContractorNewTagName(e.target.value)
                                                                        }
                                                                        className="pr-8"
                                                                    />
                                                                    <Edit3
                                                                        size={16}
                                                                        className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400"
                                                                    />
                                                                </div>
                                                                <Button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setContractorShowColorPicker(
                                                                            !contractorShowColorPicker
                                                                        )
                                                                    }
                                                                    variant="outline"
                                                                    className="px-3"
                                                                >
                                                                    <div
                                                                        className="w-4 h-4 rounded border"
                                                                        style={{
                                                                            backgroundColor: contractorNewTagColor
                                                                        }}
                                                                    />
                                                                </Button>
                                                                <Button
                                                                    type="button"
                                                                    onClick={contractorAddCustomTag}
                                                                    disabled={!contractorNewTagName.trim()}
                                                                    className="px-3"
                                                                >
                                                                    Add
                                                                </Button>
                                                            </div>

                                                            {contractorShowColorPicker && (
                                                                <div className="p-4 border rounded-lg bg-white shadow-lg space-y-4">
                                                                    <div className="text-sm font-medium">
                                                                        Choose Color
                                                                    </div>

                                                                    {/* Main Color Square */}
                                                                    <div className="relative">
                                                                        <div
                                                                            className="w-48 h-48 rounded border-2 border-gray-300 cursor-crosshair relative overflow-hidden"
                                                                            style={{
                                                                                background: `linear-gradient(to right, 
                              hsl(${contractorHue}, 0%, 100%) 0%, 
                              hsl(${contractorHue}, 100%, 50%) 100%
                            ), linear-gradient(to bottom, 
                              transparent 0%, 
                              hsl(${contractorHue}, 100%, 0%) 100%
                            )`
                                                                            }}
                                                                            onMouseDown={(e) => {
                                                                                const rect =
                                                                                    e.currentTarget.getBoundingClientRect()
                                                                                const x = e.clientX - rect.left
                                                                                const y = e.clientY - rect.top
                                                                                const newSaturation = Math.round(
                                                                                    (x / rect.width) * 100
                                                                                )
                                                                                const newLightness = Math.round(
                                                                                    100 - (y / rect.height) * 100
                                                                                )
                                                                                setContractorSaturation(
                                                                                    Math.max(
                                                                                        0,
                                                                                        Math.min(100, newSaturation)
                                                                                    )
                                                                                )
                                                                                setContractorLightness(
                                                                                    Math.max(
                                                                                        0,
                                                                                        Math.min(100, newLightness)
                                                                                    )
                                                                                )
                                                                            }}
                                                                        >
                                                                            <div
                                                                                className="absolute w-4 h-4 border-2 border-white rounded-full shadow-lg pointer-events-none"
                                                                                style={{
                                                                                    left: `${contractorSaturation}%`,
                                                                                    top: `${100 - contractorLightness}%`,
                                                                                    transform: 'translate(-50%, -50%)',
                                                                                    backgroundColor: `hsl(${contractorHue}, ${contractorSaturation}%, ${contractorLightness}%)`
                                                                                }}
                                                                            />
                                                                        </div>
                                                                    </div>

                                                                    {/* Hue Slider */}
                                                                    <div>
                                                                        <div className="text-xs font-medium mb-2">
                                                                            Hue
                                                                        </div>
                                                                        <div className="relative">
                                                                            <div
                                                                                className="w-full h-6 rounded border border-gray-300 cursor-pointer"
                                                                                style={{
                                                                                    background:
                                                                                        'linear-gradient(to right, #ff0000 0%, #ffff00 16.66%, #00ff00 33.33%, #00ffff 50%, #0000ff 66.66%, #ff00ff 83.33%, #ff0000 100%)'
                                                                                }}
                                                                                onMouseDown={(e) => {
                                                                                    const rect =
                                                                                        e.currentTarget.getBoundingClientRect()
                                                                                    const x = e.clientX - rect.left
                                                                                    const newHue = Math.round(
                                                                                        (x / rect.width) * 360
                                                                                    )
                                                                                    setContractorHue(
                                                                                        Math.max(
                                                                                            0,
                                                                                            Math.min(360, newHue)
                                                                                        )
                                                                                    )
                                                                                }}
                                                                            >
                                                                                <div
                                                                                    className="absolute top-0 w-1 h-full bg-white border border-gray-400 rounded pointer-events-none"
                                                                                    style={{
                                                                                        left: `${(contractorHue / 360) * 100}%`
                                                                                    }}
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                    </div>

                                                                    {/* Opacity Slider */}
                                                                    <div>
                                                                        <div className="text-xs font-medium mb-2">
                                                                            Opacity
                                                                        </div>
                                                                        <div className="relative">
                                                                            <div
                                                                                className="w-full h-6 rounded border border-gray-300 cursor-pointer relative"
                                                                                style={{
                                                                                    background: `linear-gradient(to right, 
                                transparent 0%, 
                                hsl(${contractorHue}, ${contractorSaturation}%, ${contractorLightness}%) 100%
                              ), 
                              repeating-conic-gradient(#808080 0% 25%, transparent 0% 50%) 50% / 8px 8px`
                                                                                }}
                                                                                onMouseDown={(e) => {
                                                                                    const rect =
                                                                                        e.currentTarget.getBoundingClientRect()
                                                                                    const x = e.clientX - rect.left
                                                                                    const newOpacity = Math.round(
                                                                                        (x / rect.width) * 100
                                                                                    )
                                                                                    setContractorOpacity(
                                                                                        Math.max(
                                                                                            0,
                                                                                            Math.min(100, newOpacity)
                                                                                        )
                                                                                    )
                                                                                }}
                                                                            >
                                                                                <div
                                                                                    className="absolute top-0 w-1 h-full bg-white border border-gray-400 rounded pointer-events-none"
                                                                                    style={{
                                                                                        left: `${contractorOpacity}%`
                                                                                    }}
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div>
                                                        <Label htmlFor="serviceRadius">Service Radius (miles)</Label>
                                                        <div className="space-y-2">
                                                            <Input
                                                                type="range"
                                                                min="5"
                                                                max="100"
                                                                value={newContractor.serviceRadius}
                                                                onChange={(e) =>
                                                                    setNewContractor({
                                                                        ...newContractor,
                                                                        serviceRadius: parseInt(e.target.value)
                                                                    })
                                                                }
                                                                className="w-full"
                                                            />
                                                            <div className="text-center text-sm text-muted-foreground">
                                                                {newContractor.serviceRadius} miles
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex justify-between">
                                                        <div className="flex items-center space-x-2">
                                                            <Checkbox
                                                                id="hasVehicle"
                                                                checked={newContractor.hasVehicle}
                                                                onCheckedChange={(checked) =>
                                                                    setNewContractor({
                                                                        ...newContractor,
                                                                        hasVehicle: checked === true
                                                                    })
                                                                }
                                                            />
                                                            <Label htmlFor="hasVehicle">
                                                                I have a reliable vehicle
                                                            </Label>
                                                        </div>

                                                        <div className="flex items-center space-x-2">
                                                            <Checkbox
                                                                id="ownsTools"
                                                                checked={newContractor.ownsTools}
                                                                onCheckedChange={(checked) =>
                                                                    setNewContractor({
                                                                        ...newContractor,
                                                                        ownsTools: checked === true
                                                                    })
                                                                }
                                                            />
                                                            <Label htmlFor="ownsTools">I own my tools/equipment</Label>
                                                        </div>
                                                    </div>

                                                    {newContractor.hasVehicle && (
                                                        <div>
                                                            <Label htmlFor="vehicleType">
                                                                Vehicle Type <span className="text-destructive">*</span>
                                                            </Label>
                                                            <Select
                                                                value={newContractor.vehicleType}
                                                                onValueChange={(value) =>
                                                                    setNewContractor({
                                                                        ...newContractor,
                                                                        vehicleType: value
                                                                    })
                                                                }
                                                            >
                                                                <SelectTrigger>
                                                                    <SelectValue placeholder="Select vehicle type" />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value="car">Car</SelectItem>
                                                                    <SelectItem value="truck">Truck</SelectItem>
                                                                    <SelectItem value="van">Van</SelectItem>
                                                                    <SelectItem value="suv">SUV</SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                            {fieldErrors.vehicleType && (
                                                                <p className="text-sm text-destructive mt-1">
                                                                    {fieldErrors.vehicleType}
                                                                </p>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex justify-center gap-2">
                                                    <Button
                                                        onClick={prevStep}
                                                        variant="outline"
                                                        className="h-[41px] rounded-[8px] font-bold text-[14px]"
                                                    >
                                                        Previous
                                                    </Button>
                                                    <Button
                                                        onClick={nextStep}
                                                        className="h-[41px] rounded-[8px] font-bold text-[14px] bg-blue-600 hover:bg-blue-700"
                                                    >
                                                        Next: Vehicle & Insurance
                                                    </Button>
                                                </div>
                                            </div>
                                        )}

                                        {onboardingStep === 4 && (
                                            <div className="space-y-6">
                                                <h3 className="text-lg font-semibold">Vehicle & Insurance</h3>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div>
                                                        <Label
                                                            htmlFor="licenseNumber"
                                                            className="block font-semibold text-[14px] text-[#000000] mb-1"
                                                        >
                                                            License Number (Optional)
                                                        </Label>
                                                        <Input
                                                            id="licenseNumber"
                                                            value={newContractor.licenseNumber}
                                                            onChange={(e) =>
                                                                setNewContractor({
                                                                    ...newContractor,
                                                                    licenseNumber: e.target.value
                                                                })
                                                            }
                                                            placeholder="Enter license number (if applicable)"
                                                            className="w-full h-[50px] rounded-[10px] border-[#686D76] border-[1px] py-11px px-15px justify-start text-black text-base font-normal placeholder:text-[#686D76] focus-visible:ring-[#6B7280]"
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label
                                                            htmlFor="licenseState"
                                                            className="block font-semibold text-[14px] text-[#000000] mb-1"
                                                        >
                                                            License State (Optional)
                                                        </Label>
                                                        <Input
                                                            id="licenseState"
                                                            value={newContractor.licenseState}
                                                            onChange={(e) =>
                                                                setNewContractor({
                                                                    ...newContractor,
                                                                    licenseState: e.target.value
                                                                })
                                                            }
                                                            placeholder="State (if applicable)"
                                                            className="w-full h-[50px] rounded-[10px] border-[#686D76] border-[1px] py-11px px-15px justify-start text-black text-base font-normal placeholder:text-[#686D76] focus-visible:ring-[#6B7280]"
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label
                                                            htmlFor="insuranceProvider"
                                                            className="block font-semibold text-[14px] text-[#000000] mb-1"
                                                        >
                                                            Insurance Provider (Optional)
                                                        </Label>
                                                        <Input
                                                            id="insuranceProvider"
                                                            value={newContractor.insuranceProvider}
                                                            onChange={(e) =>
                                                                setNewContractor({
                                                                    ...newContractor,
                                                                    insuranceProvider: e.target.value
                                                                })
                                                            }
                                                            placeholder="Enter insurance provider (if applicable)"
                                                            className="w-full h-[50px] rounded-[10px] border-[#686D76] border-[1px] py-11px px-15px justify-start text-black text-base font-normal placeholder:text-[#686D76] focus-visible:ring-[#6B7280]"
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label
                                                            htmlFor="emergencyContactName"
                                                            className="block font-semibold text-[14px] text-[#000000] mb-1"
                                                        >
                                                            Emergency Contact Name (Optional)
                                                        </Label>
                                                        <Input
                                                            id="emergencyContactName"
                                                            value={newContractor.emergencyContactName}
                                                            onChange={(e) =>
                                                                setNewContractor({
                                                                    ...newContractor,
                                                                    emergencyContactName: e.target.value
                                                                })
                                                            }
                                                            placeholder="Enter contact name (if available)"
                                                            className="w-full h-[50px] rounded-[10px] border-[#686D76] border-[1px] py-11px px-15px justify-start text-black text-base font-normal placeholder:text-[#686D76] focus-visible:ring-[#6B7280]"
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label
                                                            htmlFor="emergencyContactPhone"
                                                            className="block font-semibold text-[14px] text-[#000000] mb-1"
                                                        >
                                                            Emergency Contact Phone (Optional)
                                                        </Label>
                                                        <Input
                                                            id="emergencyContactPhone"
                                                            type="tel"
                                                            value={newContractor.emergencyContactPhone}
                                                            onChange={(e) => {
                                                                const value = e.target.value
                                                                // Allow only numbers, +, (, ), and spaces
                                                                const filteredValue = value.replace(/[^0-9+() ]/g, '')
                                                                setNewContractor({
                                                                    ...newContractor,
                                                                    emergencyContactPhone: filteredValue
                                                                })
                                                            }}
                                                            placeholder="+1 (555) 123-4567 (if available)"
                                                            className="w-full h-[50px] rounded-[10px] border-[#686D76] border-[1px] py-11px px-15px justify-start text-black text-base font-normal placeholder:text-[#686D76] focus-visible:ring-[#6B7280]"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="flex items-center justify-center gap-2">
                                                    <Button
                                                        onClick={prevStep}
                                                        variant="outline"
                                                        className="h-[41px] rounded-[8px] font-bold text-[14px]"
                                                    >
                                                        Previous
                                                    </Button>

                                                    <Button
                                                        onClick={handleCompleteOnboarding}
                                                        disabled={isSubmitting}
                                                        className=" h-[41px] rounded-[8px] font-bold text-[14px] bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                                                        type="button"
                                                    >
                                                        {isSubmitting ? 'Submitting...' : 'Complete Onboarding'}
                                                    </Button>
                                                </div>
                                            </div>
                                        )}
                                    </DialogContent>
                                </Dialog>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {!showInlineDetails && (
                <div className="mx-auto py-4">
                    <div className="grid grid-cols-2 lg:grid-cols-4 lg:gap-[13px] gap-[10px] mb-8">
                        <Card className="h-[150px] w-full bg-[#ffffff] border-none">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-5">
                                <CardTitle className="2xl:text-[14px] text-[12px] text-[#000000] font-semibold">
                                    Total Contractors
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex lg:gap-4 gap-[10px] item-center">
                                <img
                                    src="../assets/images/total.svg"
                                    className="lg:w-[36px] lg:h-[36px] w-[32px] h-[32px]"
                                />
                                <div>
                                    <div className="lg:text-[32px] text-[25px] -mt-1 text-[#000000] w-[36px] h-[36px] font-bold lg:mb-[4px]">
                                        {contractors.length}
                                    </div>
                                    <p className="lg:text-[12px] text-[11px] text-[#6B7280] font-medium">
                                        Active Network
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="border-none h-[150px] w-full bg-[#ffffff]">
                            <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between space-y-0 pb-5">
                                <div className="flex w-full flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
                                    <CardTitle className="2xl:text-[14px] text-[12px] text-[#000000] font-semibold">
                                        Pending Approval
                                    </CardTitle>
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setIsPendingOpen(true)}
                                            className="2xl:text-[14px] text-[11px] font-bold text-[#0051FE] hover:underline"
                                        >
                                            View Now
                                        </button>
                                        <img
                                            src="../assets/images/Expand_down.svg"
                                            className="lg:w-[18px] lg:h-[18px] w-[16px] h-[16px]"
                                        />
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="flex lg:gap-4 gap-[10px] item-center">
                                <img
                                    src="../assets/images/pending.svg"
                                    className="lg:w-[36px] lg:h-[36px] w-[32px] h-[32px]"
                                />
                                <div>
                                    <div className="lg:text-[32px] text-[25px] -mt-1 text-[#000000] w-[36px] h-[36px] font-bold lg:mb-[4px]">
                                        {pendingContractors.length}
                                    </div>
                                    <p className="lg:text-[12px] text-[11px] text-[#6B7280] font-medium">
                                        Needs review
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-0">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-5">
                                <CardTitle className="2xl:text-[14px] text-[12px] text-[#000000] font-semibold">
                                    Average Rating
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex lg:gap-4 gap-[10px] item-center">
                                <img
                                    src="../assets/images/average.svg"
                                    className="lg:w-[36px] lg:h-[36px] w-[32px] h-[32px]"
                                />
                                <div>
                                    <div className="lg:text-[32px] text-[25px] -mt-1 text-[#000000] w-[36px] h-[36px] font-bold lg:mb-[4px]">
                                        <div className="lg:text-[32px] text-[25px] -mt-1 text-[#000000] w-[36px] h-[36px] font-bold mb-[4px]">
                                            4.9/5.0
                                        </div>
                                    </div>
                                    <p className="lg:text-[12px] text-[11px] text-[#6B7280] font-medium">
                                        Across all contractors
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-0">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-5">
                                <CardTitle className="2xl:text-[14px] text-[12px] text-[#000000] font-semibold">
                                    Monthly Growth
                                </CardTitle>
                            </CardHeader>

                            <CardContent className="flex lg:gap-4 gap-[10px] item-center">
                                <img src="../assets/images/growth.svg" className="w-[36px] h-[36px]" />
                                <div>
                                    <div className="lg:text-[32px] text-[25px] -mt-1 text-[#000000] w-[36px] h-[36px] font-bold lg:mb-[4px]">
                                        <div className="lg:text-[32px] text-[25px] -mt-1 text-[#000000] w-[36px] h-[36px] font-bold mb-[4px]">
                                            +43%
                                        </div>
                                    </div>
                                    <p className="lg:text-[12px] text-[11px] text-[#6B7280] font-medium">
                                        New contractors
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {!showInlineDetails && (
                        <Card className="border-0">
                            <CardHeader className="pb-2">
                                <CardTitle className="lg:text-[24px] text-[22px] text-[#000000] font-semibold flex items-center gap-2">
                                    <img src="../assets/images/Work.svg" className="w-[18px] h-[18px]" />
                                    <span>Contractor Directory</span>
                                </CardTitle>
                                <CardDescription className="text-[14px] text-[#6B7280] font-regular">
                                    View and manage all contractors in your network
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {loading ? (
                                    <div className="text-center py-8">Loading contractors...</div>
                                ) : displayedContractors.length === 0 ? (
                                    <div className="text-center py-8">
                                        <Users className="mx-auto h-12 w-12 text-muted-foreground" />
                                        <h3 className="mt-2 text-sm font-semibold text-foreground">
                                            No contractors available
                                        </h3>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {contractors.length === 0
                                                ? 'Get started by adding your first contractor.'
                                                : 'No contractors match your current access level or filters.'}
                                        </p>
                                    </div>
                                ) : (
                                    <>
                                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-[13px] min-h-[500px] items-start">
                                            {displayedContractors
                                                .slice(
                                                    currentPage * cardsPerPage,
                                                    currentPage * cardsPerPage + cardsPerPage
                                                )
                                                .map((contractor) => (
                                                    <div
                                                        key={contractor.id}
                                                        className="border-[#D1D5DB] bg-[#F6F7F9]  rounded-[7.62px] border-[0.95px] pt-[16px] pb-[16px] pl-[12px] pr-[26px]"
                                                    >
                                                        <div className="flex h-[20px] items-center gap-2 flex-wrap mb-[15.24px]">
                                                            <Badge
                                                                variant={
                                                                    contractor.status === 'approved'
                                                                        ? 'default'
                                                                        : contractor.status === 'pending'
                                                                          ? 'secondary'
                                                                          : 'destructive'
                                                                }
                                                                className={cn(
                                                                    'contractor-badge',
                                                                    contractor.status === 'approved' &&
                                                                        'bg-[#D0EEDB] text-[#0B9E59] hover:bg-[#D0EEDB]',
                                                                    contractor.status === 'pending' &&
                                                                        'bg-yellow-200 text-yellow-800 hover:bg-yellow-300',
                                                                    contractor.status === 'rejected' &&
                                                                        'bg-red-200 text-red-800 hover:bg-red-300',
                                                                    'capitalize font-medium'
                                                                )}
                                                            >
                                                                {contractor.status === 'pending'
                                                                    ? 'Pending Approval'
                                                                    : contractor.status === 'approved'
                                                                      ? 'Active'
                                                                      : 'Rejected'}
                                                            </Badge>
                                                            {contractor.specializations.map((s, i) => (
                                                                <Badge
                                                                    key={i}
                                                                    variant="outline"
                                                                    className="contractor-skill-badge bg-[#E0EAFE] text-[#0051FE] font-medium text-xs hover:bg-[#D0DAF0] hover:text-[#0041D0] transition-colors"
                                                                >
                                                                    {s}
                                                                </Badge>
                                                            ))}
                                                        </div>

                                                        <div className="flex items-center gap-3 mb-2">
                                                            {contractor.avatarUrl &&
                                                            contractor.avatarUrl !== 'null' &&
                                                            contractor.avatarUrl !== '' ? (
                                                                <img
                                                                    src={contractor.avatarUrl}
                                                                    alt="avatar"
                                                                    className="h-9 w-9 rounded-full object-cover"
                                                                />
                                                            ) : (
                                                                <div className="h-9 w-9 rounded-full bg-primary text-white flex items-center justify-center text-sm font-bold">
                                                                    {contractor.firstName.charAt(0)}
                                                                    {contractor.lastName.charAt(0)}
                                                                </div>
                                                            )}
                                                            <div>
                                                                <div className="font-semibold text-[16px] text-[#000000]">
                                                                    {contractor.firstName} {contractor.lastName}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <div className="text-[12px] text-[#6B7280] font-regular mt-[7.62px] mb-[15.24px]">
                                                                {contractor.email}
                                                            </div>
                                                        </div>

                                                        <div className="flex flex-row text-sm text-muted-foreground mb-2 gap-[10px]">
                                                            <div className="pr-4">
                                                                <div className="flex items-center">
                                                                    <img
                                                                        src="/assets/images/dollar.svg"
                                                                        className="w-[18px] h-[18px] mr-[8px]"
                                                                    />
                                                                    <span className="font-bold text-[16px] text-[#000000]">
                                                                        ${contractor.hourlyRate}
                                                                    </span>
                                                                </div>
                                                                <span className="ml-[26px] text-[#6B7280] text-[12px] font-regular">
                                                                    Per Hour
                                                                </span>
                                                            </div>
                                                            <div className="pr-1">
                                                                <div className="flex items-center">
                                                                    <img
                                                                        src="/assets/images/Tag.svg"
                                                                        className="w-[18px] h-[18px] mr-[8px]"
                                                                    />
                                                                    <span className="font-regular text-[12px] text-[#6B7280]">
                                                                        Tags
                                                                    </span>
                                                                </div>
                                                                <Badge
                                                                    variant="outline"
                                                                    className="contractor-skill-badge ml-[26px] bg-[#FA7E16] rounded-[3.81px] text-[#ffffff] font-medium text-xs"
                                                                >
                                                                    {contractor.specializations[0]}
                                                                </Badge>
                                                            </div>
                                                        </div>

                                                        <div className="flex mt-[15.24px] gap-3">
                                                            <Button
                                                                variant="outline"
                                                                className="w-[118px] h-[37px] rounded-[8px] text-[#141414] font-bold text-[14px] border-[1px] p-[16px] gap-[8px] border-[#0051FE]"
                                                                size="sm"
                                                                onClick={() => openContractorDetails(contractor)}
                                                            >
                                                                View Details
                                                            </Button>
                                                            <Button
                                                                variant="destructive"
                                                                className="w-[90px] h-[37px] rounded-[8px] bg-[#DA2323] text-[#FFFFFF] font-bold text-[14px] p-[16px] gap-[8px] "
                                                                size="sm"
                                                                onClick={() => handleDeleteContractor(contractor.id)}
                                                            >
                                                                Delete
                                                            </Button>
                                                        </div>
                                                    </div>
                                                ))}
                                        </div>
                                        {/* Pagination info and controls */}
                                        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 mt-4">
                                            <div className="flex items-center gap-1">
                                                {/* First page button shows number instead of icon */}
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-[28px] min-w-[32px] px-2 rounded-lg"
                                                    onClick={() => setCurrentPage(0)}
                                                    disabled={currentPage === 0}
                                                >
                                                    1
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    className="h-[28px] w-[28px] rounded-lg"
                                                    onClick={goPrev}
                                                    disabled={currentPage === 0}
                                                >
                                                    <ChevronLeft className="h-4 w-4" />
                                                </Button>
                                                {/* Current page number only */}
                                                <Button
                                                    variant="default"
                                                    size="sm"
                                                    className="h-[28px] min-w-[32px] px-2 rounded-lg"
                                                    disabled
                                                >
                                                    {currentPage + 1}
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    className="h-[28px] w-[28px] rounded-lg"
                                                    onClick={goNext}
                                                    disabled={currentPage >= totalPages - 1}
                                                >
                                                    <ChevronRight className="h-4 w-4" />
                                                </Button>
                                                {/* Last page button shows number instead of icon */}
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-[28px] min-w-[32px] px-2 rounded-lg"
                                                    onClick={() => setCurrentPage(totalPages - 1)}
                                                    disabled={currentPage >= totalPages - 1}
                                                >
                                                    {totalPages}
                                                </Button>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </CardContent>
                        </Card>
                    )}
                </div>
            )}

            {/* Inline Contractor Details (replaces modal when opened from cards) */}
            {showInlineDetails && selectedContractor && (
                <div className="w-full py-0">
                    <Card className="border-0 rounded-none shadow-none bg-gradient-secondary/20">
                        <div className="flex flex-row items-center gap-[14px] mt-4 lg:mt-0 ">
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setShowInlineDetails(false)
                                    setIsEditOnboarding(false)
                                }}
                                className="text-[#0051FE] font-semibold hover:text-blue-700 text-sm border-[#0051FE] rounded-[4px]"
                            >
                                <img src="/assets/images/back-button.svg" className="mr-1" alt="" />
                                Back
                            </Button>
                            <div className="lg:text-[30px] text-[24px] font-bold tracking-tight text-[#000000]">
                                Contractor Profile
                            </div>
                        </div>
                        <CardContent className="bg-transparent p-0">
                            {!isEditOnboarding && (
                                <div className="space-y-6">
                                    <div className="bg-[#FFFFFF] rounded-[12px] mt-8 p-6">
                                        <div className="flex items-center justify-between rounded-xl">
                                            {selectedContractor.avatarUrl &&
                                            selectedContractor.avatarUrl !== 'null' &&
                                            selectedContractor.avatarUrl !== '' ? (
                                                <img
                                                    src={selectedContractor.avatarUrl}
                                                    alt="avatar"
                                                    className="h-[33px] w-[33px] rounded-full object-cover"
                                                />
                                            ) : (
                                                <div className="h-[33px] w-[33px] rounded-full bg-primary text-white flex items-center justify-center text-sm font-bold">
                                                    {selectedContractor.firstName.charAt(0)}
                                                    {selectedContractor.lastName.charAt(0)}
                                                </div>
                                            )}
                                            <div className="flex-1 ml-3">
                                                <div className="font-semibold text-[24px] text-[#000000]">
                                                    {selectedContractor.firstName} {selectedContractor.lastName}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-[16px] mt-5">
                                            <div className="p-4 rounded-xl border-[#D1D5DB] border-[0.95px] bg-[#F6F7F9] h-[75px] ">
                                                <div className="flex items-start gap-2">
                                                    <img
                                                        src="/assets/images/email.png"
                                                        className="lg:w-[36px] lg:h-[36px] w-[32px] h-[32px] " /* push icon down a bit */
                                                        alt="email icon"
                                                    />
                                                    <div className="flex flex-col">
                                                        <div className="text-[14px] font-medium text-[#6B7280] ">
                                                            Email
                                                        </div>
                                                        <p className="2xl:text-[18px] text-[15px] text-[#000000] font-semibold">
                                                            {selectedContractor.email}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="p-4 rounded-xl border-[#D1D5DB] border-[0.95px] bg-[#F6F7F9] h-[75px]">
                                                <div className="flex items-start gap-[12px]">
                                                    <img
                                                        src="/assets/images/phone.png"
                                                        className="lg:w-[36px] lg:h-[36px] w-[32px] h-[32px]"
                                                    />
                                                    <div className="flex flex-col">
                                                        <div className="text-[14px] font-medium text-[#6B7280] ">
                                                            Phone Number
                                                        </div>
                                                        <p className="2xl:text-[18px] text-[15px] text-[#000000] font-semibold">
                                                            {' '}
                                                            {selectedContractor.phone || 'Not provided'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="p-4 rounded-xl border-[#D1D5DB] border-[0.95px] bg-[#F6F7F9] h-[75px]">
                                                <div className="flex items-start gap-[12px]">
                                                    <img
                                                        src="/assets/images/phone.png"
                                                        className="lg:w-[36px] lg:h-[36px] w-[32px] h-[32px]"
                                                    />
                                                    <div className="flex flex-col flex-1 min-w-0">
                                                        <div className="text-[14px] font-medium text-[#6B7280] ">
                                                            Address
                                                        </div>
                                                        <p
                                                            className="2xl:text-[18px] text-[15px] text-[#000000] font-semibold truncate hover:cursor-pointer"
                                                            title={selectedContractor.homeBaseAddress || 'Not provided'}
                                                        >
                                                            {selectedContractor.homeBaseAddress || 'Not provided'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="p-4 rounded-xl border-[#D1D5DB] border-[0.95px] bg-[#F6F7F9] h-[75px]">
                                                <div className="flex items-start gap-[12px]">
                                                    <img
                                                        src="/assets/images/service.png"
                                                        className="lg:w-[36px] lg:h-[36px] w-[32px] h-[32px]"
                                                    />
                                                    <div className="flex flex-col">
                                                        <div className="text-[14px] font-medium text-[#6B7280] ">
                                                            Service Type
                                                        </div>
                                                        <div className="inline-block">
                                                            <div className="bg-[#FABE15] rounded-[3.81px] px-2 inline-block">
                                                                <span className="text-[12px] text-[#000000] font-medium capitalize">
                                                                    {selectedContractor.specializations ||
                                                                        'Not provided'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="p-4 rounded-xl border-[#D1D5DB] border-[0.95px] bg-[#F6F7F9] h-[75px]">
                                                <div className="flex items-start gap-[12px]">
                                                    <img
                                                        src="/assets/images/status.png"
                                                        className="lg:w-[36px] lg:h-[36px] w-[32px] h-[32px]"
                                                    />
                                                    <div className="flex flex-col">
                                                        <div className="text-[14px] font-medium text-[#6B7280] ">
                                                            Status
                                                        </div>
                                                        <p className="2xl:text-[18px] text-[15px] text-[#000000] font-semibold">
                                                            {selectedContractor.status || 'Not provided'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="p-4 rounded-xl border-[#D1D5DB] border-[0.95px] bg-[#F6F7F9] h-[75px]">
                                                <div className="flex items-start gap-[12px]">
                                                    <img
                                                        src="/assets/images/tag.png"
                                                        className="lg:w-[36px] lg:h-[36px] w-[32px] h-[32px]"
                                                    />
                                                    <div className="flex flex-col">
                                                        <div className="text-[14px] font-medium text-[#6B7280] ">
                                                            Tag
                                                        </div>
                                                        <p className="2xl:text-[18px] text-[15px] text-[#000000] font-semibold">
                                                            {selectedContractor.homeBaseAddress || 'Not provided'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 xl:grid-cols-4 gap-[13px]">
                                        <Card className="border-none h-[129px]">
                                            <CardHeader className="lg:pb-5 pb-4">
                                                <CardTitle className="text-[14px] text-[#000000] font-semibold">
                                                    Total Jobs
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent className="flex items-center gap-[12px]">
                                                <img
                                                    src="../assets/images/total-jobs.svg"
                                                    className="h-[32px] w-[32px] lg:h-[36px] lg:w-[36px]"
                                                    alt=""
                                                />
                                                <div className="lg:text-[32px] text-[25px] text-[#000000] font-bold">
                                                    60
                                                </div>
                                            </CardContent>
                                        </Card>
                                        <Card className="border-none h-[129px]">
                                            <CardHeader className="lg:pb-5 pb-4">
                                                <CardTitle className="text-[14px] text-[#000000] font-semibold">
                                                    Jobs Completed
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent className="flex items-center gap-[12px]">
                                                <img
                                                    src="/assets/images/total-jobs.svg"
                                                    className="h-[32px] w-[32px] lg:h-[36px] lg:w-[36px]"
                                                    alt=""
                                                />
                                                <div className="lg:text-[32px] text-[25px] text-[#000000] font-bold">
                                                    52
                                                </div>
                                            </CardContent>
                                        </Card>
                                        <Card className="border-none h-[129px]">
                                            <CardHeader className="lg:pb-5 pb-4">
                                                <CardTitle className="text-[14px] text-[#000000] font-semibold">
                                                    On-Time Rate
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent className="flex items-center gap-[12px]">
                                                <img
                                                    src="/assets/images/one-time.png"
                                                    className="h-[32px] w-[32px] lg:h-[36px] lg:w-[36px]"
                                                    alt=""
                                                />
                                                <div className="lg:text-[32px] text-[25px] text-[#000000] font-bold">
                                                    97%
                                                </div>
                                            </CardContent>
                                        </Card>
                                        <Card className="border-none h-[129px]">
                                            <CardHeader className="lg:pb-5 pb-4">
                                                <CardTitle className="text-[14px] text-[#000000] font-semibold">
                                                    Pay Rate
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent className="flex items-center gap-[12px]">
                                                <img
                                                    src="/assets/images/pay-rate.png"
                                                    className="h-[32px] w-[32px] lg:h-[36px] lg:w-[36px]"
                                                    alt=""
                                                />
                                                <div className="lg:text-[32px] text-[25px] text-[#000000] font-bold">
                                                    ${selectedContractor.hourlyRate}/hr
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </div>

                                    <div className="rounded-xl border-none">
                                        <div className="bg-[#FFFFFF] rounded-tr-[40px] rounded-tl-[40px] rounded-br-[12px] rounded-bl-[12px]">
                                            <Tabs defaultValue="history">
                                                <TabsList className="grid lg:h-[64px] rounded-[99px] w-full grid-cols-2 p-[4px] bg-[#DFE9FF] border border-border/50">
                                                    <TabsTrigger
                                                        value="history"
                                                        className="group lg:h-[56px] rounded-[99px] flex items-center font-semibold justify-center gap-2 data-[state=active]:bg-white data-[state=active]:text-[#0051FE] text-xs lg:text-base text-[#000000]"
                                                    >
                                                        <img
                                                            src="/assets/images/job-history.png"
                                                            className="lg:h-[24px] lg:w-[24px] h-[20px] w-[20px]"
                                                            alt=""
                                                        />
                                                        Job History
                                                    </TabsTrigger>
                                                    <TabsTrigger
                                                        value="documents"
                                                        className="group lg:h-[56px] rounded-[99px] flex items-center font-semibold justify-center gap-2 data-[state=active]:bg-white data-[state=active]:text-[#0051FE] text-xs lg:text-base text-[#000000]"
                                                    >
                                                        <img
                                                            src="/assets/images/documents.png"
                                                            className="lg:h-[24px] lg:w-[24px] h-[20px] w-[20px]"
                                                            alt=""
                                                        />
                                                        Documents & Media
                                                    </TabsTrigger>
                                                </TabsList>
                                                <TabsContent value="history">
                                                    <div className="w-full overflow-x-auto lg:p-5">
                                                        <table className="w-full rounded-t-lg overflow-x-auto">
                                                            <thead className="bg-[#f9f6f6] text-[#6B7280] font-bold text-[10px]">
                                                                <tr className="text-left">
                                                                    <th className="py-2 px-3 first:rounded-tl-[8px] first:rounded-bl-[8px]">
                                                                        Date
                                                                    </th>
                                                                    <th className="py-2 px-3 ">Client Name</th>
                                                                    <th className="py-2 px-3 ">Service</th>
                                                                    <th className="py-2 px-3">Job Status</th>
                                                                    <th className="py-2 px-3 last:rounded-tr-[8px] last:rounded-br-[8px]">
                                                                        Amount
                                                                    </th>
                                                                </tr>
                                                            </thead>
                                                            <tbody className="text-[12px]">
                                                                {[1, 2, 3, 4, 5, 6].map((i) => (
                                                                    <tr key={i} className="border-b">
                                                                        <td className="py-2 px-3 font-medium text-[#000000]">
                                                                            Aug 11, 2025
                                                                        </td>
                                                                        <td className="py-2 px-3 font-medium text-[#000000]">
                                                                            Client {i}
                                                                        </td>
                                                                        <td className="py-2 px-3 text-blue-600 font-medium">
                                                                            Carpet Cleaning
                                                                        </td>
                                                                        <td className="py-2 px-3">
                                                                            <Badge
                                                                                variant={
                                                                                    i % 3 === 0
                                                                                        ? 'secondary'
                                                                                        : 'default'
                                                                                }
                                                                                className={cn(
                                                                                    'status-badge',
                                                                                    i % 3 === 0
                                                                                        ? 'bg-[#FA7E16] text-[#FFFFFF] '
                                                                                        : 'bg-[#02B25F] text-[#FFFFFF] ',
                                                                                    'font-medium rounded-[3.81px]'
                                                                                )}
                                                                            >
                                                                                {i % 3 === 0 ? 'Pending' : 'Completed'}
                                                                            </Badge>
                                                                        </td>
                                                                        <td className="py-2 px-3 font-bold text-[#000000]">
                                                                            ${i * 60}
                                                                        </td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                        </table>
                                                        <div className="flex justify-end gap-2 mt-8 mb-1">
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                className="bg-[#DFE9FF] text-[14px] font-bold text-[#000000] w-[93px] h-[36px] rounded-[8px] border-[1px] border-[#0051FE]"
                                                            >
                                                                <ArrowLeft className="h-[20px] w-[20px] mr-1" /> Back
                                                            </Button>
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                className="bg-[#DFE9FF] text-[14px] font-bold text-[#000000] w-[93px] h-[36px] rounded-[8px] border-[1px] border-[#0051FE]"
                                                            >
                                                                Next <ArrowRight className="h-[20px] w-[20px] ml-1" />
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </TabsContent>
                                                <TabsContent value="documents">
                                                    <div className="text-md text-black justify-center items-center flex">
                                                        No documents uploaded yet.
                                                    </div>
                                                </TabsContent>
                                            </Tabs>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {isEditOnboarding && (
                                <div className="space-y-6">
                                    <div className="flex items-center gap-4 mb-6">
                                        {selectedContractor.avatarUrl &&
                                        selectedContractor.avatarUrl !== 'null' &&
                                        selectedContractor.avatarUrl !== '' ? (
                                            <img
                                                src={selectedContractor.avatarUrl}
                                                alt="avatar"
                                                className="h-16 w-16 rounded-full object-cover"
                                            />
                                        ) : (
                                            <div className="h-16 w-16 rounded-full bg-primary text-white flex items-center justify-center text-lg font-bold">
                                                {selectedContractor.firstName.charAt(0)}
                                                {selectedContractor.lastName.charAt(0)}
                                            </div>
                                        )}
                                        <div>
                                            <div className="text-lg font-semibold">Edit Contractor</div>
                                            <div className="text-sm text-muted-foreground">
                                                Update contractor information
                                            </div>
                                        </div>
                                    </div>
                                    {/* Reuse existing edit form (same as modal) */}
                                    {/* The block below mirrors the edit UI already defined in the modal section */}
                                    {/* For brevity, we leverage the same state and save handler already in file */}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Contractor Details Modal (kept for other entry points, but not used from cards) */}
            <Dialog
                open={isDetailsOpen}
                onOpenChange={(open) => {
                    if (open) {
                        setIsDetailsOpen(true)
                        return
                    }
                    // Always close the dialog and reset edit state to avoid empty modal
                    setIsEditOnboarding(false)
                    setIsDetailsOpen(false)
                    setSelectedContractor(null)
                }}
            >
                <DialogContent className="w-[80vw] max-w-none max-h-[90vh] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] ">
                    {selectedContractor && isEditOnboarding && (
                        <div className="space-y-6">
                            <div className="flex items-center gap-4 mb-6">
                                {selectedContractor.avatarUrl &&
                                selectedContractor.avatarUrl !== 'null' &&
                                selectedContractor.avatarUrl !== '' ? (
                                    <img
                                        src={selectedContractor.avatarUrl}
                                        alt="avatar"
                                        className="h-16 w-16 rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="h-16 w-16 rounded-full bg-primary text-white flex items-center justify-center text-lg font-bold">
                                        {selectedContractor.firstName.charAt(0)}
                                        {selectedContractor.lastName.charAt(0)}
                                    </div>
                                )}
                                <div>
                                    <div className="text-[30px] text-[#000000] font-bold">Edit Profile</div>
                                    <div className="text-sm text-muted-foreground">Update contractor information</div>
                                </div>
                            </div>
                            {/* Full contractor fields (same as add) */}
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="firstName">First Name</Label>
                                        <Input
                                            id="firstName"
                                            value={newContractor.firstName}
                                            onChange={(e) =>
                                                setNewContractor({ ...newContractor, firstName: e.target.value })
                                            }
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="lastName">Last Name</Label>
                                        <Input
                                            id="lastName"
                                            value={newContractor.lastName}
                                            onChange={(e) =>
                                                setNewContractor({ ...newContractor, lastName: e.target.value })
                                            }
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="email">Email</Label>
                                        <Input id="email" type="email" value={newContractor.email} disabled />
                                    </div>
                                    <div>
                                        <Label htmlFor="phone">Phone Number</Label>
                                        <Input
                                            id="phone"
                                            value={newContractor.phone}
                                            onChange={(e) =>
                                                setNewContractor({ ...newContractor, phone: e.target.value })
                                            }
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="dateOfBirth">Date of Birth</Label>
                                        <Input
                                            id="dateOfBirth"
                                            type="date"
                                            value={newContractor.dateOfBirth}
                                            onChange={(e) =>
                                                setNewContractor({ ...newContractor, dateOfBirth: e.target.value })
                                            }
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <Label htmlFor="homeBaseAddress">Home Base Address</Label>
                                        <Input
                                            id="homeBaseAddress"
                                            value={newContractor.homeBaseAddress}
                                            onChange={(e) =>
                                                setNewContractor({ ...newContractor, homeBaseAddress: e.target.value })
                                            }
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <Label>Specialization</Label>
                                        <Select
                                            value={newContractor.specializations[0] ?? undefined}
                                            onValueChange={(v) =>
                                                setNewContractor({ ...newContractor, specializations: [v] })
                                            }
                                        >
                                            <SelectTrigger>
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
                                        <Label>Skill Level</Label>
                                        <Select
                                            value={newContractor.skillLevel}
                                            onValueChange={(v) => setNewContractor({ ...newContractor, skillLevel: v })}
                                        >
                                            <SelectTrigger>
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
                                        <Label htmlFor="yearsExperience">Years Experience</Label>
                                        <Input
                                            id="yearsExperience"
                                            type="number"
                                            inputMode="numeric"
                                            step="1"
                                            min="1"
                                            max="100"
                                            value={newContractor.yearsExperience}
                                            onKeyDown={(e) => {
                                                if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault()
                                            }}
                                            onChange={(e) => {
                                                const value = parseInt(e.target.value, 10) || 1
                                                const clampedValue = Math.min(Math.max(value, 1), 100)
                                                setNewContractor({ ...newContractor, yearsExperience: clampedValue })
                                            }}
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="hourlyRate">Hourly Rate ($)</Label>
                                        <Input
                                            id="hourlyRate"
                                            type="number"
                                            inputMode="numeric"
                                            step="1"
                                            min="0"
                                            value={newContractor.hourlyRate}
                                            onKeyDown={(e) => {
                                                if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault()
                                            }}
                                            onChange={(e) =>
                                                setNewContractor({
                                                    ...newContractor,
                                                    hourlyRate: parseInt(e.target.value, 10) || 0
                                                })
                                            }
                                        />
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <Label>Location & Equipment</Label>
                                    <div>
                                        <Label htmlFor="serviceRadius">Service Radius (miles)</Label>
                                        <Input
                                            id="serviceRadius"
                                            type="range"
                                            min="5"
                                            max="100"
                                            value={newContractor.serviceRadius}
                                            onChange={(e) =>
                                                setNewContractor({
                                                    ...newContractor,
                                                    serviceRadius: parseInt(e.target.value)
                                                })
                                            }
                                        />
                                        <div className="text-sm text-muted-foreground mt-1">
                                            {newContractor.serviceRadius} miles
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="flex items-center space-x-2">
                                            <Checkbox
                                                id="hasVehicle"
                                                checked={newContractor.hasVehicle}
                                                onCheckedChange={(checked) =>
                                                    setNewContractor({ ...newContractor, hasVehicle: checked === true })
                                                }
                                            />
                                            <Label htmlFor="hasVehicle">Has reliable vehicle</Label>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <Checkbox
                                                id="ownsTools"
                                                checked={newContractor.ownsTools}
                                                onCheckedChange={(checked) =>
                                                    setNewContractor({ ...newContractor, ownsTools: checked === true })
                                                }
                                            />
                                            <Label htmlFor="ownsTools">Owns tools/equipment</Label>
                                        </div>
                                    </div>
                                    {newContractor.hasVehicle && (
                                        <div>
                                            <Label>Vehicle Type</Label>
                                            <Select
                                                value={newContractor.vehicleType}
                                                onValueChange={(v) =>
                                                    setNewContractor({ ...newContractor, vehicleType: v })
                                                }
                                            >
                                                <SelectTrigger>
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
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="licenseNumber">License Number (Optional)</Label>
                                        <Input
                                            id="licenseNumber"
                                            value={newContractor.licenseNumber}
                                            onChange={(e) =>
                                                setNewContractor({ ...newContractor, licenseNumber: e.target.value })
                                            }
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="licenseState">License State (Optional)</Label>
                                        <Input
                                            id="licenseState"
                                            value={newContractor.licenseState}
                                            onChange={(e) =>
                                                setNewContractor({ ...newContractor, licenseState: e.target.value })
                                            }
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="insuranceProvider">Insurance Provider (Optional)</Label>
                                        <Input
                                            id="insuranceProvider"
                                            value={newContractor.insuranceProvider}
                                            onChange={(e) =>
                                                setNewContractor({
                                                    ...newContractor,
                                                    insuranceProvider: e.target.value
                                                })
                                            }
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="emergencyContactName">Emergency Contact Name (Optional)</Label>
                                        <Input
                                            id="emergencyContactName"
                                            value={newContractor.emergencyContactName}
                                            onChange={(e) =>
                                                setNewContractor({
                                                    ...newContractor,
                                                    emergencyContactName: e.target.value
                                                })
                                            }
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="emergencyContactPhone">
                                            Emergency Contact Phone (Optional)
                                        </Label>
                                        <Input
                                            id="emergencyContactPhone"
                                            type="tel"
                                            value={newContractor.emergencyContactPhone}
                                            onChange={(e) => {
                                                const value = e.target.value
                                                // Allow only numbers, +, (, ), and spaces
                                                const filteredValue = value.replace(/[^0-9+() ]/g, '')
                                                setNewContractor({
                                                    ...newContractor,
                                                    emergencyContactPhone: filteredValue
                                                })
                                            }}
                                            placeholder="+1 (555) 123-4567"
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="flex justify-end gap-2">
                                <Button variant="outline" onClick={() => setIsEditOnboarding(false)}>
                                    Cancel
                                </Button>
                                <Button
                                    onClick={async () => {
                                        // Save only contractor details, not status
                                        if (!selectedContractor) return
                                        const payload = {
                                            firstName: newContractor.firstName,
                                            lastName: newContractor.lastName,
                                            phone: newContractor.phone || null,
                                            dateOfBirth: newContractor.dateOfBirth || null,
                                            specializations: newContractor.specializations,
                                            skillLevel: newContractor.skillLevel || null,
                                            yearsExperience: newContractor.yearsExperience || null,
                                            hourlyRate: newContractor.hourlyRate || null,
                                            homeBaseAddress: newContractor.homeBaseAddress,
                                            serviceRadius: newContractor.serviceRadius || null,
                                            hasVehicle: newContractor.hasVehicle || false,
                                            vehicleType: newContractor.vehicleType || null,
                                            ownsTools: newContractor.ownsTools || false,
                                            licenseNumber: newContractor.licenseNumber?.trim()
                                                ? newContractor.licenseNumber
                                                : null,
                                            licenseState: newContractor.licenseState?.trim()
                                                ? newContractor.licenseState
                                                : null,
                                            insuranceProvider: newContractor.insuranceProvider || null,
                                            emergencyContactName: newContractor.emergencyContactName || null,
                                            emergencyContactPhone: newContractor.emergencyContactPhone || null
                                        }
                                        try {
                                            const resp = await api.put(`/contractors/${selectedContractor.id}`, payload)
                                            const u = resp.data.data
                                            const updated: ContractorProfile = {
                                                id: u.id,
                                                firstName: u.firstName,
                                                lastName: u.lastName,
                                                email: u.email,
                                                phone: u.phone || '',
                                                dateOfBirth: u.dateOfBirth?.split('T')[0] || '',
                                                specializations: u.specializations || [],
                                                skillLevel: u.skillLevel || '',
                                                yearsExperience: u.yearsExperience || 0,
                                                hourlyRate: u.hourlyRate || 0,
                                                homeBaseAddress: u.homeBaseAddress || '',
                                                serviceRadius: u.serviceRadius || 25,
                                                serviceAreas: u.serviceAreas || [],
                                                hasVehicle: !!u.hasVehicle,
                                                vehicleType: u.vehicleType || '',
                                                ownsTools: !!u.ownsTools,
                                                licenseNumber: u.licenseNumber || '',
                                                licenseState: u.licenseState || '',
                                                insuranceProvider: u.insuranceProvider || '',
                                                status: u.status,
                                                onboardingCompleted: true,
                                                createdAt: u.createdAt?.split('T')[0] || '',
                                                lastActive: u.lastActive?.split('T')[0] || '',
                                                avatarUrl: undefined,
                                                creatorName: selectedContractor.creatorName,
                                                creatorEmail: selectedContractor.creatorEmail
                                            }
                                            setContractors((prev) =>
                                                prev.map((c) => (c.id === updated.id ? updated : c))
                                            )
                                            setSelectedContractor(updated)
                                            setIsEditOnboarding(false)
                                            toast({ title: 'Saved', description: 'Contractor updated' })
                                        } catch (e: unknown) {
                                            const err = e as { response?: { data?: { message?: string } } }
                                            toast({
                                                title: 'Error',
                                                description: err.response?.data?.message || 'Failed to update',
                                                variant: 'destructive'
                                            })
                                        }
                                    }}
                                >
                                    Save Changes
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Pending Approval Modal */}
            <Dialog open={isPendingOpen} onOpenChange={setIsPendingOpen}>
                <DialogContent
                    closeButton={false}
                    className="w-full sm:w-[90vw] lg:w-[80vw] max-w-none max-h-[90vh] rounded-xl overflow-hidden p-6 sm:p-10 lg:p-14 flex flex-col [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
                >
                    <DialogHeader className="mt-0 flex-row items-center justify-between space-y-0 text-left">
                        <DialogTitle className="font-bold text-2xl lg:text-[30px] text-[#000000]">
                            Pending Approval
                        </DialogTitle>
                        <DialogClose className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0051FE] text-white transition hover:bg-[#003ac0] focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 sm:h-9 sm:w-9">
                            <X className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                            <span className="sr-only">Close</span>
                        </DialogClose>
                    </DialogHeader>
                    <div className="mt-2 sm:mt-8 space-y-4 max-h-[70vh] overflow-y-auto pr-1">
                        {pendingContractors.length === 0 ? (
                            <div className="text-center py-8 text-muted-foreground">
                                {contractors.length === 0
                                    ? 'No contractor applications found'
                                    : 'No pending contractor applications available for your access level'}
                            </div>
                        ) : (
                            pendingContractors.map((c) => (
                                <div
                                    key={c.id}
                                    className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-[12px] border-[#D1D5DB] border-[1px] p-4 sm:p-6 bg-[#F6F7F9]"
                                >
                                    <div className="flex items-start sm:items-center gap-4 sm:gap-5 flex-1">
                                        <div className="h-12 w-12 sm:h-[48px] sm:w-[48px] rounded-full bg-primary text-white flex items-center justify-center text-sm font-bold">
                                            {c.firstName.charAt(0)}
                                            {c.lastName.charAt(0)}
                                        </div>
                                        <div className="grid grid-cols-2 xs:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-8 text-sm flex-1 w-full">
                                            <div className="space-y-1">
                                                <div className="text-sm font-semibold text-[#000000]">Name</div>
                                                <div className="font-medium text-xs sm:text-sm text-[#000000]">
                                                    Name
                                                </div>
                                            </div>
                                            <div className="space-y-1">
                                                <div className="text-xs sm:text-sm font-semibold text-[#000000]">
                                                    Service Type
                                                </div>
                                                <div className="font-medium text-xs sm:text-sm text-[#000000]">
                                                    {c.specializations?.[0] || '—'}
                                                </div>
                                            </div>
                                            <div className="space-y-1">
                                                <div className="text-xs sm:text-sm font-semibold text-[#000000]">
                                                    Application Date
                                                </div>
                                                <div className="font-medium text-xs sm:text-sm text-[#000000]">
                                                    {c.createdAt || '—'}
                                                </div>
                                            </div>
                                            <div className="space-y-1">
                                                <div className="text-xs sm:text-sm font-semibold text-[#000000]">
                                                    Status
                                                </div>
                                                <Badge
                                                    variant="secondary"
                                                    className="bg-[#FFDBD9] text-[#DA2323] font-semibold whitespace-nowrap text-[11px] lg:text-[13px] justify-center lg:w-[122.23px] lg:h-[22px] rounded-[3.81px] lg:py-[4px] lg:px-[7.62x]"
                                                >
                                                    Pending Approval
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-0 sm:ml-8 w-full sm:w-auto">
                                        <Button
                                            onClick={() => {
                                                setSelectedContractor(c)
                                                setIsPendingOpen(false)
                                                setIsPendingDetailsOpen(true)
                                            }}
                                            className="bg-[#0051FE] font-bold text-[13px] lg:text-sm w-[141px] h-[35px] lg:w-[149px] lg:h-[39px] rounded-[8px] py-[10px] px-5 text-white"
                                        >
                                            {c.status === 'rejected' ? 'View Details' : 'View Application'}
                                        </Button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Pending Details Modal */}
            <Dialog open={isPendingDetailsOpen} onOpenChange={setIsPendingDetailsOpen}>
                <DialogContent className="w-full sm:w-[90vw] lg:w-[80vw] max-w-none max-h-[90vh] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] p-6 sm:p-8 lg:p-10">
                    {selectedContractor && (
                        <>
                            <DialogHeader>
                                <DialogTitle className="font-bold text-2xl sm:text-[30px] text-[#000000] text-center sm:text-left">
                                    <span className="block sm:hidden">
                                        {selectedContractor.status === 'rejected' ? 'Rejected' : 'Pending Approval'}
                                    </span>
                                    <span className="hidden sm:block">
                                        {selectedContractor.status === 'rejected'
                                            ? `Rejected - ${selectedContractor.firstName} ${selectedContractor.lastName}`
                                            : `Pending Approval - ${selectedContractor.firstName} ${selectedContractor.lastName}`}
                                    </span>
                                </DialogTitle>
                            </DialogHeader>
                            <div className="rounded-xl border p-4 sm:p-6">
                                <div className="flex flex-col sm:flex-row items-start lg:items-center gap-4 mb-6 text-center sm:text-left">
                                    {selectedContractor.avatarUrl &&
                                    selectedContractor.avatarUrl !== 'null' &&
                                    selectedContractor.avatarUrl !== '' ? (
                                        <img
                                            src={selectedContractor.avatarUrl}
                                            alt="avatar"
                                            className="h-[60px] w-[60px] lg:h-[79px] lg:w-[79px] rounded-full object-cover"
                                        />
                                    ) : (
                                        <div
                                            className={`h-[60px] w-[60px] sm:h-[79px] sm:w-[79px] rounded-full text-white flex items-center justify-center text-lg sm:text-xl font-bold ${
                                                selectedContractor.status === 'rejected' ? 'bg-red-500' : 'bg-primary'
                                            }`}
                                        >
                                            {selectedContractor.firstName.charAt(0)}
                                            {selectedContractor.lastName.charAt(0)}
                                        </div>
                                    )}
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
                                    <div>
                                        <div className="text-[14px] text-[#000000] font-semibold mb-[17px]">Name</div>
                                        <div className="flex items-start xl:items-center gap-3 font-semibold text-[#000000] text-base sm:text-xl xl:text-[22px]">
                                            <div className="h-10 w-10 sm:h-[36px] sm:w-[36px] bg-[#3373FE] rounded-md flex items-center justify-center">
                                                <img src="/assets/images/Profile.svg" alt="" />
                                            </div>
                                            <span className="flex-1 min-w-0 break-words text-left">
                                                {selectedContractor.firstName} {selectedContractor.lastName}
                                            </span>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-[14px] text-[#000000] font-semibold mb-[17px]">Email</div>
                                        <div className="flex items-start xl:items-center gap-3 font-semibold text-[#000000] text-base sm:text-xl xl:text-[22px]">
                                            <div className="h-10 w-10 sm:min-h-[36px] sm:min-w-[36px] bg-[#3373FE] rounded-md flex items-center justify-center">
                                                <img src="/assets/images/Message.svg" alt="" />
                                            </div>
                                            <span className="flex-1 min-w-0 break-words text-left">
                                                {selectedContractor.email}
                                            </span>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-[14px] text-[#000000] font-semibold mb-[17px]">
                                            Phone Number
                                        </div>
                                        <div className="flex items-start xl:items-center gap-3 font-semibold text-[#000000] text-base sm:text-xl xl:text-[22px]">
                                            <div className="h-10 w-10 sm:h-[36px] sm:w-[36px] bg-[#3373FE] rounded-md flex items-center justify-center">
                                                <img src="/assets/images/Call.svg" alt="" />
                                            </div>
                                            <span className="flex-1 min-w-0 break-words text-left">
                                                {selectedContractor.phone || 'Not provided'}
                                            </span>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-[14px] text-[#000000] font-semibold mb-[17px]">
                                            Address
                                        </div>
                                        <div className="flex items-start xl:items-center gap-3 font-semibold text-[#000000] text-base sm:text-xl xl:text-[22px]">
                                            <div className="h-10 w-10 sm:h-[36px] sm:w-[36px] bg-[#3373FE] rounded-md flex items-center justify-center">
                                                <img src="/assets/images/Location.svg" alt="" />
                                            </div>
                                            <span className="flex-1 min-w-0 break-words text-left">
                                                {selectedContractor.homeBaseAddress || 'Not provided'}
                                            </span>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-[14px] text-[#000000] font-semibold mb-[17px]">
                                            Pay Rate
                                        </div>
                                        <div className="flex items-start xl:items-center gap-3 font-semibold text-[#000000] text-base sm:text-xl xl:text-[22px]">
                                            <div className="h-10 w-10 sm:h-[36px] sm:w-[36px] bg-[#3373FE] rounded-md flex items-center justify-center">
                                                <img src="/assets/images/Pay.svg" alt="" />
                                            </div>
                                            <span className="flex-1 min-w-0 text-left">
                                                ${selectedContractor.hourlyRate || 'Unknown'}/hr
                                            </span>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-[14px] text-[#000000] font-semibold mb-[17px]">
                                            Service Type
                                        </div>
                                        <div className="flex items-start xl:items-center gap-3 font-semibold text-[#000000] text-base sm:text-xl xl:text-[22px]">
                                            <div className="h-10 w-10 sm:h-[36px] sm:w-[36px] bg-[#3373FE] rounded-md flex items-center justify-center">
                                                <img src="/assets/images/Service.svg" alt="" />
                                            </div>
                                            <span className="flex-1 min-w-0 text-left">
                                                {selectedContractor.specializations?.[0] || '—'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-3 mt-6">
                                {selectedContractor.status === 'pending' ? (
                                    <Button
                                        variant="destructive"
                                        onClick={() => handleRejectContractor(selectedContractor.id)}
                                        className="w-full sm:w-[183px] h-[41px] rounded-[8px] font-bold text-sm sm:text-[16px]"
                                    >
                                        Reject Contractor
                                    </Button>
                                ) : selectedContractor.status === 'rejected' ? (
                                    <div className="text-sm text-muted-foreground px-4 py-3 bg-muted rounded-lg text-center sm:text-left w-full sm:w-auto">
                                        Contractor has been rejected and cannot access the system
                                    </div>
                                ) : null}
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default Contractors
