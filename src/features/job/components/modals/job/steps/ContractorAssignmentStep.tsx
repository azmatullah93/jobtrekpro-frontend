import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import api from '@/lib/axios'

interface ContractorAssignmentStepProps {
  onNext: () => void
  onPrev: () => void
}

const ContractorAssignmentStep: React.FC<ContractorAssignmentStepProps> = ({
  onNext,
  onPrev
}) => {
  // Availability state
  const [availability, setAvailability] = useState({
    mondayToSunday: true,
    mondayToFriday: false,
    today: false,
    tomorrow: false,
    leastBusy: false
  })

  // Tags state
  const [tags, setTags] = useState<string[]>(['Plumbing', 'Electrical', 'HVAC'])
  const [newTag, setNewTag] = useState('')

  // Routing preference state
  const [routingPreference, setRoutingPreference] = useState({
    nearest: false,
    radius20to30: false,
    radius50: false
  })

  // Contractors state
  const [contractors, setContractors] = useState<any[]>([])
  const [selectedContractors, setSelectedContractors] = useState<string[]>([])
  const [isLoadingContractors, setIsLoadingContractors] = useState(false)

  const handleAvailabilityChange = (key: keyof typeof availability) => {
    setAvailability(prev => ({
      ...prev,
      [key]: !prev[key]
    }))
  }

  const handleRoutingChange = (key: keyof typeof routingPreference) => {
    setRoutingPreference(prev => ({
      ...prev,
      [key]: !prev[key]
    }))
  }

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags(prev => [...prev, newTag.trim()])
      setNewTag('')
    }
  }

  const removeTag = (tagToRemove: string) => {
    setTags(prev => prev.filter(tag => tag !== tagToRemove))
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addTag()
    }
  }

  const findContractors = async () => {
    setIsLoadingContractors(true)
    try {
      // Prepare query parameters for the existing API
      const queryParams = new URLSearchParams()
      
      // Add status filter (only get approved/active contractors)
      queryParams.append('status', 'approved')
      
      // Add skill level filter if any tags are selected
      if (tags.length > 0) {
        // For now, we'll get all skill levels and filter on frontend
        // You can enhance the backend to accept specializations filter
      }

      // Call the contractors API with approved status
      const response = await api.get('/contractors?status=approved')
      
      // Transform the response data to match our UI needs
      const contractorsData = response.data?.data || []
      
      // Filter contractors based on our frontend filters
      let filteredContractors = contractorsData.filter(contractor => {
        // Filter by specializations (tags)
        if (tags.length > 0) {
          const hasMatchingSpecialization = contractor.specializations?.some(spec => 
            tags.some(tag => spec.toLowerCase().includes(tag.toLowerCase()))
          )
          if (!hasMatchingSpecialization) return false
        }
        
        // Filter by availability (you might need to add availability data to contractor model)
        // For now, we'll show all contractors and let you enhance the backend
        
        return true
      })

      // Transform to our UI format
      const transformedContractors = filteredContractors.map((contractor, index) => ({
        id: contractor.id,
        name: `${contractor.firstName} ${contractor.lastName}`,
        availability: 'Available (Monday - Sunday)', // Default for now
        skill: contractor.specializations?.[0] || 'General',
        routing: 'Nearest Contractor', // Default for now
        hourlyRate: contractor.hourlyRate,
        skillLevel: contractor.skillLevel,
        yearsExperience: contractor.yearsExperience,
        serviceAreas: contractor.serviceAreas
      }))

      setContractors(transformedContractors)
    } catch (error) {
      console.error('Error fetching contractors:', error)
      setContractors([])
    } finally {
      setIsLoadingContractors(false)
    }
  }

  const handleContractorSelect = (contractorId: string) => {
    setSelectedContractors(prev => 
      prev.includes(contractorId) 
        ? prev.filter(id => id !== contractorId)
        : [...prev, contractorId]
    )
  }

  const addContractorsToPriority = () => {
    // Handle adding selected contractors to priority list
    console.log('Adding contractors to priority:', selectedContractors)
    // You can implement the actual logic here
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-6">Contractor Assignment</h3>
        
        <div className="space-y-6">
          {/* Contractors Priority Setup */}
          <div className="border border-gray-200 rounded-xl bg-gray-50 p-6">
            <h4 className="text-base font-semibold mb-6">Contractors Priority Setup</h4>
            
            {/* Availability Check */}
            <div className="space-y-4 mb-8">
              <h5 className="text-sm font-medium text-gray-700">Availability Check</h5>
              <div className="flex flex-wrap items-center gap-8">
                <label className="inline-flex items-center gap-2">
                  <Checkbox
                    id="monday-sunday"
                    checked={availability.mondayToSunday}
                    onCheckedChange={() => handleAvailabilityChange('mondayToSunday')}
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-gray-700">Available (Monday - Sunday)</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <Checkbox
                    id="monday-friday"
                    checked={availability.mondayToFriday}
                    onCheckedChange={() => handleAvailabilityChange('mondayToFriday')}
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-gray-700">Available (Monday - Friday)</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <Checkbox
                    id="today"
                    checked={availability.today}
                    onCheckedChange={() => handleAvailabilityChange('today')}
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-gray-700">Available (Today)</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <Checkbox
                    id="tomorrow"
                    checked={availability.tomorrow}
                    onCheckedChange={() => handleAvailabilityChange('tomorrow')}
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-gray-700">Available (Tomorrow)</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <Checkbox
                    id="least-busy"
                    checked={availability.leastBusy}
                    onCheckedChange={() => handleAvailabilityChange('leastBusy')}
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-gray-700">Least Busy</span>
                </label>
              </div>
            </div>

            {/* Tags (Skills/Zones) */}
            <div className="space-y-4 mb-8">
              <h5 className="text-sm font-medium text-gray-700">Tags (Skills/Zones)</h5>
              <div className="flex flex-wrap gap-2 mb-4">
                {tags.map((tag, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="bg-blue-100 text-blue-800 hover:bg-blue-200 cursor-pointer px-3 py-1 rounded-full text-sm"
                    onClick={() => removeTag(tag)}
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
              <div className="text-sm font-medium text-gray-700">Add Tags</div>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter Tag"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="flex-1 h-10"
                />
                <Button
                  type="button"
                  onClick={addTag}
                  variant="outline"
                  className="h-10 px-4 border-blue-300 text-blue-700"
                >
                  + Add Tag
                </Button>
              </div>
            </div>

            {/* Routing Preference */}
            <div className="space-y-4">
              <h5 className="text-sm font-medium text-gray-700">Routing Preference</h5>
              <div className="flex flex-wrap items-center gap-8">
                <label className="inline-flex items-center gap-2">
                  <Checkbox
                    id="nearest"
                    checked={routingPreference.nearest}
                    onCheckedChange={() => handleRoutingChange('nearest')}
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-gray-700">Nearest Contractor</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <Checkbox
                    id="radius20-30"
                    checked={routingPreference.radius20to30}
                    onCheckedChange={() => handleRoutingChange('radius20to30')}
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-gray-700">In 20-30 KM Radius</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <Checkbox
                    id="radius50"
                    checked={routingPreference.radius50}
                    onCheckedChange={() => handleRoutingChange('radius50')}
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-gray-700">In 50 KM Radius</span>
                </label>
              </div>
      </div>

            {/* Find Contractors Button */}
            <Button 
              onClick={findContractors}
              disabled={isLoadingContractors}
              className="bg-blue-600 hover:bg-blue-700 h-10 text-sm font-medium px-4"
            >
              {isLoadingContractors ? 'Searching...' : 'Find Contractors'}
            </Button>
          </div>
        </div>

        {/* Available Contractors Section */}
        {contractors.length > 0 && (
          <div className="space-y-4">
            <h4 className="text-base font-semibold">Available Contractors</h4>
            <div className="space-y-3">
              {contractors.map((contractor, index) => (
                <div 
                  key={contractor.id}
                  className="border border-gray-200 rounded-lg bg-gray-50 p-4 flex items-center gap-4"
                >
                  <Checkbox
                    checked={selectedContractors.includes(contractor.id)}
                    onCheckedChange={() => handleContractorSelect(contractor.id)}
                    className="w-4 h-4"
                  />
                  <div className="flex-1">
                    <div className="font-medium text-sm">
                      {index + 1}. {contractor.name}
                    </div>
                    <div className="text-xs text-gray-600 mt-1">
                      {contractor.availability} | {contractor.skill} | {contractor.routing}
                      {contractor.hourlyRate && ` | $${contractor.hourlyRate}/hr`}
                      {contractor.skillLevel && ` | ${contractor.skillLevel}`}
                    </div>
                  </div>
                  <Badge 
                    variant="secondary"
                    className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs"
                  >
                    {contractor.skill}
                  </Badge>
                </div>
              ))}
            </div>
            <Button 
              onClick={addContractorsToPriority}
              className="w-full bg-blue-600 hover:bg-blue-700 h-10 text-sm font-medium"
            >
              Add Contractors to Priority List
            </Button>
          </div>
        )}
      </div>

      <div className="flex justify-between mt-8">
        <Button variant="outline" onClick={onPrev} className="px-6">
          Previous
        </Button>
        <Button onClick={onNext} className="px-6">
          Next
        </Button>
      </div>
    </div>
  )
}

export default ContractorAssignmentStep