import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useEffect, useState } from 'react'
import api from '@/lib/axios'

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
    loadSubcategories(categoryId)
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
              onValueChange={setSelectedSubcategory}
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
          <div className="col-span-2">
            <div className="text-xs mb-2">Job Title</div>
            <Input placeholder="Enter Job Title" />
          </div>
          <div className="col-span-2">
            <div className="text-xs mb-2">Additional Notes</div>
            <Textarea placeholder="Describe the work to be done..." />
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
