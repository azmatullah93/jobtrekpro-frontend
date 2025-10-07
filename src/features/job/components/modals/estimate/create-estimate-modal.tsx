import AddClientModal from '@/components/clients/AddClientModal'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { OPEN_CREATE_ESTIMATE_MODAL } from '@/features/job/events/job.events'
import { useEvent } from '@/hooks'
import api from '@/lib/axios'
import { Plus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

const steps = [
  'Select Client',
  'Service Details'
]

export default function CreateEstimateModal() {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const [editingEstimate, setEditingEstimate] = useState<any>(null)
  const { on, emit } = useEvent()

  // Clients state
  const [clients, setClients] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [isLoadingClients, setIsLoadingClients] = useState(false)
  const [addClientOpen, setAddClientOpen] = useState(false)
  const [selectedClient, setSelectedClient] = useState<any>(null)

  // Price book state
  const [categories, setCategories] = useState<any[]>([])
  const [subcategories, setSubcategories] = useState<any[]>([])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedSubcategory, setSelectedSubcategory] = useState('')
  const [isLoadingCategories, setIsLoadingCategories] = useState(false)
  const [isLoadingSubcategories, setIsLoadingSubcategories] = useState(false)
  
  // Job details state (same as job creation)
  const [jobTitle, setJobTitle] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [additionalNotes, setAdditionalNotes] = useState('')
  const [locationAddress, setLocationAddress] = useState('')
  const [selectedSubcategoryDetails, setSelectedSubcategoryDetails] = useState<any>(null)
  
  // Individual service detail inputs
  const [serviceDuration, setServiceDuration] = useState('')
  const [serviceBasePrice, setServiceBasePrice] = useState('')
  const [serviceMaterialsCost, setServiceMaterialsCost] = useState('')
  const [serviceMarkup, setServiceMarkup] = useState('')
  const [serviceKeywords, setServiceKeywords] = useState('')
  const [serviceImage, setServiceImage] = useState('')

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
    return on(OPEN_CREATE_ESTIMATE_MODAL, async (estimateData?: any) => {
      setStep(0)
      setOpen(true)
      setEditingEstimate(estimateData || null)
      loadClients()
      
      // If editing an existing estimate, populate the form
      if (estimateData) {
        await populateFormWithEstimate(estimateData)
      } else {
        resetForm()
      }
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

  const populateFormWithEstimate = async (estimate: any) => {
    // Set client
    if (estimate.client) {
      setSelectedClient(estimate.client)
    }
    
    // Set basic details
    setJobTitle(estimate.title || '')
    setJobDescription(estimate.description || '')
    setAdditionalNotes(estimate.notes || '')
    
    // Set location
    setLocationAddress(estimate.locationAddress || '')
    
    // Load categories first
    await loadCategories()
    
    // If there are service details stored, use them
    if (estimate.serviceDetails) {
      setServiceDuration(estimate.serviceDetails.duration || '1')
      setServiceBasePrice(estimate.serviceDetails.basePrice || '0')
      setServiceMaterialsCost(estimate.serviceDetails.materialsCost || '0')
      setServiceMarkup(estimate.serviceDetails.markup || '0')
      setServiceKeywords(estimate.serviceDetails.keywords || 'Service')
      
      // Set category and load subcategories
      if (estimate.serviceDetails.categoryId) {
        setSelectedCategory(estimate.serviceDetails.categoryId)
        await loadSubcategories(estimate.serviceDetails.categoryId)
        
        // Set subcategory after subcategories are loaded
        if (estimate.serviceDetails.subcategoryId) {
          setTimeout(() => {
            setSelectedSubcategory(estimate.serviceDetails.subcategoryId)
          }, 100)
        }
      }
    } else if (estimate.estimateItems && estimate.estimateItems.length > 0) {
      // Fallback to estimate items if service details not available
      const firstItem = estimate.estimateItems[0]
      
      setServiceDuration('1') // Default duration
      setServiceBasePrice(firstItem.rate?.toString() || '0')
      setServiceMaterialsCost('0')
      setServiceMarkup('0')
      setServiceKeywords(firstItem.description || 'Service')
      
      // Set default category and subcategory
      if (categories.length > 0) {
        setSelectedCategory(categories[0].id)
        await loadSubcategories(categories[0].id)
      }
    } else {
      // Set default values for required fields to pass validation
      setServiceDuration('1')
      setServiceBasePrice('0')
      setServiceMaterialsCost('0')
      setServiceMarkup('0')
      setServiceKeywords('Service')
      
      // Set default category and subcategory
      if (categories.length > 0) {
        setSelectedCategory(categories[0].id)
        await loadSubcategories(categories[0].id)
      }
    }
  }

  const resetForm = () => {
    setSelectedClient(null)
    setJobTitle('')
    setJobDescription('')
    setAdditionalNotes('')
    setLocationAddress('')
    setServiceDuration('')
    setServiceBasePrice('')
    setServiceMaterialsCost('')
    setServiceMarkup('')
    setServiceKeywords('')
    setSelectedCategory('')
    setSelectedSubcategory('')
    setSelectedSubcategoryDetails(null)
  }

  const handleClientSelect = (client: any) => {
    setSelectedClient(client)
  }

  const handleCategorySelect = (categoryId: string) => {
    setSelectedCategory(categoryId)
    setSelectedSubcategory('') // Reset subcategory when category changes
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
      setJobDescription(subcategory.description || '')
      setServiceDuration(subcategory.duration?.toString() || '')
      setServiceBasePrice(subcategory.basePrice?.toString() || '')
      setServiceMaterialsCost(subcategory.materialsCost?.toString() || '')
      setServiceMarkup(subcategory.markup?.toString() || '')
      setServiceKeywords(subcategory.keywords || '')
      setServiceImage(subcategory.image || '')
    } else {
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

  // Step validation functions
  const isStepValid = (stepNumber: number): boolean => {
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
      default:
        return false
    }
  }

  const next = () => {
    if (isStepValid(step)) {
      setStep((s) => Math.min(s + 1, steps.length - 1))
    }
  }
  const prev = () => setStep((s) => Math.max(s - 1, 0))

  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (!selectedClient?.id) return
    if (!jobTitle) return

    setIsSubmitting(true)
    try {
      // Calculate totals (same as job creation)
      const basePrice = parseFloat(serviceBasePrice) || 0
      const materialsCost = parseFloat(serviceMaterialsCost) || 0
      const markup = parseFloat(serviceMarkup) || 0
      const markupAmount = (basePrice * markup) / 100
      const subtotal = basePrice + materialsCost + markupAmount
      const totalAmount = subtotal

      // Create estimate items
      const items = [{
        description: jobTitle,
        quantity: 1,
        rate: totalAmount,
        amount: totalAmount
      }]

      const payload = {
        clientId: selectedClient.id,
        title: jobTitle,
        description: jobDescription || additionalNotes || '',
        locationAddress: locationAddress || selectedClient.address || undefined,
        items: items,
        // Store service details for editing
        serviceDetails: {
          duration: serviceDuration,
          basePrice: serviceBasePrice,
          materialsCost: serviceMaterialsCost,
          markup: serviceMarkup,
          keywords: serviceKeywords,
          categoryId: selectedCategory,
          subcategoryId: selectedSubcategory
        }
      }

      let res
      if (editingEstimate) {
        // Update existing estimate
        res = await api.put(`/estimates/${editingEstimate.id}`, payload)
      } else {
        // Create new estimate
        res = await api.post('/estimates', payload)
      }

      if (res?.data?.success) {
        // If editing an estimate, the backend already sends the email automatically
        if (editingEstimate) {
          emit('ESTIMATE_UPDATED_AND_SENT')
        } else {
          emit('ESTIMATE_CREATED')
        }
        
        setOpen(false)
        // Reset form
        resetForm()
        setStep(0)
        setEditingEstimate(null)
      }
    } catch (e) {
      console.error('Failed to create estimate', e)
    } finally {
      setIsSubmitting(false)
    }
  }


  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-5xl max-h-[95vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle>{editingEstimate ? 'Edit Estimate' : 'Create New Estimate'}</DialogTitle>
        </DialogHeader>

        {/* Stepper */}
        <div className="w-full bg-muted rounded flex-shrink-0">
          <div className="grid grid-cols-2 gap-2 p-3">
            {steps.map((label, i) => (
              <div key={label} className="space-y-1">
                <div className={`h-1 rounded ${i <= step ? 'bg-primary' : 'bg-muted-foreground/20'}`}></div>
                <div className="text-xs text-center">
                  <div className="font-semibold">Step {i + 1}</div>
                  <div className="text-muted-foreground">{label}</div>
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
                      />
                      <Button variant="outline" onClick={loadClients} disabled={isLoadingClients}>
                        {isLoadingClients ? 'Loading...' : 'Search'}
                      </Button>
                      <Button onClick={() => setAddClientOpen(true)}>+ Add New Client</Button>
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
                          className="grid grid-cols-4 px-4 py-3 text-sm border-b last:border-b-0 hover:bg-gray-50 cursor-pointer"
                          onClick={() => handleClientSelect(c)}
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
                    <Select value={selectedCategory} onValueChange={handleCategorySelect}>
                      <SelectTrigger>
                        <SelectValue placeholder={isLoadingCategories ? "Loading categories..." : "Select Category"} />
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
                      disabled={!selectedCategory || isLoadingSubcategories}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={
                          !selectedCategory 
                            ? "Select category first" 
                            : isLoadingSubcategories 
                              ? "Loading services..." 
                              : "Select Service"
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
                  
                  {/* Service Details Input Fields */}
                  {selectedSubcategory && (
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
                        />
                      </div>
                      
                    </>
                  )}
                  
                  {/* Keywords and Service Description in same row */}
                  {selectedSubcategory && (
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
                      placeholder="Add any additional notes for this estimate..." 
                      value={additionalNotes}
                      onChange={(e) => setAdditionalNotes(e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="flex justify-between mt-2">
                  <Button variant="outline" onClick={prev}>Previous</Button>
                  <Button onClick={handleSubmit} disabled={!isStepValid(1) || isSubmitting}>
                    {isSubmitting ? (editingEstimate ? 'Updating & Sending...' : 'Creating...') : (editingEstimate ? 'Update & Send Estimate' : 'Create Estimate')}
                    {!isStepValid(1) && <span className="ml-2 text-xs">(Fill all service details)</span>}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
