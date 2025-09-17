import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import api from '@/lib/axios'
import { useEffect, useState } from 'react'

interface ServiceDetailsStepProps {
  onNext: () => void
  onPrev: () => void
}

export default function ServiceDetailsStep({ onNext, onPrev }: ServiceDetailsStepProps) {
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
  
  // Individual service detail inputs
  const [serviceDuration, setServiceDuration] = useState('')
  const [serviceBasePrice, setServiceBasePrice] = useState('')
  const [serviceMaterialsCost, setServiceMaterialsCost] = useState('')
  const [serviceMarkup, setServiceMarkup] = useState('')
  const [serviceKeywords, setServiceKeywords] = useState('')
  const [serviceImage, setServiceImage] = useState('')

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
      const res = await api.get(`/price-book/${categoryId}`)
      setSubcategories(res.data?.data || [])
    } catch (e) {
      console.error('Failed to load subcategories', e)
    } finally {
      setIsLoadingSubcategories(false)
    }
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

  useEffect(() => {
    loadCategories()
  }, [])

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Service Details</h2>
        <p className="text-gray-600">Configure the service details for this job</p>
      </div>

      <div className="space-y-4">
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
                {subcategories.map((subcategory) => (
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
          {/* Service Details Input Fields */}
          {selectedSubcategory && (
            <>
              <div>
                <div className="text-xs mb-2">Duration (hours)</div>
                <Input 
                  placeholder="0" 
                  value={serviceDuration}
                  onChange={(e) => setServiceDuration(e.target.value)}
                  type="number"
                />
              </div>
              
              <div>
                <div className="text-xs mb-2">Base Price ($)</div>
                <Input 
                  placeholder="0" 
                  value={serviceBasePrice}
                  onChange={(e) => setServiceBasePrice(e.target.value)}
                  type="number"
                />
              </div>
              
              <div>
                <div className="text-xs mb-2">Materials Cost ($)</div>
                <Input 
                  placeholder="0" 
                  value={serviceMaterialsCost}
                  onChange={(e) => setServiceMaterialsCost(e.target.value)}
                  type="number"
                />
              </div>
              
              <div>
                <div className="text-xs mb-2">Markup (%)</div>
                <Input 
                  placeholder="0" 
                  value={serviceMarkup}
                  onChange={(e) => setServiceMarkup(e.target.value)}
                  type="number"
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
            />
          </div>
        </div>
      </div>

      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrev}>
          Previous
        </Button>
        <Button onClick={onNext}>
          Next: Assign Contractors
        </Button>
      </div>
    </div>
  )
}
