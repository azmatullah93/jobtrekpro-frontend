import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useToast } from '@/hooks/use-toast'
import { AlertTriangle, BarChart3, Bell, Briefcase, Calendar, Camera, CheckCircle, Clock, CreditCard, FileText, MapPin, User, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import JobImageUpload from './job-image-upload'

interface AssignmentRequest {
  id: string
  jobId: string
  contractorName: string
  contractorEmail: string
  status: 'accepted' | 'rejected' | 'pending'
  requestedAt: string
  respondedAt: string | null
  responseTime: string | null
}

interface AdminJobDetailsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onRefresh?: () => void
  data?: {
    id?: string
    client?: {
      name: string
    }
    address?: string
    jobTitle?: string
    date?: string
    time?: string
    assignedTech?: string
    status?: string
    tags?: string[]
    notes?: string
    invoiceAmount?: string
    invoiceBreakdown?: {
      basePrice?: number
      materialsCost?: number
      markup?: number
      markupAmount?: number
    }
    serviceDetails?: {
      contractorWorkStatus?: string
      contractorStatusUpdatedAt?: string
      jobSummary?: {
        timeline?: Array<{ time: string; event: string }>
        totalTime?: string
      }
    }
    service_details?: {
      contractorWorkStatus?: string
      contractorStatusUpdatedAt?: string
      jobSummary?: {
        timeline?: Array<{ time: string; event: string }>
        totalTime?: string
      }
    }
    technicianActivity?: {
      filesAttached?: Array<{
        id: string
        url: string
        thumbnail: string
        type: 'image' | 'document'
        uploadedAt: string
        phase?: string
      }>
      jobSummary?: {
        timeline?: Array<{ time: string; event: string }>
        totalTime?: string
      }
    }
    on_the_way_images?: string[]
    completed_images?: string[]
    generalFiles?: Array<{
      id: string
      url: string
      name: string
      mimetype: string
      size: number
      uploadedAt: string
    }>
    assignmentRequests?: AssignmentRequest[]
    contractorJobOffers?: Array<{
      id: string
      jobId: string
      contractorName: string
      contractorEmail: string
      contractorPhone: string
      status: 'accepted' | 'rejected' | 'pending'
      offerSentAt: string
      respondedAt: string | null
      responseTime: string | null
      hourlyRate: string
      rejectionReason?: string
    }>
    contractorsSentEmails?: Array<{
      name: string
      email: string
      phone?: string
      emailSentAt?: string
    }>
    matchingContractors?: Array<{
      id: string
      name: string
      email: string
      phone?: string
      skills: string[]
      experience: string
      rating: number
      location: string
      matchedAt: string
      matchScore: number
    }>
    jobOffers?: Array<{
      id: string
      status: 'pending' | 'sent' | 'accepted' | 'declined' | 'expired' | 'cancelled'
      rank: number
      sent_at?: string
      expires_at?: string
      responded_at?: string
      contractor: {
        id: string
        firstName?: string
        lastName?: string
        email: string
      }
    }>
    assignedTechnician?: {
      id: string
      email: string
      profile?: {
        firstName?: string
        lastName?: string
      }
    }
  }
  onStatusUpdate?: (status: string) => void
  onFileUpload?: (files: File[]) => void
  onTimelineUpdate?: (event: { time: string; event: string }) => void
}

export default function AdminJobDetailsModal({ 
  open, 
  onOpenChange, 
  onRefresh,
  data, 
  onStatusUpdate,
  onFileUpload,
  onTimelineUpdate 
}: AdminJobDetailsModalProps) {
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState<'job-info' | 'technicians-activity' | 'assignment-requests'>('job-info')
  const [activeImageTab, setActiveImageTab] = useState<'before' | 'after'>('before')
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [selectedImagePhase, setSelectedImagePhase] = useState<'on_my_way' | 'job_started' | null>(null)
  const [uploadedImages, setUploadedImages] = useState<Array<{id: string, url: string, thumbnail: string, uploadedAt: string, phase?: 'on_my_way' | 'job_started' | 'job_finished'}>>([])
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Derive current status from data prop (no shared state)
  const getCurrentStatus = (): 'Scheduled' | 'On My Way' | 'Job Started' | 'Job Finished' => {
    const rawStatus = data?.serviceDetails?.contractorWorkStatus || 
                     data?.service_details?.contractorWorkStatus
    
    // Convert snake_case to title case
    const convertedStatus = rawStatus === 'on_my_way' ? 'On My Way' :
                           rawStatus === 'job_started' ? 'Job Started' :
                           rawStatus === 'job_finished' ? 'Job Finished' :
                           rawStatus === 'scheduled' ? 'Scheduled' :
                           rawStatus === 'On My Way' ? 'On My Way' :
                           rawStatus === 'Job Started' ? 'Job Started' :
                           rawStatus === 'Job Finished' ? 'Job Finished' :
                           rawStatus === 'Scheduled' ? 'Scheduled' :
                           'Scheduled'
    
    return convertedStatus as 'Scheduled' | 'On My Way' | 'Job Started' | 'Job Finished'
  }

  const currentStatus = getCurrentStatus()

  // Calculate work time between job_started and job_finished
  const calculateWorkTime = (timeline: Array<{time: string, event: string}>) => {
    if (!timeline || timeline.length === 0) {
      return null
    }

    // Find job_started and job_finished events
    const jobStartedEvent = timeline.find(event => 
      event.event.includes('Status updated to job_started')
    )
    const jobFinishedEvent = timeline.find(event => 
      event.event.includes('Status updated to job_finished')
    )

    if (!jobStartedEvent) {
      return null
    }

    // If job is finished, calculate time between start and finish
    if (jobFinishedEvent && currentStatus === 'Job Finished') {
      // Parse the time string - it might be in format "09/30/2025, 01:49 PM" or "01:49 PM"
      let startTimeStr = jobStartedEvent.time
      let finishTimeStr = jobFinishedEvent.time
      
      // If time doesn't have date, assume it's the same date as other events with dates
      if (!startTimeStr.includes(',')) {
        const eventWithDate = timeline.find(e => e.time.includes(','))
        if (eventWithDate) {
          const datePart = eventWithDate.time.split(',')[0]
          startTimeStr = `${datePart}, ${startTimeStr}`
        }
      }
      
      if (!finishTimeStr.includes(',')) {
        const eventWithDate = timeline.find(e => e.time.includes(','))
        if (eventWithDate) {
          const datePart = eventWithDate.time.split(',')[0]
          finishTimeStr = `${datePart}, ${finishTimeStr}`
        }
      }
      
      const startTime = new Date(startTimeStr)
      const finishTime = new Date(finishTimeStr)
      
      // Check if dates are valid
      if (isNaN(startTime.getTime()) || isNaN(finishTime.getTime())) {
        return null
      }
      
      const diffMs = finishTime.getTime() - startTime.getTime()
      
      if (diffMs < 0) {
        return null
      }
      
      const hours = Math.floor(diffMs / (1000 * 60 * 60))
      const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
      
      if (hours > 0) {
        return `${hours} hr ${minutes} min`
      } else {
        return `${minutes} min`
      }
    }
    
    // If job is still in progress, calculate time from start to now
    if (currentStatus === 'Job Started') {
      let startTimeStr = jobStartedEvent.time
      
      // If time doesn't have date, assume it's today
      if (!startTimeStr.includes(',')) {
        const today = new Date()
        const dateStr = today.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })
        startTimeStr = `${dateStr}, ${startTimeStr}`
      }
      
      const startTime = new Date(startTimeStr)
      const now = new Date()
      
      // Check if start date is valid
      if (isNaN(startTime.getTime())) {
        return null
      }
      
      const diffMs = now.getTime() - startTime.getTime()
      
      if (diffMs < 0) {
        return null
      }
      
      const hours = Math.floor(diffMs / (1000 * 60 * 60))
      const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
      
      if (hours > 0) {
        return `${hours} hr ${minutes} min (ongoing)`
      } else {
        return `${minutes} min (ongoing)`
      }
    }
    
    return null
  }

  // Refresh data when modal opens, but don't reset tab
  useEffect(() => {
    if (open) {
      // Refresh job data to get latest files
      if (onRefresh) {
        onRefresh()
      }
    }
  }, [open, onRefresh])

  // Get technician name
  const getTechnicianName = (technician?: any) => {
    if (!technician) return 'Unassigned'
    const { profile } = technician
    if (profile?.firstName && profile?.lastName) {
      return `${profile.firstName} ${profile.lastName}`
    }
    return technician.email || 'Unassigned'
  }

  // Get contractor assignment display
  const getContractorAssignment = () => {
    if (!data) return { type: 'unassigned' }

    // If someone accepted the offer, show only that contractor
    const acceptedOffer = data.jobOffers?.find((offer: any) => offer.status === 'accepted')
    if (acceptedOffer) {
      const contractor = acceptedOffer.contractor
      const name = contractor.firstName && contractor.lastName
        ? `${contractor.firstName} ${contractor.lastName}`
        : contractor.email
      return { type: 'accepted', name, contractor }
    }

    // Also check if there's an assigned technician (fallback)
    if (data.assignedTechnician) {
      const name = getTechnicianName(data.assignedTechnician)
      return { type: 'accepted', name, contractor: data.assignedTechnician }
    }

    // Show all contractors (including expired, declined, etc.) if any offers were sent
    const allOffers = data.jobOffers || []

    if (allOffers.length > 0) {
      return {
        type: 'offers_sent',
        offers: allOffers,
        count: allOffers.length
      }
    }

    // No offers sent yet
    return { type: 'unassigned' }
  }

  // Get status badge for offer
  const getOfferStatusBadge = (status: string) => {
    switch (status) {
      case 'sent':
        return <Badge variant="default" className="bg-blue-100 text-blue-800">Sent</Badge>
      case 'pending':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Pending</Badge>
      case 'accepted':
        return <Badge variant="default" className="bg-green-100 text-green-800">Accepted</Badge>
      case 'declined':
        return <Badge variant="destructive" className="bg-red-100 text-red-800">Declined</Badge>
      case 'expired':
        return <Badge variant="destructive" className="bg-gray-100 text-gray-800">Expired</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  // Format time for display
  const formatTime = (dateString?: string) => {
    if (!dateString) return '—'
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    })
  }

  // Contractor Assignment Component
  const ContractorAssignment = () => {
    const assignment = getContractorAssignment()

    if (assignment.type === 'accepted') {
      return (
        <Button variant="link" className="p-0 h-auto text-green-600">
          <CheckCircle className="h-4 w-4 mr-1" />
          {assignment.name}
        </Button>
      )
    }

    if (assignment.type === 'offers_sent') {
      return (
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="link" className="p-0 h-auto text-gray-500">
              <AlertTriangle className="h-4 w-4 mr-1" />
              Unassigned
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Contractor Offers</DialogTitle>
              <DialogDescription>
                Job offers sent to contractors for "{data?.jobTitle}"
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {assignment.offers
                .sort((a: any, b: any) => a.rank - b.rank) // Sort by rank
                .map((offer: any, index: number) => {
                  const contractor = offer.contractor
                  const contractorName = contractor.firstName && contractor.lastName
                    ? `${contractor.firstName} ${contractor.lastName}`
                    : contractor.email

                  return (
                    <div key={offer.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">#{offer.rank}</Badge>
                          <span className="font-medium">{contractorName}</span>
                        </div>
                        <div className="text-sm text-gray-500">
                          {contractor.email}
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        {getOfferStatusBadge(offer.status)}
                        <div className="text-sm text-gray-500">
                          {offer.sent_at && (
                            <div className="flex items-center space-x-1">
                              <Clock className="h-3 w-3" />
                              <span>Sent: {formatTime(offer.sent_at)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
            </div>
          </DialogContent>
        </Dialog>
      )
    }

    // Unassigned
    return (
      <Button variant="link" className="p-0 h-auto text-gray-500">
        <AlertTriangle className="h-4 w-4 mr-1" />
        Unassigned
      </Button>
    )
  }

  // Initialize uploaded images from job data when modal opens
  useEffect(() => {
    if (!open) return
    
    if (data?.id) {
      // Load job-specific images from localStorage
      const jobImagesKey = `job-images-${data.id}`
      const storedImages = localStorage.getItem(jobImagesKey)
      
      if (storedImages) {
        try {
          const parsedImages = JSON.parse(storedImages)
          console.log('🔄 Loaded images from localStorage:', parsedImages)
          console.log('🔄 First image URL:', parsedImages[0]?.url)
          setUploadedImages(parsedImages)
        } catch (error) {
          console.error('Error parsing stored images:', error)
          setUploadedImages([])
        }
      } else if (data?.technicianActivity?.filesAttached) {
        // Fallback to job data if no localStorage
        const jobImages = data.technicianActivity.filesAttached.map(img => ({
          id: img.id,
          url: img.url,
          thumbnail: img.thumbnail,
          uploadedAt: img.uploadedAt,
          phase: img.phase as 'on_my_way' | 'job_started' | 'job_finished' | undefined
        }))
        setUploadedImages(jobImages)
      } else {
        // Load images from backend based on current status
        let imagesToShow = []
        
        if (currentStatus === 'On My Way' && data?.on_the_way_images) {
          imagesToShow = data.on_the_way_images.map((url, index) => ({
            id: `on_the_way_${index}`,
            url: url,
            thumbnail: url,
            uploadedAt: new Date().toISOString(),
            phase: 'on_my_way' as const
          }))
        } else if (currentStatus === 'Job Started' && data?.technicianActivity?.filesAttached) {
          // For Job Started, show files from technician activity
          imagesToShow = data.technicianActivity.filesAttached
            .filter(img => img.phase === 'job_started')
            .map(img => ({
              id: img.id,
              url: img.url,
              thumbnail: img.thumbnail,
              uploadedAt: img.uploadedAt,
              phase: 'job_started' as const
            }))
        } else if (currentStatus === 'Job Finished' && data?.completed_images) {
          imagesToShow = data.completed_images.map((url, index) => ({
            id: `completed_${index}`,
            url: url,
            thumbnail: url,
            uploadedAt: new Date().toISOString(),
            phase: 'job_finished' as const
          }))
        }
        
        setUploadedImages(imagesToShow)
      }
    } else {
      // Reset to empty if no job data
      setUploadedImages([])
    }
  }, [open, data?.id, currentStatus])

  const renderTabContent = () => {
    switch (activeTab) {
      case 'job-info':
        return (
          <div className="space-y-4">
            {/* Client and Address Row */}
            <div className="grid grid-cols-2 gap-4">
              {/* Client Card */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="text-sm text-gray-500 mb-2">Client</div>
                <div className="flex items-center gap-2">
                  <User size={20} className="text-blue-600" />
                  <span className="font-semibold text-gray-900">{data?.client?.name || 'Client Name'}</span>
                </div>
              </div>

              {/* Address Card */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="text-sm text-gray-500 mb-2">Address</div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin size={20} className="text-blue-600" />
                    <span className="font-semibold text-gray-900">{data?.address || '1234 Oak Street'}</span>
                  </div>
                  <Button variant="link" size="sm" className="text-blue-600 p-0 h-auto">
                    View Map
                  </Button>
                </div>
              </div>
            </div>

            {/* Job Details Card */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <FileText size={20} className="text-blue-600" />
                <div>
                  <h3 className="font-semibold text-gray-900">Job Details</h3>
                  <p className="text-sm text-gray-500">View this job details here</p>
                </div>
              </div>
              
              <div className="space-y-3">
                <div>
                  <span className="font-semibold text-gray-900">{data?.jobTitle || 'Fix leaking faucet'}</span>
                </div>
                
                <div className="flex items-center gap-4">
                  <span className="font-semibold text-gray-900">{data?.date || 'Aug 11, 2:00 PM – 3:00 PM'}</span>
                  <span className="font-semibold text-gray-900">{data?.assignedTech || 'Axel Garcia'}</span>
                </div>
                
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge className="bg-blue-600 text-white">{currentStatus}</Badge>
                  {data?.tags && data.tags.length > 0 ? (
                    data.tags.map((tag, index) => (
                      <Badge key={index} className="bg-red-600 text-white">{tag}</Badge>
                    ))
                  ) : (
                    <Badge className="bg-gray-600 text-white">No tags</Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Job Notes Card */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <FileText size={20} className="text-blue-600" />
                <div>
                  <h3 className="font-semibold text-gray-900">Job Notes</h3>
                  <p className="text-sm text-gray-500">Job notes and requirements</p>
                </div>
              </div>
              <p className="text-gray-900">{data?.notes || 'Bring extra valve'}</p>
            </div>

            {/* Invoice Amount Card */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <CreditCard size={20} className="text-blue-600" />
                <div>
                  <h3 className="font-semibold text-gray-900">Invoice Amount</h3>
                  <p className="text-sm text-gray-500">Total amount billed for the job</p>
                </div>
              </div>
              
              {/* Invoice Breakdown */}
              {data?.invoiceBreakdown && (
                <div className="mb-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Base Price:</span>
                    <span className="font-medium">${data.invoiceBreakdown.basePrice?.toFixed(2) || '0.00'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Materials Cost:</span>
                    <span className="font-medium">${data.invoiceBreakdown.materialsCost?.toFixed(2) || '0.00'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Markup ({data.invoiceBreakdown.markup || 0}%):</span>
                    <span className="font-medium">${data.invoiceBreakdown.markupAmount?.toFixed(2) || '0.00'}</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between">
                    <span className="font-semibold text-gray-900">Total:</span>
                    <span className="font-bold text-gray-900">{data?.invoiceAmount || '$120'}</span>
                  </div>
                </div>
              )}
              
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-gray-900">{data?.invoiceAmount || '$120'}</span>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                  Pay Now
                </Button>
              </div>
            </div>
          </div>
        )
      
      case 'technicians-activity': {
        const technicianData = data?.technicianActivity
        const files = uploadedImages
        const timeline = technicianData?.jobSummary?.timeline || []
        
        const getStatuses = () => {
          const statusOrder = ['Scheduled', 'On My Way', 'Job Started', 'Job Finished']
          const currentIndex = statusOrder.indexOf(currentStatus)
          
          return statusOrder.map((status, index) => ({
            name: status,
            completed: index <= currentIndex,
            clickable: index === currentIndex + 1
          }))
        }
        
        const statuses = getStatuses()
        
        return (
          <div className="space-y-4">
            

            {/* Job Status Section */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Briefcase size={20} className="text-blue-600" />
                <div>
                  <h3 className="font-semibold text-gray-900">Job Status</h3>
                  <p className="text-sm text-gray-500">View job status and contractor activity</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  {statuses.map((status, index) => {
                    const hasImages = (status.name === 'On My Way' && files.some(f => f.phase === 'on_my_way')) ||
                                     (status.name === 'Job Started' && files.some(f => f.phase === 'job_started'))
                    const phase = status.name === 'On My Way' ? 'on_my_way' : status.name === 'Job Started' ? 'job_started' : null
                    
                    return (
                      <div key={status.name} className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            if (hasImages && phase) {
                              setSelectedImagePhase(phase)
                            }
                          }}
                          disabled={!hasImages}
                          className={`w-3 h-3 rounded-full transition-all ${
                            status.completed 
                              ? 'bg-blue-600 hover:bg-blue-700' 
                              : hasImages
                              ? 'bg-green-400 hover:bg-green-500 cursor-pointer'
                              : 'bg-gray-200 cursor-not-allowed'
                          } ${hasImages ? 'hover:scale-110' : ''}`}
                          title={hasImages ? `Click to view ${status.name} images` : ''}
                        ></button>
                        <span className={`text-sm font-medium ${
                          status.completed ? 'text-blue-600' : 'text-gray-900'
                        }`}>
                          {status.name}
                          {hasImages && (
                            <span className="ml-1 text-xs text-green-600">📷</span>
                          )}
                        </span>
                        {index < statuses.length - 1 && (
                          <div className={`w-8 h-0.5 ml-2 ${
                            status.completed ? 'bg-blue-600' : 'bg-gray-200'
                          }`}></div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Job Photos Section - Show both On My Way and Job Started images */}
            {(currentStatus === 'On My Way' || currentStatus === 'Job Started' || currentStatus === 'Job Finished') && !selectedImagePhase && (
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-4">
                <FileText size={20} className="text-blue-600" />
                <div>
                  <h3 className="font-semibold text-gray-900">Job Photos</h3>
                  <p className="text-sm text-gray-500">View contractor uploaded photos</p>
                </div>
              </div>
              
              <div className="space-y-4">
                {/* Image Tabs */}
                <div className="flex gap-2">
                  <button
                    onClick={() => setActiveImageTab('before')}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                      activeImageTab === 'before'
                        ? 'bg-blue-50 border border-blue-200 text-blue-700'
                        : 'bg-gray-50 border border-gray-200 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Camera size={16} />
                    On My Way Images
                  </button>
                  <button
                    onClick={() => setActiveImageTab('after')}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                      activeImageTab === 'after'
                        ? 'bg-blue-50 border border-blue-200 text-blue-700'
                        : 'bg-gray-50 border border-gray-200 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <CheckCircle size={16} />
                    Job Started Images
                  </button>
                </div>

                {/* On My Way Images */}
                {activeImageTab === 'before' && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                        <Camera size={14} className="text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">On My Way Images</h4>
                        <p className="text-sm text-gray-500">Photos from contractor journey to the job site</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {(files.filter(f => f.phase === 'on_my_way').length > 0 ? 
                        files.filter(f => f.phase === 'on_my_way') : 
                        data?.generalFiles || []
                      ).map((file, index) => {
                        const imageUrl = `/api/uploads/${file.id}/content`
                        return (
                          <div key={file.id || index} className="relative group">
                            <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                              <img
                                src={imageUrl}
                                alt={`on_my_way image ${index + 1}`}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement
                                  target.src = 'https://via.placeholder.com/300x300/E5E7EB/6B7280?text=Image+Not+Found'
                                }}
                              />
                            </div>
                            <div className="mt-2 text-xs text-gray-500">
                              <div className="font-medium">On My Way</div>
                              <div>{new Date(file.uploadedAt).toLocaleDateString()}</div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Job Started Images */}
                {activeImageTab === 'after' && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                        <CheckCircle size={14} className="text-green-600" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">Job Started Images</h4>
                        <p className="text-sm text-gray-500">Photos while working on the job</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {(files.filter(f => f.phase === 'job_started').length > 0 ? 
                        files.filter(f => f.phase === 'job_started') : 
                        data?.generalFiles || []
                      ).map((file, index) => {
                        const imageUrl = `/api/uploads/${file.id}/content`
                        return (
                          <div key={file.id || index} className="relative group">
                            <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                              <img
                                src={imageUrl}
                                alt={`job_started image ${index + 1}`}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement
                                  target.src = 'https://via.placeholder.com/300x300/E5E7EB/6B7280?text=Image+Not+Found'
                                }}
                              />
                            </div>
                            <div className="mt-2 text-xs text-gray-500">
                              <div className="font-medium">Job Started</div>
                              <div>{new Date(file.uploadedAt).toLocaleDateString()}</div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

              </div>
            </div>
            )}

            {/* Selected Phase Images Modal */}
            {selectedImagePhase && (
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-4">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    selectedImagePhase === 'on_my_way' ? 'bg-blue-100' : 'bg-green-100'
                  }`}>
                    {selectedImagePhase === 'on_my_way' ? (
                      <Camera size={14} className="text-blue-600" />
                    ) : (
                      <CheckCircle size={14} className="text-green-600" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {selectedImagePhase === 'on_my_way' ? 'On My Way Images' : 'Job Started Images'}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {selectedImagePhase === 'on_my_way' 
                        ? 'Photos from contractor journey to the job site'
                        : 'Photos while working on the job'
                      }
                    </p>
                  </div>
                </div>
                
                {(() => {
                  const phaseImages = files.filter(f => f.phase === selectedImagePhase)
                  return phaseImages.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {phaseImages.map((file, index) => {
                          const imageUrl = `/api/uploads/${file.id}/content`
                        return (
                          <div key={file.id || index} className="relative group">
                            <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                              <img
                                src={imageUrl}
                                alt={`${selectedImagePhase} image ${index + 1}`}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement
                                  target.src = 'https://via.placeholder.com/300x300/E5E7EB/6B7280?text=Image+Not+Found'
                                }}
                              />
                            </div>
                            <div className="mt-2 text-xs text-gray-500">
                              <div className="font-medium">
                                {selectedImagePhase === 'on_my_way' ? 'On My Way' : 'Job Started'}
                              </div>
                              <div>
                                {new Date(file.uploadedAt).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Camera size={48} className="mx-auto mb-2 text-gray-300" />
                      <p className="text-sm">
                        No images available for {selectedImagePhase === 'on_my_way' ? 'On My Way' : 'Job Started'} phase
                      </p>
                    </div>
                  )
                })()}
              </div>
            )}

            {/* Job Summary Section */}
            {(currentStatus === 'Job Started' || currentStatus === 'Job Finished') && (
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Briefcase size={20} className="text-blue-600" />
                <div>
                  <h3 className="font-semibold text-gray-900">Job Summary</h3>
                  <p className="text-sm text-gray-500">Track contractor work timeline</p>
                </div>
              </div>
              
              <div className="space-y-3">
                {/* Scheduled Time */}
                {data?.date && (
                  <div className="flex items-center gap-3">
                    <Calendar size={16} className="text-blue-500" />
                    <span className="text-sm font-medium text-gray-900">Scheduled: {data.date}</span>
                  </div>
                )}
                
                {timeline.map((event, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <Clock size={16} className="text-orange-500" />
                    <span className="text-sm font-medium text-gray-900">{event.time} {event.event}</span>
                  </div>
                ))}
                
                {(() => {
                  const calculatedTime = calculateWorkTime(timeline)
                  return calculatedTime && (
                    <div className="flex items-center gap-3 mt-4 pt-3 border-t border-gray-200">
                      <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                        <Clock size={16} className="text-white" />
                      </div>
                      <span className="text-sm font-medium text-gray-900">{calculatedTime} Total Time</span>
                    </div>
                  )
                })()}
              </div>
            </div>
            )}

          </div>
        )
      }
      
      case 'assignment-requests': {
        // Use assignment requests from props ONLY - NO MOCK DATA
        const currentJobId = data?.id || 'current-job'
        console.log('🔍 Admin showing assignment requests for job:', currentJobId, 'Job Title:', data?.jobTitle)
        console.log('🔍 Admin data?.assignmentRequests:', data?.assignmentRequests)
        
        // Only use real assignment requests from props - NO MOCK DATA
        const assignmentRequests: AssignmentRequest[] = data?.assignmentRequests || []

        // Filter to ensure we only show requests for THIS job (extra safety check)
        const jobSpecificRequests = assignmentRequests.filter(req => req.jobId === currentJobId)

        const acceptedRequests = jobSpecificRequests.filter(req => req.status === 'accepted')
        const rejectedRequests = jobSpecificRequests.filter(req => req.status === 'rejected')
        const pendingRequests = jobSpecificRequests.filter(req => req.status === 'pending')

        // Get matching contractors who were filtered for this job - ALWAYS show this
        const matchingContractors = data?.matchingContractors || []
        console.log('🔍 Admin matching contractors for job:', currentJobId, ':', matchingContractors)
        console.log('🔍 Admin data.matchingContractors:', data?.matchingContractors)

        // If no assignment requests for this job, show contractor job offers instead
        if (jobSpecificRequests.length === 0) {
          
          // Get contractor job offers from props ONLY - NO MOCK DATA
          const contractorJobOffers = data?.contractorJobOffers || []
          console.log('🔍 Admin contractor job offers for job:', currentJobId, ':', contractorJobOffers)
          
          // Filter to ensure we only show offers for THIS job
          const jobSpecificOffers = contractorJobOffers.filter(offer => offer.jobId === currentJobId)

          const acceptedOffers = jobSpecificOffers.filter(offer => offer.status === 'accepted')
          const rejectedOffers = jobSpecificOffers.filter(offer => offer.status === 'rejected')
          const pendingOffers = jobSpecificOffers.filter(offer => offer.status === 'pending')

          // If no contractor job offers for this job, show contractors who were sent emails
          if (jobSpecificOffers.length === 0) {
            // Get contractors who were sent emails for this job (from job data)
            const contractorsSentEmails = data?.contractorsSentEmails || []
            console.log('🔍 Admin contractors sent emails for job:', currentJobId, ':', contractorsSentEmails)
            
            // If no contractors were sent emails, show the assigned contractor
            if (contractorsSentEmails.length === 0) {
              // Get the actual contractor name from various sources
              const contractorWorkStatus = data?.serviceDetails?.contractorWorkStatus || data?.service_details?.contractorWorkStatus
              
              // Try to find the actual contractor name from accepted offers first
              const contractorJobOffers = data?.contractorJobOffers || []
              const acceptedOffer = contractorJobOffers.find(offer => offer.status === 'accepted')
              const actualContractorName = acceptedOffer?.contractorName || 
                                         data?.contractorsSentEmails?.[0]?.name || 
                                         data?.matchingContractors?.[0]?.name ||
                                         'Contractor Assigned'
              
              console.log('🔍 Admin actual contractor name:', actualContractorName)
              console.log('🔍 Admin work status:', contractorWorkStatus)
              console.log('🔍 Admin full job data:', data)
              
              if (actualContractorName) {
                // Show the contractor who accepted the job
                return (
                  <div className="space-y-4">
                    {/* Contractor Assignment Status */}
                    <ContractorAssignment />
                    
                    {/* Assigned Contractor - ACCEPTED THE JOB */}
                    <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                          <CheckCircle size={24} className="text-green-600" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-green-900">Contractor Accepted Job</h3>
                        </div>
                      </div>
                      
                      <div className="bg-white rounded-lg p-4 border border-green-300">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                            <User size={32} className="text-green-600" />
                          </div>
                          <div className="flex-1">
                            <h4 className="text-lg font-bold text-green-900">{actualContractorName}</h4>
                            {contractorWorkStatus && (
                              <p className="text-sm text-green-600 font-medium">
                                Status: {contractorWorkStatus}
                              </p>
                            )}
                          
                          </div>
                          <div className="text-right">
                            <Badge className="bg-green-100 text-green-800 border-green-200 text-lg px-4 py-2">
                              ✅ ACCEPTED
                            </Badge>
                          </div>
                        </div>
                      </div>
                    
                    </div>
                  
                  </div>
                )
              }
              
              // If no assigned contractor, show empty state
        return (
          <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
                  <Bell size={48} className="mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No Contractor Assigned</h3>
                  <p className="text-gray-500 mb-4">
                    No contractor has been assigned to this job yet.
                  </p>
                  <div className="text-sm text-gray-400 space-y-1">
                    <p><strong>Job:</strong> {data?.jobTitle || 'Fix leaking faucet'}</p>
                    <p><strong>Job ID:</strong> {currentJobId}</p>
                  </div>
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-700">
                      💡 To assign a contractor to this job, use the contractor management system.
                    </p>
                  </div>
          </div>
        )
            }

            // Show contractors who were sent emails
            return (
              <div className="space-y-4">
                {/* Header */}
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-4">
                    <Bell size={20} className="text-blue-600" />
                    <div>
                      <h3 className="font-semibold text-gray-900">Contractors Sent Emails</h3>
                      <p className="text-sm text-gray-500">
                        Contractors who received job emails for: <strong>{data?.jobTitle || 'Fix leaking faucet'}</strong>
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {contractorsSentEmails.map((contractor, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <User size={16} className="text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900">{contractor.name}</h4>
                            <p className="text-sm text-gray-500">{contractor.email}</p>
                            {contractor.phone && (
                              <p className="text-xs text-gray-400">{contractor.phone}</p>
                            )}
                          </div>
                          <div className="text-right">
                            <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                              Email Sent
                            </Badge>
                            {contractor.emailSentAt && (
                              <p className="text-xs text-gray-500 mt-1">
                                {new Date(contractor.emailSentAt).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        </div>
                        
                        {/* Email Status */}
                        <div className="mt-2 pt-2 border-t border-gray-100">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                              <span className="text-xs text-gray-600">
                                Email sent for job opportunity
                              </span>
                            </div>
                            <Button size="sm" variant="outline" className="text-xs">
                              View Details
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* Summary */}
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-600">
                        <strong>{contractorsSentEmails.length}</strong> contractors sent emails for this job
                      </div>
                      <Button size="sm" variant="outline" className="text-xs">
                        Send More Emails
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )
          }

          return (
            <div className="space-y-4">
              {/* Summary Cards for Contractor Offers */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle size={16} className="text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Accepted Offers</h3>
                      <p className="text-sm text-gray-500">Contractors who accepted</p>
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-green-600">{acceptedOffers.length}</div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                      <X size={16} className="text-red-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Rejected Offers</h3>
                      <p className="text-sm text-gray-500">Contractors who declined</p>
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-red-600">{rejectedOffers.length}</div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                      <Clock size={16} className="text-yellow-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Pending Offers</h3>
                      <p className="text-sm text-gray-500">Awaiting response</p>
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-yellow-600">{pendingOffers.length}</div>
                </div>
              </div>

              {/* Matching Contractors Section */}
              {matchingContractors.length > 0 && (
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <User size={20} className="text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Matching Contractors</h3>
                      <p className="text-sm text-gray-500">
                        Contractors who matched the job criteria and were selected for requests: <strong>{data?.jobTitle || 'Fix leaking faucet'}</strong>
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    {matchingContractors.map((contractor, index) => (
                      <div key={contractor.id || index} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                              <User size={20} className="text-blue-600" />
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">{contractor.name}</div>
                              <div className="text-sm text-gray-500">{contractor.email}</div>
                              {contractor.phone && (
                                <div className="text-xs text-gray-400">{contractor.phone}</div>
                              )}
                              <div className="text-xs text-gray-400">{contractor.location}</div>
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <div className="flex items-center gap-2 mb-2">
                              <div className="text-sm font-medium text-gray-900">
                                {contractor.matchScore}% Match
                              </div>
                              <div className="flex items-center">
                                {[...Array(5)].map((_, i) => (
                                  <div
                                    key={i}
                                    className={`w-3 h-3 ${
                                      i < Math.floor(contractor.rating) 
                                        ? 'text-yellow-400' 
                                        : 'text-gray-300'
                                    }`}
                                  >
                                    ★
                                  </div>
                                ))}
                                <span className="text-xs text-gray-500 ml-1">
                                  {contractor.rating}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="mt-3 pt-3 border-t border-gray-100">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-gray-500">Experience:</span>
                              <span className="ml-2 text-gray-900">{contractor.experience}</span>
                            </div>
                            <div>
                              <span className="text-gray-500">Matched:</span>
                              <span className="ml-2 text-gray-900">
                                {new Date(contractor.matchedAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                          
                          <div className="mt-2">
                            <span className="text-gray-500 text-sm">Skills:</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {contractor.skills.map((skill, skillIndex) => (
                                <span
                                  key={skillIndex}
                                  className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-600">
                        <strong>{matchingContractors.length}</strong> contractors matched the job criteria
                      </div>
                      <Button size="sm" variant="outline" className="text-xs">
                        View All Matches
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* Assignment Requests History */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-4">
                  <Bell size={20} className="text-blue-600" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Contractor Job Offers History</h3>
                    <p className="text-sm text-gray-500">
                      Contractors who received job offers for this job: <strong>{data?.jobTitle || 'Fix leaking faucet'}</strong>
                    </p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  {jobSpecificOffers.map((offer, index) => (
                    <div key={offer.id || index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <User size={20} className="text-blue-600" />
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{offer.contractorName}</div>
                            <div className="text-sm text-gray-500">{offer.contractorEmail}</div>
                            <div className="text-xs text-gray-400">{offer.contractorPhone}</div>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <Badge 
                            variant={offer.status === 'accepted' ? 'default' : 
                                   offer.status === 'rejected' ? 'destructive' : 'secondary'}
                            className="mb-2"
                          >
                            {offer.status === 'accepted' ? 'Accepted' :
                             offer.status === 'rejected' ? 'Rejected' : 'Pending'}
                          </Badge>
                          <div className="text-xs text-gray-500">
                            Rate: ${offer.hourlyRate}/hr
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-3 pt-3 border-t border-gray-100">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-gray-500">Offer Sent:</span>
                            <span className="ml-2 text-gray-900">
                              {new Date(offer.offerSentAt).toLocaleString()}
                            </span>
                          </div>
                          {offer.respondedAt && (
                            <div>
                              <span className="text-gray-500">Response Time:</span>
                              <span className="ml-2 text-gray-900">{offer.responseTime}</span>
                            </div>
                          )}
                        </div>
                        
                        {offer.status === 'accepted' && (
                          <div className="mt-2 pt-2 border-t border-gray-100">
                            <div className="flex items-center gap-2 text-sm text-green-700 mb-2">
                              <CheckCircle size={14} />
                              <span>This contractor accepted the job offer and will work on the project</span>
                            </div>
                            {offer.respondedAt && (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-gray-600">
                                <div className="flex items-center gap-1">
                                  <Clock size={12} />
                                  <span>Accepted on: <strong>{new Date(offer.respondedAt).toLocaleDateString()}</strong></span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Clock size={12} />
                                  <span>Time: <strong>{new Date(offer.respondedAt).toLocaleTimeString()}</strong></span>
                                </div>
                              </div>
                            )}
                            {offer.responseTime && (
                              <div className="text-xs text-gray-600 mt-1">
                                Response time: <strong>{offer.responseTime}</strong>
                              </div>
                            )}
                          </div>
                        )}
                        
                        {offer.status === 'rejected' && offer.rejectionReason && (
                          <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm">
                            <span className="text-red-700 font-medium">Rejection Reason:</span>
                            <span className="ml-2 text-red-600">{offer.rejectionReason}</span>
                          </div>
                        )}
                        
                        {offer.status === 'pending' && (
                          <div className="mt-2 flex gap-2">
                            <Button size="sm" variant="outline" className="text-xs">
                              Send Reminder
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )
        }

        return (
          <div className="space-y-4">
            {/* Summary Cards */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle size={16} className="text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Accepted</h3>
                    <p className="text-sm text-gray-500">Contractors who accepted</p>
                  </div>
                </div>
                <div className="text-2xl font-bold text-green-600">{acceptedRequests.length}</div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                    <X size={16} className="text-red-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Rejected</h3>
                    <p className="text-sm text-gray-500">Contractors who declined</p>
                  </div>
                </div>
                <div className="text-2xl font-bold text-red-600">{rejectedRequests.length}</div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                    <Clock size={16} className="text-yellow-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Pending</h3>
                    <p className="text-sm text-gray-500">Awaiting response</p>
                  </div>
                </div>
                <div className="text-2xl font-bold text-yellow-600">{pendingRequests.length}</div>
              </div>
            </div>

            {/* Matching Contractors Section - ALWAYS SHOW */}
            {matchingContractors.length > 0 && (
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <User size={20} className="text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Matching Contractors</h3>
                    <p className="text-sm text-gray-500">
                      Contractors who matched the job criteria and were selected for requests: <strong>{data?.jobTitle || 'Fix leaking faucet'}</strong>
                    </p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  {matchingContractors.map((contractor, index) => (
                    <div key={contractor.id || index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                            <User size={20} className="text-blue-600" />
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{contractor.name}</div>
                            <div className="text-sm text-gray-500">{contractor.email}</div>
                            {contractor.phone && (
                              <div className="text-xs text-gray-400">{contractor.phone}</div>
                            )}
                            <div className="text-xs text-gray-400">{contractor.location}</div>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="text-sm font-medium text-gray-900">
                              {contractor.matchScore}% Match
                            </div>
                            <div className="flex items-center">
                              {[...Array(5)].map((_, i) => (
                                <div
                                  key={i}
                                  className={`w-3 h-3 ${
                                    i < Math.floor(contractor.rating) 
                                      ? 'text-yellow-400' 
                                      : 'text-gray-300'
                                  }`}
                                >
                                  ★
                                </div>
                              ))}
                              <span className="text-xs text-gray-500 ml-1">
                                {contractor.rating}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-3 pt-3 border-t border-gray-100">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-gray-500">Experience:</span>
                            <span className="ml-2 text-gray-900">{contractor.experience}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Matched:</span>
                            <span className="ml-2 text-gray-900">
                              {new Date(contractor.matchedAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        
                        <div className="mt-2">
                          <span className="text-gray-500 text-sm">Skills:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {contractor.skills.map((skill, skillIndex) => (
                              <span
                                key={skillIndex}
                                className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                      <strong>{matchingContractors.length}</strong> contractors matched the job criteria
                    </div>
                    <Button size="sm" variant="outline" className="text-xs">
                      View All Matches
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Assignment Requests History */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-4">
                <Bell size={20} className="text-blue-600" />
                <div>
                  <h3 className="font-semibold text-gray-900">Assignment Requests History</h3>
                  <p className="text-sm text-gray-500">
                    Contractors who received requests for this job: <strong>{data?.jobTitle || 'Fix leaking faucet'}</strong>
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {jobSpecificRequests.map((request) => (
                  <div key={request.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                          <User size={20} className="text-gray-600" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">{request.contractorName}</h4>
                          <p className="text-sm text-gray-500">{request.contractorEmail}</p>
                          <p className="text-xs text-blue-600">Job ID: {request.jobId}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-sm text-gray-500">
                            Requested: {new Date(request.requestedAt).toLocaleString()}
                          </div>
                          {request.respondedAt && (
                            <div className="text-sm text-gray-500">
                              Responded: {new Date(request.respondedAt).toLocaleString()}
                            </div>
                          )}
                          {request.responseTime && (
                            <div className="text-sm font-medium text-gray-700">
                              Response time: {request.responseTime}
                            </div>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Badge className={
                            request.status === 'accepted' 
                              ? 'bg-green-100 text-green-800 border-green-200' 
                              : request.status === 'rejected'
                              ? 'bg-red-100 text-red-800 border-red-200'
                              : 'bg-yellow-100 text-yellow-800 border-yellow-200'
                          }>
                            {request.status === 'accepted' && (
                              <>
                                <CheckCircle size={14} className="mr-1" />
                                Accepted
                              </>
                            )}
                            {request.status === 'rejected' && (
                              <>
                                <X size={14} className="mr-1" />
                                Rejected
                              </>
                            )}
                            {request.status === 'pending' && (
                              <>
                                <Clock size={14} className="mr-1" />
                                Pending
                              </>
                            )}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    
                    {/* Additional details for accepted requests */}
                    {request.status === 'accepted' && (
                      <div className="mt-3 pt-3 border-t border-gray-100">
                        <div className="flex items-center gap-2 text-sm text-green-700 mb-2">
                          <CheckCircle size={14} />
                          <span>This contractor accepted the job assignment</span>
                        </div>
                        {request.respondedAt && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-gray-600">
                            <div className="flex items-center gap-1">
                              <Clock size={12} />
                              <span>Accepted on: <strong>{new Date(request.respondedAt).toLocaleDateString()}</strong></span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock size={12} />
                              <span>Time: <strong>{new Date(request.respondedAt).toLocaleTimeString()}</strong></span>
                            </div>
                          </div>
                        )}
                        {request.responseTime && (
                          <div className="text-xs text-gray-600 mt-1">
                            Response time: <strong>{request.responseTime}</strong>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {/* Additional details for rejected requests */}
                    {request.status === 'rejected' && (
                      <div className="mt-3 pt-3 border-t border-gray-100">
                        <div className="flex items-center gap-2 text-sm text-red-700">
                          <X size={14} />
                          <span>This contractor declined the job assignment</span>
                        </div>
                      </div>
                    )}
                    
                    {/* Additional details for pending requests */}
                    {request.status === 'pending' && (
                      <div className="mt-3 pt-3 border-t border-gray-100">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-sm text-yellow-700">
                            <Clock size={14} />
                            <span>Waiting for contractor response</span>
                          </div>
                          <Button size="sm" variant="outline" className="text-xs">
                            Send Reminder
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Current Assignment Status */}
            {acceptedRequests.length > 0 && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle size={20} className="text-green-600" />
                  <h3 className="font-semibold text-green-900">Current Job Assignment</h3>
                </div>
                <p className="text-sm text-green-700">
                  <strong>{data?.jobTitle || 'This job'}</strong> has been successfully assigned to <strong>{acceptedRequests[0].contractorName}</strong>.
                  {acceptedRequests.length > 1 && ` (${acceptedRequests.length} contractors accepted)`}
                </p>
                <p className="text-xs text-green-600 mt-1">
                  Job ID: {data?.id}
                </p>
                
                {/* Notification for assigned contractor */}
                <div className="mt-3 pt-3 border-t border-green-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bell size={16} className="text-green-600" />
                      <span className="text-sm font-medium text-green-800">Send Notification</span>
                    </div>
                    <Button size="sm" variant="outline" className="text-xs border-green-300 text-green-700 hover:bg-green-100">
                      Notify Contractor
                    </Button>
                  </div>
                  <p className="text-xs text-green-600 mt-1">
                    Send updates, reminders, or important information to {acceptedRequests[0].contractorName}
                  </p>
                </div>
              </div>
            )}
          </div>
        )
      }
      
      default:
        return null
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader className="space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Job Details</h2>
              <p className="text-gray-600">View job details and contractor activity</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                Add
              </Button>
              <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
                <X size={16} />
              </Button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2">
            <button 
              onClick={() => setActiveTab('job-info')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'job-info' 
                  ? 'bg-blue-50 border border-blue-200' 
                  : 'bg-white border border-gray-200 hover:bg-gray-50'
              }`}
            >
              <AlertTriangle size={16} className={activeTab === 'job-info' ? 'text-orange-500' : 'text-gray-600'} />
              <span className={activeTab === 'job-info' ? 'text-blue-700 font-medium' : 'text-gray-600'}>Job Info</span>
            </button>
            <button 
              onClick={() => setActiveTab('technicians-activity')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'technicians-activity' 
                  ? 'bg-blue-50 border border-blue-200' 
                  : 'bg-white border border-gray-200 hover:bg-gray-50'
              }`}
            >
              <BarChart3 size={16} className={activeTab === 'technicians-activity' ? 'text-blue-600' : 'text-gray-600'} />
              <span className={activeTab === 'technicians-activity' ? 'text-blue-700 font-medium' : 'text-gray-600'}>Technicians Activity</span>
            </button>
            <button 
              onClick={() => setActiveTab('assignment-requests')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'assignment-requests' 
                  ? 'bg-blue-50 border border-blue-200' 
                  : 'bg-white border border-gray-200 hover:bg-gray-50'
              }`}
            >
              <Bell size={16} className={activeTab === 'assignment-requests' ? 'text-blue-600' : 'text-gray-600'} />
              <span className={activeTab === 'assignment-requests' ? 'text-blue-700 font-medium' : 'text-gray-600'}>Assignment Requests</span>
            </button>
          </div>
        </DialogHeader>
        {renderTabContent()}
      </DialogContent>
    </Dialog>
  )
}