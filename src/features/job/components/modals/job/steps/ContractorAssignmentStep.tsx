import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import api from '@/lib/axios'
import React, { useState, useEffect } from 'react'

interface ContractorAssignmentStepProps {
  onNext: () => void
  onPrev: () => void
  jobDate?: string
  jobTime?: string
  durationHours?: number
}

const ContractorAssignmentStep: React.FC<ContractorAssignmentStepProps> = ({
  onNext,
  onPrev,
  jobDate,
  jobTime,
  durationHours
}) => {
  // Availability toggles removed; availability comes from Step 2 date/time

  // Tags state (Step 4 multi-select for filtering only)
  const [availableTags, setAvailableTags] = useState<string[]>([])
  const [selectedTags, setSelectedTags] = useState<string[]>([])

  // Routing preference state
  const [routingPreference, setRoutingPreference] = useState({
    nearest: false,
    radius20to30: false,
    radius50: false
  })

  // Contractors state
  const [contractors, setContractors] = useState<any[]>([])
  const [allContractorsData, setAllContractorsData] = useState<any[]>([]) // Store original contractor data with tags
  const [selectedContractors, setSelectedContractors] = useState<string[]>([])
  const [isLoadingContractors, setIsLoadingContractors] = useState(false)

  // Priority mode state
  const [isPriorityMode, setIsPriorityMode] = useState(false)
  const [priorityList, setPriorityList] = useState<any[]>([])

  // Services state
  const [selectedService, setSelectedService] = useState('')
  const services = [
    { id: 'cleaning', name: 'Cleaning' },
    { id: 'plumbing', name: 'Plumbing' },
    { id: 'electrical', name: 'Electrical' },
    { id: 'hvac', name: 'HVAC' },
    { id: 'landscaping', name: 'Landscaping' },
    { id: 'painting', name: 'Painting' },
    { id: 'carpentry', name: 'Carpentry' },
    { id: 'roofing', name: 'Roofing' }
  ]

  // Availability filter state
  const [availabilityFilter, setAvailabilityFilter] = useState<'available' | 'all'>('available')


  // No availability toggles UI

  const handleRoutingChange = (key: keyof typeof routingPreference) => {
    setRoutingPreference(prev => ({
      ...prev,
      [key]: !prev[key]
    }))
  }

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    )
  }

  // Load tags immediately when component mounts
  useEffect(() => {
    const loadTags = async () => {
      try {
        // Fetch approved contractors to get their tags
        const contractorsRes = await api.get('/contractors', {
          params: { status: 'approved', _ts: Date.now() },
          headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' }
        })
        const approvedContractors = (contractorsRes.data?.data || []).filter(contractor => contractor.status === 'approved')
        
        // Store contractor data and extract tags
        setAllContractorsData(approvedContractors)
        const contractorTags = extractContractorTags(approvedContractors)
        setAvailableTags(contractorTags)
        
        console.log('🏷️ Loaded tags on mount:', contractorTags)
        console.log('🏷️ Approved contractors with tags:', approvedContractors.filter(c => c.tags && c.tags.length > 0))
      } catch (error) {
        console.error('Error loading contractor tags:', error)
      }
    }

    loadTags()
  }, [])

  // Extract unique tags from contractors
  const extractContractorTags = (contractors: any[]) => {
    const allTags = new Set<string>()
    contractors.forEach(contractor => {
      if (contractor.tags && Array.isArray(contractor.tags)) {
        contractor.tags.forEach((tag: any) => {
          if (tag.name && typeof tag.name === 'string') {
            allTags.add(tag.name)
          }
        })
      }
    })
    return Array.from(allTags).sort()
  }

  const findContractors = async () => {
    setIsLoadingContractors(true)
    try {
      // 1) Get contractor availability (admin endpoint) - only those who have set availability
      //    Add cache-busting and handle different ID shapes returned by the API
      const availabilityRes = await api.get('/availability/admin/all', {
        params: { status: 'set', _ts: Date.now() },
        headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' }
      })
      let availabilityRecords = availabilityRes.data?.data || []
      if (!Array.isArray(availabilityRecords)) availabilityRecords = []
      if (availabilityRecords.length === 0) {
        // Fallback without status filter in case backend ignores/uses different casing
        try {
          const fallback = await api.get('/availability/admin/all', {
            params: { _ts: Date.now() },
            headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' }
          })
          availabilityRecords = fallback.data?.data || []
        } catch (fallbackErr) {
          console.warn('Fallback availability fetch failed:', fallbackErr)
        }
      }
      console.log('📅 Availability records:', availabilityRecords)
      console.log('📅 Availability records count:', availabilityRecords.length)
      
      // 2) Fetch contractors and keep only those with approved status
      const contractorsRes = await api.get('/contractors', {
        params: { status: 'approved', _ts: Date.now() },
        headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' }
      })
      const allContractors = (contractorsRes.data?.data || []).filter(contractor => contractor.status === 'approved')
      console.log('👷 All approved contractors:', allContractors)
      console.log('👷 All approved contractors count:', allContractors.length)
      
      // Debug: Check for the specific contractor by email
      const targetContractor = allContractors.find(c => c.email === 'fycytiho@mailinator.com')
      console.log('🎯 Target contractor (fycytiho@mailinator.com):', targetContractor)
      
      // Debug: Check availability records for this contractor
      if (targetContractor) {
        const targetAvailability = availabilityRecords.find((rec: any) => {
          const recContractorId = rec?.contractor?.id ?? rec?.contractorId ?? rec?.userId ?? rec?.contractor_id ?? rec?.user?.id
          const contractorId = targetContractor?.id ?? targetContractor?.userId ?? targetContractor?.contractorId
          return recContractorId != null && contractorId != null && String(recContractorId) === String(contractorId)
        })
        console.log('🎯 Target contractor availability record:', targetAvailability)
      }
      
      // Calculate match score for each contractor instead of filtering
      const contractorsWithScores = allContractors.map(contractor => {
        // Find availability record for this contractor
        const contractorAvailability = availabilityRecords.find((rec: any) => {
          // Try ID matching first
          const recContractorId =
            rec?.contractor?.id ??
            rec?.contractorId ??
            rec?.userId ??
            rec?.contractor_id ??
            rec?.user?.id
          const contractorId = contractor?.id ?? contractor?.userId ?? contractor?.contractorId
          
          const idMatch = recContractorId != null &&
            contractorId != null &&
            String(recContractorId) === String(contractorId)
          
          // If ID match fails, try email matching as fallback
          if (!idMatch) {
            const recEmail = rec?.contractor?.email ?? rec?.email ?? rec?.user?.email
            const contractorEmail = contractor?.email
            return recEmail && contractorEmail && recEmail === contractorEmail
          }
          
          return idMatch
        })
        let availabilityScore = 0
        let totalAvailabilityChecks = 0
        
        // Calculate availability match score
        if (contractorAvailability) {
          const availabilityData = contractorAvailability.availability

          // If jobDate is provided, require that day's availability window to exist
          if (jobDate) {
            try {
              const d = new Date(jobDate)
              const dayIndex = d.getDay()
              const map: any = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday']
              const key = map[dayIndex]
              const day = availabilityData?.[key]
              // If day is not selected, then contractor is not available that day
              if (!day || !day.selected) {
                // Force zero availability by not incrementing and marking no checks matched
                totalAvailabilityChecks = Math.max(totalAvailabilityChecks, 1)
              } else if (jobTime) {
                // Validate time (and duration if provided) falls within from/to window
                const toMinutes = (t: string) => { const [h,m] = t.split(':').map((n: string) => parseInt(n,10)); return h*60+m }
                const selStart = toMinutes(jobTime)
                const selEnd = selStart + Math.round((durationHours || 0) * 60)
                const from = toMinutes(day.from)
                const to = toMinutes(day.to)
                totalAvailabilityChecks = Math.max(totalAvailabilityChecks, 1)
                // If duration provided, ensure the whole block fits; otherwise check point-in-time
                const fits = durationHours ? (selStart >= from && selEnd <= to) : (selStart >= from && selStart <= to)
                if (fits) availabilityScore++
              } else {
                // Date matches with no specific time
                totalAvailabilityChecks = Math.max(totalAvailabilityChecks, 1)
                availabilityScore++
              }
            } catch (error) {
              // If parsing/comparison fails, treat as not available for the selected date/time
              totalAvailabilityChecks = Math.max(totalAvailabilityChecks, 1)
            }
          }
          
          // Legacy availability toggles removed; only date/time applies now
        }
        
        // Calculate service match score
        let serviceScore = 0
        if (selectedService) {
          const selectedServiceName = services.find(s => s.id === selectedService)?.name
          if (selectedServiceName) {
            const hasMatchingService = contractor.specializations?.some(spec => 
              spec.toLowerCase().includes(selectedServiceName.toLowerCase())
            )
            if (hasMatchingService) serviceScore = 1
          }
        } else {
          serviceScore = 1 // If no service selected, give full score
        }
        
        // Calculate tags match score
        let tagsScore = 0
        if (selectedTags.length > 0) {
          const contractorTagNames = contractor.tags?.map((tag: any) => tag.name?.toLowerCase()) || []
          const matchingTags = selectedTags.filter(tag => 
            contractorTagNames.includes(tag.toLowerCase())
          )
          tagsScore = matchingTags.length / selectedTags.length
        } else {
          tagsScore = 1 // If no tags selected, give full score
        }
        
        // Calculate routing score (simplified - all contractors get same score for now)
        const routingScore = 1
        
        // Calculate total match percentage (properly normalized)
        const availabilityMatch = totalAvailabilityChecks > 0 ? (availabilityScore / totalAvailabilityChecks) : 1
        const totalScore = availabilityMatch + serviceScore + tagsScore + routingScore
        const totalPossible = 4 // availability + service + tags + routing
        const matchPercentage = Math.min((totalScore / totalPossible) * 100, 100)
        
        return {
          ...contractor,
          availabilityScore,
          serviceScore,
          tagsScore,
          routingScore,
          matchPercentage,
          hasAvailability: !!contractorAvailability
        }
      })
      
      // Filter contractors based on availability filter selection
      let filteredContractors = contractorsWithScores
      
      if (availabilityFilter === 'available') {
        // Only show contractors who have set availability (regardless of approved status)
        filteredContractors = contractorsWithScores.filter(contractor => contractor.hasAvailability)
      } else {
        // Show all approved contractors (regardless of availability status)
        filteredContractors = contractorsWithScores
      }
      
      // Sort by availability match (if date/time provided) then by match percentage
      filteredContractors = filteredContractors.sort((a, b) => {
        // First sort by availability match (if date/time provided)
        if (jobDate) {
          const aAvail = a.availabilityScore > 0 ? 1 : 0
          const bAvail = b.availabilityScore > 0 ? 1 : 0
          if (aAvail !== bAvail) return bAvail - aAvail
        }
        // Then by match percentage
        return (b.matchPercentage || 0) - (a.matchPercentage || 0)
      })

      console.log('🔍 Filtered contractors:', filteredContractors)
      console.log('📊 Contractors with availability:', contractorsWithScores.filter(c => c.hasAvailability))
      console.log('📅 Job date:', jobDate, 'Job time:', jobTime, 'Duration:', durationHours)
      console.log('🎯 Selected service:', selectedService, 'Selected tags:', selectedTags)
      console.log('🎯 Availability filter:', availabilityFilter)
      
      // Debug: Show which contractors have availability
      const contractorsWithAvail = contractorsWithScores.filter(c => c.hasAvailability)
      console.log('✅ Contractors with availability:', contractorsWithAvail.map(c => ({ 
        name: c.firstName + ' ' + c.lastName, 
        email: c.email, 
        id: c.id 
      })))
      
      // Debug: Show which contractors don't have availability
      const contractorsWithoutAvail = contractorsWithScores.filter(c => !c.hasAvailability)
      console.log('❌ Contractors without availability:', contractorsWithoutAvail.map(c => ({ 
        name: c.firstName + ' ' + c.lastName, 
        email: c.email, 
        id: c.id 
      })))

      // Store original approved contractor data with tags
      setAllContractorsData(allContractors)
      
      // Extract and set available tags from approved contractors only
      const contractorTags = extractContractorTags(allContractors)
      setAvailableTags(contractorTags)
      console.log('🏷️ Available tags from approved contractors:', contractorTags)
      console.log('🏷️ All approved contractors data:', allContractors)
      console.log('🏷️ Approved contractors with tags:', allContractors.filter(c => c.tags && c.tags.length > 0))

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
        serviceAreas: contractor.serviceAreas,
        serviceRadius: contractor.serviceRadius,
        matchPercentage: contractor.matchPercentage,
        availabilityScore: contractor.availabilityScore,
        serviceScore: contractor.serviceScore,
        tagsScore: contractor.tagsScore,
        specializations: contractor.specializations
      }))

      // Partition: top 3 as highest priority, next 2 as medium
      const top3 = transformedContractors.slice(0, 3)
      const next2 = transformedContractors.slice(3, 5)
      const rest = transformedContractors.slice(5)

      // Preserve order: top3 (highest), next2 (medium), then others
      setContractors([...top3, ...next2, ...rest])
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
    // Enter priority mode with the selected contractors (in current sorted order)
    const selected = sortContractorsByPriority(contractors).filter(c => selectedContractors.includes(c.id))
    if (selected.length === 0) {
      // If none selected, default to all currently listed contractors
      setPriorityList(sortContractorsByPriority(contractors))
    } else {
      setPriorityList(selected)
    }
    setIsPriorityMode(true)
  }

  const exitPriorityMode = () => {
    setIsPriorityMode(false)
  }

  const movePriorityItem = (index: number, direction: 'up' | 'down') => {
    setPriorityList(prev => {
      const next = [...prev]
      const targetIndex = direction === 'up' ? index - 1 : index + 1
      if (targetIndex < 0 || targetIndex >= next.length) return prev
      const tmp = next[targetIndex]
      next[targetIndex] = next[index]
      next[index] = tmp
      return next
    })
  }

  const confirmSetPriority = () => {
    // Persist priority order as needed (emit event or store temporarily)
    console.log('Priority order set:', priorityList.map(c => c.id))
    setIsPriorityMode(false)
  }

  const handleServiceSelect = (serviceId: string) => {
    setSelectedService(serviceId)
  }

 

  // Sort contractors by priority (most matches first)
  const sortContractorsByPriority = (contractors: any[]) => {
    return contractors.sort((a, b) => (b.matchPercentage || 0) - (a.matchPercentage || 0))
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-6">Contractor Assignment</h3>
        
        {/* Priority Mode View */}
        {isPriorityMode && (
          <div className="border border-gray-200 rounded-xl bg-gray-50 p-6 space-y-4">
            <h4 className="text-base font-semibold">Contractors Priority List</h4>
            <div className="space-y-3">
              {priorityList.map((c, index) => (
                <div key={c.id} className="flex items-center gap-3 bg-white border border-gray-200 rounded-lg px-3 py-3">
                  <div className="w-8 h-8 rounded-md bg-gray-100 flex items-center justify-center text-sm font-semibold text-gray-700">
                    {index + 1}
                  </div>
                  <div className="flex-1 flex items-center text-sm text-gray-700 gap-3">
                    <div className="min-w-[140px] font-medium">{c.name}</div>
                    <span className="text-gray-300">|</span>
                    <div className="min-w-[210px]">{c.availability || 'Available'}</div>
                    <span className="text-gray-300">|</span>
                    <Badge className="bg-blue-100 text-blue-800">{c.skill || (c.specializations?.[0] ?? 'General')}</Badge>
                    <span className="text-gray-300">|</span>
                    <div className="min-w-[180px]">{c.routing || 'Nearest Contractor'}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button type="button" variant="outline" className="h-8 px-2" onClick={() => movePriorityItem(index, 'up')}>↑</Button>
                    <Button type="button" variant="outline" className="h-8 px-2" onClick={() => movePriorityItem(index, 'down')}>↓</Button>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-3 pt-2">
              <Button type="button" variant="outline" onClick={exitPriorityMode}>Back to Setup</Button>
              <Button type="button" onClick={confirmSetPriority} className="bg-blue-600 hover:bg-blue-700">Set Priority</Button>
            </div>
          </div>
        )}

       
        
        <div className="space-y-6">
          {/* Contractors Priority Setup */}
          <div className="border border-gray-200 rounded-xl bg-gray-50 p-6">
            <h4 className="text-base font-semibold mb-6">Contractors Priority Setup</h4>
            
            {/* Availability Filter */}
            <div className="space-y-4 mb-8">
              <h5 className="text-sm font-medium text-gray-700">Show Contractors</h5>
              <div className="flex items-center gap-6">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="radio"
                    name="availabilityFilter"
                    value="available"
                    checked={availabilityFilter === 'available'}
                    onChange={(e) => setAvailabilityFilter(e.target.value as 'available' | 'all')}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="text-sm text-gray-700"> Only Available Contractors</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="radio"
                    name="availabilityFilter"
                    value="all"
                    checked={availabilityFilter === 'all'}
                    onChange={(e) => setAvailabilityFilter(e.target.value as 'available' | 'all')}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="text-sm text-gray-700">All Contractors</span>
                </label>
              </div>
            </div>

            {/* Service Selection */}
            <div className="space-y-4 mb-8">
              <h5 className="text-sm font-medium text-gray-700">Service Selection</h5>
              <Select value={selectedService} onValueChange={handleServiceSelect}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a service" />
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

            {/* Tags (Skills/Zones) */}
            <div className="space-y-4 mb-8">
              <h5 className="text-sm font-medium text-gray-700">Tags (Skills/Zones)</h5>
              
              {/* Selected Tags */}
              {selectedTags.length > 0 && (
                <div className="mb-4">
                  <div className="text-xs text-gray-600 mb-2">Selected Tags:</div>
                  <div className="flex flex-wrap gap-2">
                    {selectedTags.map((tag, index) => {
                      // Find the tag color from allContractorsData
                      const tagWithColor = allContractorsData.find(contractor => 
                        contractor.tags?.some((t: any) => t.name === tag)
                      )?.tags?.find((t: any) => t.name === tag)
                      
                      return (
                        <Badge
                          key={index}
                          variant="secondary"
                          className="hover:opacity-80 cursor-pointer px-3 py-1 rounded-full text-sm"
                          style={{
                            backgroundColor: tagWithColor?.color || '#10B981',
                            color: 'black'
                          }}
                          onClick={() => toggleTag(tag)}
                        >
                          {tag} ×
                        </Badge>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Available Tags */}
              <div className="text-xs text-gray-600 mb-2">Click to select tags:</div>
              <div className="flex flex-wrap gap-2">
                {availableTags.length === 0 ? (
                  <div className="text-sm text-gray-500 italic">
                    No tags available from approved contractors
                  </div>
                ) : (
                  availableTags.map((tag, index) => {
                  // Find the tag color from allContractorsData
                  const tagWithColor = allContractorsData.find(contractor => 
                    contractor.tags?.some((t: any) => t.name === tag)
                  )?.tags?.find((t: any) => t.name === tag)
                  
                  return (
                    <Badge
                      key={index}
                      variant="outline"
                      className={`cursor-pointer px-3 py-1 rounded-full text-sm transition-colors ${
                        selectedTags.includes(tag)
                          ? 'border-2 border-blue-500'
                          : 'hover:opacity-80'
                      }`}
                      style={{
                        backgroundColor: selectedTags.includes(tag) 
                          ? '#E3F2FD' 
                          : tagWithColor?.color || '#F3F4F6',
                        color: 'black',
                        borderColor: selectedTags.includes(tag) ? '#3B82F6' : tagWithColor?.color || '#D1D5DB'
                      }}
                      onClick={() => toggleTag(tag)}
                    >
                      {tag}
                    </Badge>
                  )
                  })
                )}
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
              
              </div>
      </div>

            {/* Find Contractors Button */}
            <Button 
              onClick={findContractors}
              disabled={isLoadingContractors}
              className="bg-blue-600 mt-3 hover:bg-blue-700 h-10 text-sm font-medium px-4"
            >
              {isLoadingContractors ? 'Searching...' : 'Find Contractors'}
            </Button>
          </div>
        </div>

        {/* Available Contractors Section */}
        {contractors.length > 0 ? (
          <div className="space-y-4 mt-3">
            <div className="flex items-center justify-between">
              <h4 className="text-base font-semibold">
                {availabilityFilter === 'available' ? 'Contractors with Set Availability' : 'All Approved Contractors'} (Sorted by Match %)
              </h4>
              <div className="text-xs text-gray-500">
                {contractors.length > 0 && (
                  <>
                    Showing {contractors.length} contractor{contractors.length !== 1 ? 's' : ''}
                    {availabilityFilter === 'available' && (
                      <span className="ml-1 text-green-600">(Available only)</span>
                    )}
                  </>
                )}
              </div>
            </div>
            <div className="space-y-3">
              {contractors.map((contractor, index) => {
                const matchPercentage = contractor.matchPercentage || 0
                const getMatchColor = (percentage: number) => {
                  if (percentage >= 80) return 'border-green-400 bg-green-50'
                  if (percentage >= 60) return 'border-yellow-400 bg-yellow-50'
                  if (percentage >= 40) return 'border-orange-400 bg-orange-50'
                  return 'border-gray-300 bg-gray-50'
                }
                
                return (
                <div 
                  key={contractor.id}
                  className={`border rounded-lg p-4 flex items-center gap-4 ${getMatchColor(matchPercentage)}`}
                >
                  <Checkbox
                    checked={selectedContractors.includes(contractor.id)}
                    onCheckedChange={() => handleContractorSelect(contractor.id)}
                    className="w-4 h-4"
                  />
                  <div className="flex-1">
                    <div className="font-medium text-sm flex items-center gap-2">
                      <span className="text-lg font-bold text-blue-600">#{index + 1}</span>
                      {contractor.name}
                      <Badge 
                        variant="secondary" 
                        className={`text-xs ${
                          matchPercentage >= 80 ? 'bg-green-100 text-green-800' :
                          matchPercentage >= 60 ? 'bg-yellow-100 text-yellow-800' :
                          matchPercentage >= 40 ? 'bg-orange-100 text-orange-800' :
                          'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {Math.round(matchPercentage)}% match
                      </Badge>
                    </div>
                    <div className="text-xs text-gray-600 mt-1">
                      {contractor.availability} | {contractor.skill} | {contractor.routing}
                      {contractor.hourlyRate && ` | $${contractor.hourlyRate}/hr`}
                      {contractor.skillLevel && ` | ${contractor.skillLevel}`}
                      {contractor.serviceRadius && (
                        <span className="ml-2 text-blue-600">
                          📍 {contractor.serviceRadius} km radius
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      Specializations: {contractor.specializations?.join(', ') || 'None'}
                    </div>
                  </div>
                  <Badge 
                    variant="secondary"
                    className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs"
                  >
                    {contractor.skill}
                  </Badge>
                </div>
                )
              })}
            </div>
            <Button 
              onClick={addContractorsToPriority}
              className="w-full bg-blue-600 hover:bg-blue-700 h-10 text-sm font-medium"
            >
              Set Priority
            </Button>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <p>No contractors found matching your criteria.</p>
            <p className="text-sm mt-2">Try adjusting your search filters or check if contractors have set their availability.</p>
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