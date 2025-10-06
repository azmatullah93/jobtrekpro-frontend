import AddClientModal from '@/components/clients/AddClientModal'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { OPEN_CONVERT_ESTIMATE_TO_JOB_MODAL, OPEN_CREATE_JOB_MODAL } from '@/features/job/events/job.events'
import { useEvent } from '@/hooks'
import api from '@/lib/axios'
import { Edit3, Plus, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import ContractorAssignmentStep from './steps/ContractorAssignmentStep'
import InvoiceSummaryStep from './steps/InvoiceSummaryStep'

const steps = [
  'Select Client',
  'Service Details',
  'Tags & Preferences',
  'Assign Contractors (Priority List)',
  'Invoice Summary'
]

export default function CreateJobModal() {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const [isConvertMode, setIsConvertMode] = useState(false)
  const [estimateData, setEstimateData] = useState<any>(null)
  const { on, emit } = useEvent()

  // Clients state
  const [clients, setClients] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [isLoadingClients, setIsLoadingClients] = useState(false)
  const [addClientOpen, setAddClientOpen] = useState(false)
  const [selectedClient, setSelectedClient] = useState<any>(null)

  // Tags state
  const [jobTags, setJobTags] = useState<Array<{name: string, color: string}>>([])
  const [customTags, setCustomTags] = useState<Array<{name: string, color: string}>>([])
  const [newTagName, setNewTagName] = useState('')
  const [newTagColor, setNewTagColor] = useState('#0051FE')
  const [showColorPicker, setShowColorPicker] = useState(false)
  const [tagToDelete, setTagToDelete] = useState<{name: string, color: string} | null>(null)

  // Contractor state
  const [selectedContractors, setSelectedContractors] = useState<string[]>([])
  const [priorityContractors, setPriorityContractors] = useState<string[]>([])
  const [contractorCount, setContractorCount] = useState(0)

  // Price book state
  const [categories, setCategories] = useState<any[]>([])
  const [subcategories, setSubcategories] = useState<any[]>([])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedSubcategory, setSelectedSubcategory] = useState('')
  const [isLoadingCategories, setIsLoadingCategories] = useState(false)
  const [isLoadingSubcategories, setIsLoadingSubcategories] = useState(false)
  
  // Job details state
  const [jobTitle, setJobTitle] = useState('')
  const [jobPrice, setJobPrice] = useState<number | null>(null)
  const [jobDescription, setJobDescription] = useState('')
  const [additionalNotes, setAdditionalNotes] = useState('')
  const [selectedSubcategoryDetails, setSelectedSubcategoryDetails] = useState<any>(null)
  
  // Date and time state
  const [jobDate, setJobDate] = useState('')
  const [jobTime, setJobTime] = useState('')
  
  // Get today's date in YYYY-MM-DD format for min date validation (today and future dates)
  const getTodayDate = () => {
    const today = new Date()
    return today.toISOString().split('T')[0]
  }
  
  // Handle date change with validation
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedDate = e.target.value
    const today = getTodayDate()
    
    if (selectedDate < today) {
      // Don't allow past dates
      return
    }
    
    setJobDate(selectedDate)
  }
  
  // Individual service detail inputs
  const [serviceDuration, setServiceDuration] = useState('')
  const [serviceBasePrice, setServiceBasePrice] = useState('')
  const [serviceMaterialsCost, setServiceMaterialsCost] = useState('')
  const [serviceMarkup, setServiceMarkup] = useState('')
  const [serviceKeywords, setServiceKeywords] = useState('')
  const [serviceImage, setServiceImage] = useState('')
  
  // Advanced color picker state
  const [hue, setHue] = useState(220)
  const [saturation, setSaturation] = useState(100)
  const [lightness, setLightness] = useState(50)
  const [opacity, setOpacity] = useState(100)

  const suggestedTags: Array<{name: string, color: string}> = []

  // Combine suggested and custom tags
  const allAvailableTags = [...suggestedTags, ...customTags]

  const filteredClients = useMemo(() => {
    if (!search) return clients
    const q = search.toLowerCase()
    return clients.filter((c) =>
      (c.name || '').toLowerCase().includes(q) ||
      (c.email || '').toLowerCase().includes(q) ||
      (c.phone || '').toLowerCase().includes(q) ||
      (c.address || '').toLowerCase().includes(q)
    )
  }, [clients, search])

  const loadClients = async () => {
    setIsLoadingClients(true)
    try {
      const res = await api.get('/clients')
      setClients(res.data?.data || [])
    } catch (e) {
      console.error('Failed to load clients', e)
    } finally {
      setIsLoadingClients(false)
    }
  }

  const loadCategories = async () => {
    setIsLoadingCategories(true)
    try {
      const res = await api.get('/price-book')
      setCategories(res.data?.data || [])
    } catch (e) {
      console.error('Failed to load categories', e)
    } finally {
      setIsLoadingCategories(false)
    }
  }

  const loadSubcategories = async (categoryId: string) => {
    if (!categoryId) return
    
    setIsLoadingSubcategories(true)
    try {
      const res = await api.get(`/price-book/${categoryId}/items`)
      const items = res?.data?.data
      setSubcategories(Array.isArray(items) ? items : [])
    } catch (e) {
      console.error('Failed to load subcategories', e)
      setSubcategories([])
    } finally {
      setIsLoadingSubcategories(false)
    }
  }


  useEffect(() => {
    return on(OPEN_CREATE_JOB_MODAL, () => {
      setIsConvertMode(false)
      setEstimateData(null)
      setStep(0)
      setOpen(true)
      loadClients()
    })
  }, [on])

        useEffect(() => {
            return on(OPEN_CONVERT_ESTIMATE_TO_JOB_MODAL, (estimate: any) => {
              console.log('Estimate data received:', estimate)
              console.log('Estimate items:', estimate?.estimateItems)
              console.log('Estimate serviceDetails:', estimate?.serviceDetails)
              console.log('Estimate title:', estimate?.title)
              console.log('Estimate description:', estimate?.description)
              setIsConvertMode(true)
              setEstimateData(estimate)
              setStep(2) // Start from Step 3 (Tags & Preferences)
              setOpen(true)
              
              // Pre-populate client data from estimate
              if (estimate?.client) {
                setSelectedClient(estimate.client)
              }
              
              // Extract service details from serviceDetails JSON field
              let serviceDetails: any = {}
              if (estimate?.serviceDetails) {
                try {
                  serviceDetails = typeof estimate.serviceDetails === 'string' 
                    ? JSON.parse(estimate.serviceDetails) 
                    : estimate.serviceDetails
                } catch (e) {
                  console.error('Error parsing serviceDetails:', e)
                  serviceDetails = {}
                }
              }
              
              console.log('Parsed serviceDetails:', serviceDetails)
              
              // Pre-populate service details from estimate and serviceDetails
              setJobTitle(estimate.title || '')
              setJobDescription(estimate.description || '')
              setAdditionalNotes(estimate.notes || '')
              
              // Use serviceDetails for price book information
              setServiceBasePrice(serviceDetails.basePrice?.toString() || (estimate?.estimateItems?.[0]?.rate?.toString()) || '')
              setServiceMaterialsCost(serviceDetails.materialsCost?.toString() || '0')
              setServiceMarkup(serviceDetails.markup?.toString() || '0')
              setServiceKeywords(serviceDetails.keywords || '')
              setServiceDuration(serviceDetails.duration?.toString() || '1')
              
              // Set category and subcategory from serviceDetails
              if (serviceDetails.categoryId) {
                setSelectedCategory(serviceDetails.categoryId)
              }
              if (serviceDetails.subcategoryId) {
                setSelectedSubcategory(serviceDetails.subcategoryId)
              }
              
              // Set total amount from estimate
              if (estimate?.totalAmount) {
                setJobPrice(Number(estimate.totalAmount))
              }
              
              console.log('Set values:', {
                jobTitle: estimate?.title || '',
                jobDescription: estimate?.description || '',
                serviceBasePrice: serviceDetails?.basePrice?.toString() || estimate?.estimateItems?.[0]?.rate?.toString() || '',
                serviceMaterialsCost: serviceDetails?.materialsCost?.toString() || '0',
                serviceMarkup: serviceDetails?.markup?.toString() || '0',
                serviceKeywords: serviceDetails?.keywords || '',
                serviceDuration: serviceDetails?.duration?.toString() || '1',
                additionalNotes: estimate.notes || '',
                categoryId: serviceDetails.categoryId,
                subcategoryId: serviceDetails.subcategoryId
              })
              
              // Load categories for convert mode
              loadCategories()
    })
  }, [on])

  // Load categories when step 1 (Service Details) is reached
  useEffect(() => {
    if (step === 1) {
      loadCategories()
    }
  }, [step])

  const handleClientAdded = async () => {
    await loadClients()
  }

  const handleClientSelect = (client: any) => {
    setSelectedClient(client)
  }

  const handleCategorySelect = (categoryId: string) => {
    setSelectedCategory(categoryId)
    setSelectedSubcategory('') // Reset subcategory when category changes
    setJobPrice(null) // Reset price when category changes
    loadSubcategories(categoryId)
    
    // Auto-fill job title with category name
    const category = categories.find(cat => cat.id === categoryId)
    if (category) {
      setJobTitle(category.name)
    }
  }

  const handleSubcategorySelect = (subcategoryId: string) => {
    setSelectedSubcategory(subcategoryId)
    
    // Get details from selected subcategory
    const subcategory = subcategories.find(sub => sub.id === subcategoryId)
    if (subcategory) {
      // Store all subcategory details
      setSelectedSubcategoryDetails(subcategory)
      
      // Auto-fill all input fields with subcategory data
      setJobTitle(subcategory.name || '')
      setJobDescription(subcategory.description || '') // This will be the subcategory description
      setServiceDuration(subcategory.duration?.toString() || '')
      setServiceBasePrice(subcategory.basePrice?.toString() || '')
      setServiceMaterialsCost(subcategory.materialsCost?.toString() || '')
      setServiceMarkup(subcategory.markup?.toString() || '')
      setServiceKeywords(subcategory.keywords || '')
      setServiceImage(subcategory.image || '')
      // Don't auto-fill additional notes - let user add their own
      
      // Set price if available
      if (subcategory.price) {
        setJobPrice(subcategory.price)
      } else {
        setJobPrice(null)
      }
    } else {
      setJobPrice(null)
      setSelectedSubcategoryDetails(null)
      // Clear all fields
      setServiceDuration('')
      setServiceBasePrice('')
      setServiceMaterialsCost('')
      setServiceMarkup('')
      setServiceKeywords('')
      setServiceImage('')
    }
  }

  // Convert HSL to Hex
  const hslToHex = (h: number, s: number, l: number) => {
    h = h / 360
    s = s / 100
    l = l / 100

    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1
      if (t > 1) t -= 1
      if (t < 1/6) return p + (q - p) * 6 * t
      if (t < 1/2) return q
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6
      return p
    }

    let r, g, b

    if (s === 0) {
      r = g = b = l
    } else {
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s
      const p = 2 * l - q
      r = hue2rgb(p, q, h + 1/3)
      g = hue2rgb(p, q, h)
      b = hue2rgb(p, q, h - 1/3)
    }

    const toHex = (c: number) => {
      const hex = Math.round(c * 255).toString(16)
      return hex.length === 1 ? '0' + hex : hex
    }

    return `#${toHex(r)}${toHex(g)}${toHex(b)}`
  }

  // Update color when HSL values change
  useEffect(() => {
    const hexColor = hslToHex(hue, saturation, lightness)
    setNewTagColor(hexColor)
  }, [hue, saturation, lightness])

  const addCustomTag = () => {
    if (!newTagName.trim()) return
    const tagExists = customTags.some(tag => tag.name.toLowerCase() === newTagName.toLowerCase())
    if (tagExists) return
    
    const newTag = { name: newTagName.trim(), color: newTagColor }
    // Clear existing custom tags and add only the new one
    setCustomTags([newTag])
    // Auto-select the newly added tag (single selection only)
    setJobTags([newTag])
    setNewTagName('')
    setShowColorPicker(false)
  }

  const toggleTagSelection = (tag: {name: string, color: string}) => {
    const isSelected = jobTags.some(selectedTag => selectedTag.name === tag.name)
    if (isSelected) {
      setJobTags([]) // single-select: deselect if clicked again
    } else {
      setJobTags([tag]) // single-select: replace with the new tag
    }
  }

  const removeSelectedTag = (tagName: string) => {
    setJobTags(jobTags.filter(tag => tag.name !== tagName))
  }

  const isTagSelected = (tagName: string) => {
    return jobTags.some(tag => tag.name === tagName)
  }

  const confirmDeleteTag = (tag: {name: string, color: string}) => {
    setTagToDelete(tag)
  }

  const deleteTag = () => {
    if (!tagToDelete) return
    
    // Remove from custom tags
    setCustomTags(customTags.filter(tag => tag.name !== tagToDelete.name))
    
    // Remove from selected tags if selected
    setJobTags(jobTags.filter(tag => tag.name !== tagToDelete.name))
    
    setTagToDelete(null)
  }

  const cancelDeleteTag = () => {
    setTagToDelete(null)
  }

  // Step validation functions
  const isStepValid = (stepNumber: number): boolean => {
    if (isConvertMode) {
      // In convert mode, steps 0 and 1 are always valid (pre-filled from estimate)
      switch (stepNumber) {
        case 0: // Select Client (pre-filled from estimate)
        case 1: // Service Details (pre-filled from estimate)
          return true
        case 2: // Tags & Preferences
          return !!(jobDate && jobTime && jobTags.length > 0)
        case 3: // Contractor Assignment
          return contractorCount > 0
        case 4: // Invoice Summary
          return contractorCount > 0
        default:
          return false
      }
    } else {
      // Normal mode
    switch (stepNumber) {
      case 0: // Select Client
        return !!selectedClient?.id
      case 1: // Service Details
        return !!(
          selectedCategory && 
          selectedSubcategory && 
          serviceDuration && 
          serviceBasePrice && 
          serviceMaterialsCost && 
          serviceMarkup && 
          serviceKeywords
        )
      case 2: // Tags & Preferences
        return !!(jobDate && jobTime && jobTags.length > 0)
      case 3: // Contractor Assignment
        return contractorCount > 0
      case 4: // Invoice Summary
        return contractorCount > 0
      default:
        return false
      }
    }
  }

  const next = () => {
    if (isStepValid(step)) {
      setStep((s) => Math.min(s + 1, steps.length - 1))
    }
  }
  const prev = () => setStep((s) => Math.max(s - 1, 0))

  const handleContractorSelection = (contractors: string[], priorityContractors: string[]) => {
    console.log('Contractor selection updated:', { contractors, priorityContractors })
    setSelectedContractors(contractors)
    setPriorityContractors(priorityContractors)
  }

  const handleContractorCountUpdate = (count: number) => {
    setContractorCount(count)
  }



  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (isConvertMode) {
      // Convert mode: create job from estimate
      if (!estimateData?.id) return
      if (!jobTitle) return
      if (!jobDate || !jobTime) return

      setIsSubmitting(true)
      try {
        const payload: any = {
          clientId: estimateData.clientId,
          title: jobTitle,
          description: jobDescription || estimateData.description || '',
          jobDate,
          jobTime,
          durationHours: serviceDuration ? parseFloat(serviceDuration) : undefined,
          requestedService: jobTitle,
          jobTag: jobTags[0]?.name || undefined,
          serviceDetails: {
            durationHours: serviceDuration ? parseFloat(serviceDuration) : null,
            basePrice: serviceBasePrice ? parseFloat(serviceBasePrice) : null,
            materialsCost: serviceMaterialsCost ? parseFloat(serviceMaterialsCost) : null,
            markup: serviceMarkup ? parseFloat(serviceMarkup) : null,
            keywords: serviceKeywords || '',
            image: serviceImage || '',
            categoryId: null,
            subcategoryId: null,
            selectedSubcategoryName: null
          },
          selectedTags: jobTags.map((t) => t.name),
          locationAddress: estimateData.locationAddress || estimateData.client?.address || undefined,
          candidateContractorIds: selectedContractors,
          priorityContractorIds: priorityContractors.length > 0 ? priorityContractors : selectedContractors
        }

        console.log('Creating job from estimate with payload:', payload)
        console.log('Convert mode - Contractor selection debug:', {
          selectedContractors,
          priorityContractors,
          contractorCount,
          selectedContractorsLength: selectedContractors?.length,
          priorityContractorsLength: priorityContractors?.length,
          finalContractorIds: priorityContractors.length > 0 ? priorityContractors : selectedContractors
        })
        
        console.log('Arrays check:', {
          selectedContractorsIsArray: Array.isArray(selectedContractors),
          priorityContractorsIsArray: Array.isArray(priorityContractors),
          selectedContractorsContent: selectedContractors,
          priorityContractorsContent: priorityContractors
        })
        const res = await api.post('/jobs', payload)
        if (res?.data?.success) {
          // Now convert the estimate to job
          const convertRes = await api.post(`/estimates/${estimateData.id}/convert-to-job`)
          if (convertRes?.data?.success) {
            setOpen(false)
            // Reset state
            setIsConvertMode(false)
            setEstimateData(null)
            // Emit event to refresh both jobs and estimates lists
            emit('JOB_CREATED')
            emit('ESTIMATE_UPDATED')
            
            // Fallback: Force refresh after a delay in case event system fails
            setTimeout(() => {
              console.log('🔄 Fallback refresh triggered after estimate conversion')
              emit('JOB_CREATED')
              emit('ESTIMATE_UPDATED')
            }, 2000)
          }
        }
      } catch (e) {
        console.error('Failed to create job from estimate', e)
      } finally {
        setIsSubmitting(false)
      }
    } else {
      // Normal mode: create job normally
    if (!selectedClient?.id) return
    if (!jobTitle) return
    if (!jobDate || !jobTime) return

    setIsSubmitting(true)
    try {
      const payload: any = {
        clientId: selectedClient.id,
        title: jobTitle,
        description: jobDescription || additionalNotes || '',
        jobDate,
        jobTime,
        durationHours: serviceDuration ? parseFloat(serviceDuration) : undefined,
        requestedService: jobTitle || undefined,
        jobTag: jobTags[0]?.name || undefined,
        serviceDetails: {
          durationHours: serviceDuration ? parseFloat(serviceDuration) : null,
          basePrice: serviceBasePrice ? parseFloat(serviceBasePrice) : null,
          materialsCost: serviceMaterialsCost ? parseFloat(serviceMaterialsCost) : null,
          markup: serviceMarkup ? parseFloat(serviceMarkup) : null,
          keywords: serviceKeywords || '',
          image: serviceImage || '',
          categoryId: selectedCategory || null,
          subcategoryId: selectedSubcategory || null,
          selectedSubcategoryName: selectedSubcategoryDetails?.name || null
        },
        selectedTags: jobTags.map((t) => t.name),
        locationAddress: selectedClient.address || undefined,
          candidateContractorIds: selectedContractors,
        priorityContractorIds: priorityContractors.length > 0 ? priorityContractors : selectedContractors
      }

        console.log('Creating job with payload:', payload)
        console.log('Contractor selection debug:', {
          selectedContractors,
          priorityContractors,
          contractorCount,
          selectedContractorsLength: selectedContractors?.length,
          priorityContractorsLength: priorityContractors?.length,
          finalContractorIds: priorityContractors.length > 0 ? priorityContractors : selectedContractors
        })
        
        console.log('Arrays check:', {
          selectedContractorsIsArray: Array.isArray(selectedContractors),
          priorityContractorsIsArray: Array.isArray(priorityContractors),
          selectedContractorsContent: selectedContractors,
          priorityContractorsContent: priorityContractors
        })
      const res = await api.post('/jobs', payload)
        console.log('Job creation response:', res.data)
      if (res?.data?.success) {
          console.log('Job created successfully, emitting JOB_CREATED event')
        setOpen(false)
        emit('JOB_CREATED')
        
        // Fallback: Force refresh after a delay in case event system fails
        setTimeout(() => {
          console.log('🔄 Fallback refresh triggered after job creation')
          emit('JOB_CREATED')
        }, 2000)
        } else {
          console.error('Job creation failed:', res.data)
      }
    } catch (e) {
      console.error('Failed to create job', e)
    } finally {
      setIsSubmitting(false)
      }
    }
  }

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen)
    if (!newOpen) {
      // Reset state when modal closes
      setIsConvertMode(false)
      setEstimateData(null)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-5xl max-h-[95vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle>{isConvertMode ? 'Convert Estimate to Job' : 'Add New Job'}</DialogTitle>
        </DialogHeader>

        {/* Stepper */}
        <div className="w-full bg-muted rounded flex-shrink-0">
          <div className="grid grid-cols-5 gap-2 p-3">
            {steps.map((label, i) => (
              <div key={label} className="space-y-1">
                <div className={`h-1 rounded ${
                  isConvertMode 
                    ? (i < 2 ? 'bg-green-500' : (i <= step && isStepValid(i) ? 'bg-green-500' : (i <= step ? 'bg-primary' : 'bg-muted-foreground/20')))
                    : (i <= step ? 'bg-primary' : 'bg-muted-foreground/20')
                }`}></div>
                <div className="text-xs text-center">
                  <div className={`font-semibold ${
                    isConvertMode && (i < 2 || (i <= step && isStepValid(i))) ? 'text-green-600' : ''
                  }`}>Step {i + 1}</div>
                  <div className={`text-muted-foreground ${
                    isConvertMode && (i < 2 || (i <= step && isStepValid(i))) ? 'text-green-600' : ''
                  }`}>
                    {isConvertMode && (i < 2 || (i <= step && isStepValid(i))) ? `${label} ✓` : label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto px-1 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
          <div className="py-4">

            {/* Step content */}
        {step === 0 && (
          <div className="space-y-4">
            <div className="font-semibold">Select or Create Client</div>
            
            
            {selectedClient && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="text-sm font-medium text-green-800">Selected Client:</div>
                <div className="text-sm text-green-700">
                  {selectedClient.name} • {selectedClient.email || selectedClient.phone || 'No contact info'}
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setSelectedClient(null)}
                  className="mt-2"
                  disabled={isConvertMode}
                >
                  Change Client
                </Button>
              </div>
            )}

            {!selectedClient && (
              <>
                <div className="flex gap-2">
                  <Input
                    placeholder="Search existing client by name, email or phone number..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    disabled={isConvertMode}
                    className={isConvertMode ? "bg-gray-50" : ""}
                  />
                  <Button variant="outline" onClick={loadClients} disabled={isLoadingClients || isConvertMode}>
                    {isLoadingClients ? 'Loading...' : 'Search'}
                  </Button>
                  <Button onClick={() => setAddClientOpen(true)} disabled={isConvertMode}>+ Add New Client</Button>
                </div>
                <div className="rounded border max-h-60 overflow-y-auto">
                  <div className="grid grid-cols-4 text-xs text-muted-foreground px-4 py-2 border-b bg-gray-50">
                    <div>Client</div>
                    <div>Email Address</div>
                    <div>Phone Number</div>
                    <div>Address</div>
                  </div>
                  {filteredClients.map((c) => (
                    <div 
                      key={c.id} 
                      className={`grid grid-cols-4 px-4 py-3 text-sm border-b last:border-b-0 ${isConvertMode ? 'cursor-not-allowed bg-gray-50' : 'hover:bg-gray-50 cursor-pointer'}`}
                      onClick={isConvertMode ? undefined : () => handleClientSelect(c)}
                    >
                      <div className="font-medium">{c.name}</div>
                      <div>{c.email || '—'}</div>
                      <div>{c.phone || '—'}</div>
                      <div>{c.address || '—'}</div>
                    </div>
                  ))}
                  {!filteredClients.length && (
                    <div className="px-4 py-6 text-sm text-muted-foreground">No clients found.</div>
                  )}
                </div>
              </>
            )}


            <div className="flex justify-end">
              <Button onClick={next} disabled={!isStepValid(0)}>
                Next
                {!isStepValid(0) && <span className="ml-2 text-xs">(Select a client)</span>}
              </Button>
            </div>

            <AddClientModal open={addClientOpen} onOpenChange={setAddClientOpen} onClientAdded={handleClientAdded} />
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div className="font-semibold">Service Details</div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs mb-2">Category (Price Book)</div>
                <Select value={selectedCategory} onValueChange={handleCategorySelect} disabled={isConvertMode}>
                  <SelectTrigger className={isConvertMode ? "bg-gray-50" : ""}>
                    <SelectValue placeholder={
                      isConvertMode 
                        ? (selectedCategory ? "Category from estimate" : "No category in estimate") 
                        : (isLoadingCategories ? "Loading categories..." : "Select Category")
                    } />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <div className="text-xs mb-2">Service (Price Book)</div>
                <Select 
                  value={selectedSubcategory} 
                  onValueChange={handleSubcategorySelect}
                  disabled={!selectedCategory || isLoadingSubcategories || isConvertMode}
                >
                  <SelectTrigger className={isConvertMode ? "bg-gray-50" : ""}>
                    <SelectValue placeholder={
                      isConvertMode
                        ? (selectedSubcategory ? "Service from estimate" : "No service in estimate")
                        : (!selectedCategory 
                        ? "Select category first" 
                        : isLoadingSubcategories 
                          ? "Loading services..." 
                              : "Select Service")
                    } />
                  </SelectTrigger>
                  <SelectContent>
                    {(Array.isArray(subcategories) ? subcategories : []).map((subcategory) => (
                      <SelectItem key={subcategory.id} value={subcategory.id}>
                        {subcategory.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {jobPrice && (
                <div className="col-span-2">
                  <div className="text-xs mb-2">Service Price</div>
                  <Input 
                    placeholder="Service Price" 
                    value={`$${jobPrice}`}
                    disabled
                    className="bg-gray-50"
                  />
                </div>
              )}
              
              {jobTitle && (
                <div className="col-span-2">
                  <div className="text-xs mb-2">Job Title</div>
                  <Input 
                    placeholder="Job Title" 
                    value={jobTitle}
                    disabled
                    className="bg-gray-50"
                  />
                </div>
              )}
              {/* Service Details Input Fields */}
              {isConvertMode ? (
                <>
                  <div>
                    <div className="text-xs mb-2">Duration (hours)</div>
                    <Input 
                      placeholder="0" 
                      value={serviceDuration}
                      onChange={(e) => {
                        const value = e.target.value
                        // Only allow positive integers (no decimals, no negatives)
                        if (value === '' || /^\d+$/.test(value)) {
                          setServiceDuration(value)
                        }
                      }}
                      type="number"
                      min="0"
                      step="1"
                      disabled={isConvertMode}
                      className={isConvertMode ? "bg-gray-50" : ""}
                    />
                  </div>
                  
                  <div>
                    <div className="text-xs mb-2">Base Price ($)</div>
                    <Input 
                      placeholder="0" 
                      value={serviceBasePrice}
                      onChange={(e) => {
                        const value = e.target.value
                        // Only allow positive numbers (no negatives, no empty)
                        if (value === '' || /^\d+(\.\d+)?$/.test(value)) {
                          setServiceBasePrice(value)
                        }
                      }}
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      disabled={isConvertMode}
                      className={isConvertMode ? "bg-gray-50" : ""}
                    />
                  </div>
                  
                  <div>
                    <div className="text-xs mb-2">Materials Cost ($)</div>
                    <Input 
                      placeholder="0" 
                      value={serviceMaterialsCost}
                      onChange={(e) => {
                        const value = e.target.value
                        // Only allow positive numbers (no negatives, no empty)
                        if (value === '' || /^\d+(\.\d+)?$/.test(value)) {
                          setServiceMaterialsCost(value)
                        }
                      }}
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      disabled={isConvertMode}
                      className={isConvertMode ? "bg-gray-50" : ""}
                    />
                  </div>
                  
                  <div>
                    <div className="text-xs mb-2">Markup (%)</div>
                    <Input 
                      placeholder="0" 
                      value={serviceMarkup}
                      onChange={(e) => {
                        const value = e.target.value
                        // Only allow positive numbers (no negatives, no empty)
                        if (value === '' || /^\d+(\.\d+)?$/.test(value)) {
                          setServiceMarkup(value)
                        }
                      }}
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      disabled={isConvertMode}
                      className={isConvertMode ? "bg-gray-50" : ""}
                    />
                  </div>
                  
                </>
              ) : selectedSubcategory && (
                <>
                  <div>
                    <div className="text-xs mb-2">Duration (hours)</div>
                    <Input 
                      placeholder="0" 
                      value={serviceDuration}
                      onChange={(e) => {
                        const value = e.target.value
                        if (value === '' || /^\d+$/.test(value)) {
                          setServiceDuration(value)
                        }
                      }}
                      type="number"
                      min="0"
                      step="1"
                    />
                  </div>
                  
                  <div>
                    <div className="text-xs mb-2">Base Price ($)</div>
                    <Input 
                      placeholder="0" 
                      value={serviceBasePrice}
                      onChange={(e) => {
                        const value = e.target.value
                        if (value === '' || /^\d+(\.\d+)?$/.test(value)) {
                          setServiceBasePrice(value)
                        }
                      }}
                      type="number"
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>
                  
                  <div>
                    <div className="text-xs mb-2">Materials Cost ($)</div>
                    <Input 
                      placeholder="0" 
                      value={serviceMaterialsCost}
                      onChange={(e) => {
                        const value = e.target.value
                        if (value === '' || /^\d+(\.\d+)?$/.test(value)) {
                          setServiceMaterialsCost(value)
                        }
                      }}
                      type="number"
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>
                  
                  <div>
                    <div className="text-xs mb-2">Markup (%)</div>
                    <Input 
                      placeholder="0" 
                      value={serviceMarkup}
                      onChange={(e) => {
                        const value = e.target.value
                        if (value === '' || /^\d+(\.\d+)?$/.test(value)) {
                          setServiceMarkup(value)
                        }
                      }}
                      type="number"
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>
                </>
              )}
              
              {/* Keywords and Service Description in same row */}
              {isConvertMode ? (
                <>
                  <div>
                    <div className="text-xs mb-2">Keywords</div>
                    <Input 
                      placeholder="Keywords (separate with commas)" 
                      value={serviceKeywords}
                      onChange={(e) => setServiceKeywords(e.target.value)}
                      required
                      disabled={isConvertMode}
                      className={isConvertMode ? "bg-gray-50" : ""}
                    />
                  </div>
                  
                  <div>
                    <div className="text-xs mb-2">Service Description</div>
                    <Textarea 
                      placeholder="Service description..." 
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      className={isConvertMode ? "bg-gray-50" : "bg-gray-50"}
                      disabled={isConvertMode}
                    />
                  </div>
                </>
              ) : selectedSubcategory && (
                <>
                  <div>
                    <div className="text-xs mb-2">Keywords</div>
                    <Input 
                      placeholder="Keywords (separate with commas)" 
                      value={serviceKeywords}
                      onChange={(e) => setServiceKeywords(e.target.value)}
                      required
                    />
                  </div>
                  
                  <div>
                    <div className="text-xs mb-2">Service Description</div>
                    <Textarea 
                      placeholder="Service description..." 
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      className="bg-gray-50"
                    />
                  </div>
                </>
              )}
              
              <div className="col-span-2">
                <div className="text-xs mb-2">Additional Notes</div>
                <Textarea 
                  placeholder="Add any additional notes for this job..." 
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  disabled={isConvertMode}
                  className={isConvertMode ? "bg-gray-50" : ""}
                />
              </div>
            </div>
            
            
            <div className="flex justify-between mt-2">
              <Button variant="outline" onClick={prev}>Previous</Button>
              <Button onClick={next} disabled={!isStepValid(1)}>
                Next
                {!isStepValid(1) && <span className="ml-2 text-xs">(Fill all service details)</span>}
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="font-semibold">Tags & Preferences</div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs mb-2">Date</div>
                  <Input 
                    type="date" 
                    value={jobDate}
                    onChange={handleDateChange}
                    min={getTodayDate()}
                    required
                  />
                </div>
                <div>
                  <div className="text-xs mb-2">Time</div>
                  <Input 
                    type="time" 
                    value={jobTime}
                    onChange={(e) => setJobTime(e.target.value)}
                    required
                  />
                </div>
              </div>
              
              <div>
                <div className="text-xs mb-2">Tags</div>
                
                {/* Selected Tags Display */}
                {jobTags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {jobTags.map((tag, index) => (
                      <div 
                        key={index}
                        className="px-3 py-1 text-xs rounded-full flex items-center gap-1"
                        style={{ backgroundColor: tag.color, color: 'white' }}
                      >
                        {tag.name}
                        <X 
                          size={12} 
                          className="cursor-pointer hover:bg-white/20 rounded" 
                          onClick={() => removeSelectedTag(tag.name)}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Available Tags Selection */}
                <div className="mb-4">
                  <div className="text-xs font-medium mb-2">Select Tags</div>
                  <div className="flex flex-wrap gap-2">
                    {allAvailableTags.map((tag, index) => (
                      <div key={index} className="relative group">
                        <button
                          type="button"
                          className={`px-3 py-1 text-xs rounded-full border-2 transition-all ${
                            isTagSelected(tag.name) 
                              ? 'border-gray-800 shadow-md' 
                              : 'border-gray-200 hover:border-gray-400'
                          }`}
                          style={{ 
                            backgroundColor: isTagSelected(tag.name) ? tag.color : 'white',
                            color: isTagSelected(tag.name) ? 'white' : tag.color
                          }}
                          onClick={() => toggleTagSelection(tag)}
                        >
                          {tag.name}
                        </button>
                        
                        {/* Show delete button for custom tags only */}
                        {customTags.includes(tag) && (
                          <div className="absolute -top-5 -right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              className="w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                              onClick={(e) => {
                                e.stopPropagation()
                                confirmDeleteTag(tag)
                              }}
                            >
                              <X size={10} />
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Add New Custom Tag Section */}
                <div className="space-y-3">
                  <div className="text-xs font-medium">Add New Custom Tag</div>
                  <div className="flex gap-2">
                    <div className="flex-1 relative">
                      <Input
                        placeholder="Enter Tag e.g. 'Urgent'"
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

                  {/* Advanced Color Picker */}
                  {showColorPicker && (
                    <div className="p-4 border rounded-lg bg-white shadow-lg">
                      <div className="text-sm font-medium mb-4">Choose Color</div>
                      
                      {/* Main Color Square */}
                      <div className="relative mb-4">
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
                          {/* Color Selector Circle */}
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
                      <div className="mb-4">
                        <div className="text-xs font-medium mb-2">Hue</div>
                        <div className="relative">
                          <div 
                            className="w-full h-6 rounded border border-gray-300 cursor-pointer"
                            style={{
                              background: 'linear-gradient(to right, #ff0000 0%, #ffff00 16.66%, #00ff00 33.33%, #00ffff 50%, #0000ff 66.66%, #ff00ff 83.33%, #ff0000 100%)'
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
                      <div className="mb-4">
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

                      {/* Color Value Inputs */}
                      <div className="flex gap-2 items-center">
                        <div className="text-xs font-medium">Hex:</div>
                        <input
                          type="text"
                          value={newTagColor.toUpperCase()}
                          onChange={(e) => {
                            const hex = e.target.value
                            if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
                              setNewTagColor(hex)
                            }
                          }}
                          className="w-20 px-2 py-1 text-xs border border-gray-300 rounded"
                        />
                        <div className="text-xs font-medium ml-2">Opacity:</div>
                        <input
                          type="text"
                          value={`${opacity}%`}
                          onChange={(e) => {
                            const value = parseInt(e.target.value.replace('%', ''))
                            if (!isNaN(value) && value >= 0 && value <= 100) {
                              setOpacity(value)
                            }
                          }}
                          className="w-16 px-2 py-1 text-xs border border-gray-300 rounded"
                        />
                      </div>

                      {/* Quick Color Presets */}
                      <div className="mt-4">
                        <div className="text-xs font-medium mb-2">Quick Colors</div>
                        <div className="flex gap-2">
                          {['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#6B7280', '#000000'].map(color => (
                            <button
                              key={color}
                              type="button"
                              className={`w-6 h-6 rounded border-2 ${newTagColor === color ? 'border-gray-800' : 'border-gray-300'}`}
                              style={{ backgroundColor: color }}
                              onClick={() => setNewTagColor(color)}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Delete Confirmation Modal */}
                {tagToDelete && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-96 max-w-[90vw]">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-red-600">Delete Tag</h3>
                        <button
                          type="button"
                          onClick={cancelDeleteTag}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          <X size={20} />
                        </button>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-8 h-8 rounded border border-gray-300"
                            style={{ backgroundColor: tagToDelete.color }}
                          />
                          <div>
                            <p className="text-sm text-gray-600">Are you sure you want to delete this tag?</p>
                            <p className="font-medium text-gray-900">"{tagToDelete.name}"</p>
                          </div>
                        </div>
                        
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                          <p className="text-sm text-yellow-800">
                            ⚠️ This action cannot be undone. The tag will be removed from all jobs and cannot be recovered.
                          </p>
                        </div>
                        
                        <div className="flex gap-2 pt-4">
                          <Button
                            type="button"
                            variant="destructive"
                            onClick={deleteTag}
                            className="flex-1"
                          >
                            Yes, Delete Tag
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={cancelDeleteTag}
                            className="flex-1"
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="flex justify-between mt-2">
              <Button variant="outline" onClick={prev}>Previous</Button>
                <Button onClick={next} disabled={!isStepValid(2)}>
                  Next
                  {!isStepValid(2) && <span className="ml-2 text-xs">(Fill date, time & add tag)</span>}
                </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <ContractorAssignmentStep 
            onNext={next} 
            onPrev={prev} 
            jobDate={jobDate}
            jobTime={jobTime}
            durationHours={parseFloat(serviceDuration) || undefined}
            onContractorSelection={handleContractorSelection}
            onContractorCountUpdate={handleContractorCountUpdate}
            isStepValid={isStepValid(3)}
            validationMessage="No contractors found"
            selectedContractors={selectedContractors}
            priorityContractors={priorityContractors}
            contractorCount={contractorCount}
          />
        )}

        {step === 4 && (
          <InvoiceSummaryStep 
            onPrev={prev} 
            onSubmit={handleSubmit}
            isStepValid={isStepValid(4)}
            validationMessage="Complete all steps"
            isLoading={isSubmitting}
          />
        )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
