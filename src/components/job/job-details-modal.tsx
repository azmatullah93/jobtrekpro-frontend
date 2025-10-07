import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { X, AlertTriangle, BarChart3, Bell, User, MapPin, FileText, CreditCard, Briefcase, Clock, ChevronLeft, ChevronRight, RefreshCw, Camera, CheckCircle } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import JobImageUpload from './job-image-upload'

type UserRole = 'contractor' | 'admin'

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

interface JobData {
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
        timeline?: Array<{
          time: string
          event: string
        }>
        totalTime?: string
      }
    }
    service_details?: {
      contractorWorkStatus?: string
      contractorStatusUpdatedAt?: string
      jobSummary?: {
        timeline?: Array<{
          time: string
          event: string
        }>
        totalTime?: string
      }
    }
    technicianActivity?: {
      jobStatus?: {
        currentStatus?: 'Scheduled' | 'On My Way' | 'Job Started' | 'Job Finished'
        statuses?: Array<{
          name: string
          completed: boolean
        }>
      }
      filesAttached?: Array<{
        id: string
        url: string
        thumbnail: string
        type: 'image' | 'document'
        uploadedAt: string
        phase?: 'on_my_way' | 'job_started' | 'job_finished'
      }>
      jobSummary?: {
        timeline?: Array<{
          time: string
          event: string
        }>
        totalTime?: string
      }
    }
    on_the_way_images?: string[]
    completed_images?: string[]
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
    selectedContractors?: Array<{
      id: string
      name: string
      email: string
      phone?: string
      specializations?: string[]
      hourlyRate?: number
      matchPercentage?: number
      availability?: string
      serviceRadius?: number
      skillLevel?: string
      yearsExperience?: number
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
  }


interface JobDetailsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  role: UserRole
  onRefresh?: () => void
  isRefreshing?: boolean
  data?: JobData
  onStatusUpdate?: (status: string) => void
  onFileUpload?: (files: File[]) => void
  onTimelineUpdate?: (event: { time: string; event: string }) => void
}

export default function JobDetailsModal({ 
  open, 
  onOpenChange, 
  role, 
  onRefresh, 
  isRefreshing = false, 
  data,
  onStatusUpdate,
  onFileUpload,
  onTimelineUpdate
}: JobDetailsModalProps) {
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState<'job-info' | 'technicians-activity' | 'assignment-requests'>('job-info')
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  const [selectedImagePhase, setSelectedImagePhase] = useState<'on_my_way' | 'job_started' | null>(null)
  const [uploadedImages, setUploadedImages] = useState<Array<{id: string, url: string, thumbnail: string, uploadedAt: string, phase?: 'on_my_way' | 'job_started' | 'job_finished'}>>([])
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Get contractor work status
  const contractorWorkStatus = data?.serviceDetails?.contractorWorkStatus || data?.service_details?.contractorWorkStatus || 'scheduled'
  
  // Map backend status to frontend display status
  const getDisplayStatus = (status: string): 'Scheduled' | 'On My Way' | 'Job Started' | 'Job Finished' => {
    const statusMap: { [key: string]: 'Scheduled' | 'On My Way' | 'Job Started' | 'Job Finished' } = {
      'scheduled': 'Scheduled',
      'on_my_way': 'On My Way',
      'job_started': 'Job Started',
      'job_finished': 'Job Finished'
    }
    return statusMap[status] || 'Scheduled'
  }

  const currentStatus = getDisplayStatus(contractorWorkStatus)

  // Reset to first tab when modal opens
  useEffect(() => {
    if (open) {
      setActiveTab('job-info')
    }
  }, [open])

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
      setUploadedImages([])
    }
  }, [open, data?.id, currentStatus, data?.on_the_way_images, data?.completed_images, data?.technicianActivity?.filesAttached])

  const handleStatusChange = async (newStatus: 'Scheduled' | 'On My Way' | 'Job Started' | 'Job Finished') => {
    if (role !== 'contractor' || isUpdatingStatus) return
    
    try {
      setIsUpdatingStatus(true)
      
      // Map frontend status to contractor work status
      const workStatusMap: { [key: string]: string } = {
        'Scheduled': 'scheduled',
        'On My Way': 'on_my_way',
        'Job Started': 'job_started', 
        'Job Finished': 'job_finished'
      }
      
      const contractorWorkStatus = workStatusMap[newStatus] || 'scheduled'
      
      // Only require images for Job Finished status
      const requiresImages = ['Job Finished'].includes(newStatus)
      const hasImages = uploadedImages.length > 0
      
      if (requiresImages && !hasImages) {
        toast({
          title: "Images Required",
          description: `Please upload images before changing status to ${newStatus}`,
          variant: "destructive"
        })
        setIsUpdatingStatus(false)
        return
      }
      
      if (onStatusUpdate) {
        await onStatusUpdate(contractorWorkStatus)
      }
      
      toast({
        title: "Status Updated",
        description: `Job status changed to ${newStatus}`,
        variant: "default"
      })
      
    } catch (error) {
      console.error('Error updating status:', error)
      toast({
        title: "Update Failed",
        description: 'Failed to update job status. Please try again.',
        variant: "destructive"
      })
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (role !== 'contractor') return
    
    const files = Array.from(event.target.files || [])
    if (files.length === 0) return
    
    try {
      setIsUploading(true)
      
      // Create preview URLs for uploaded images
      const newImages = files.map((file, index) => ({
        id: `temp-${Date.now()}-${index}`,
        url: URL.createObjectURL(file),
        thumbnail: URL.createObjectURL(file),
        uploadedAt: new Date().toISOString()
      }))
      
      setUploadedImages(prev => [...prev, ...newImages])
      
      if (onFileUpload) {
        await onFileUpload(files)
      }
      
    } catch (error) {
      console.error('Error uploading files:', error)
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const triggerFileUpload = () => {
    if (role !== 'contractor') return
    fileInputRef.current?.click()
  }

  const handleImageUpload = (uploadedImage: {id: string, url: string, thumbnail: string, uploadedAt: string, phase?: 'on_my_way' | 'job_started' | 'job_finished'}) => {
    setUploadedImages(prev => {
      const newImages = [...prev, uploadedImage]
      
      if (data?.id) {
        const jobImagesKey = `job-images-${data.id}`
        localStorage.setItem(jobImagesKey, JSON.stringify(newImages))
      }
      
      return newImages
    })
  }

  const handleImageDelete = (uploadId: string) => {
    setUploadedImages(prev => {
      const newImages = prev.filter(img => img.id !== uploadId)
      
      if (data?.id) {
        const jobImagesKey = `job-images-${data.id}`
        localStorage.setItem(jobImagesKey, JSON.stringify(newImages))
      }
      
      return newImages
    })
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'job-info':
        return (
          <div className="space-y-4">
            {/* Client/Contractor and Address Row */}
            <div className="grid grid-cols-2 gap-4">
              {/* Client/Contractor Card */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="text-sm text-gray-500 mb-2">{role === 'contractor' ? 'Contractor' : 'Client'}</div>
                <div className="flex items-center gap-2">
                  <User size={20} className="text-blue-600" />
                  <span className="font-semibold text-gray-900">
                    {role === 'contractor' 
                      ? (() => {
                          // Get contractor name from assignment requests first
                          const assignmentRequests = data?.assignmentRequests || []
                          const acceptedRequests = assignmentRequests.filter(req => req.jobId === data?.id && req.status === 'accepted')
                          
                          if (acceptedRequests.length > 0) {
                            return acceptedRequests[0].contractorName
                          }
                          
                          // Fallback to contractor job offers
                          const contractorJobOffers = data?.contractorJobOffers || []
                          const acceptedOffers = contractorJobOffers.filter(offer => offer.jobId === data?.id && offer.status === 'accepted')
                          
                          if (acceptedOffers.length > 0) {
                            return acceptedOffers[0].contractorName
                          }
                          
                          // Final fallback
                          return data?.assignedTech || 'Contractor Assigned'
                        })()
                      : (data?.client?.name || 'John Smith')
                    }
                  </span>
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

            {/* Contractors Contacted for This Job */}
            {data?.contractorsSentEmails && data.contractorsSentEmails.length > 0 && (
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-4">
                  <Bell size={20} className="text-green-600" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Contractors Contacted</h3>
                    <p className="text-sm text-gray-500">{data.contractorsSentEmails.length} contractors received job offers for this assignment</p>
                  </div>
                </div>
                
                {/* Assignment Request Summary */}
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <CheckCircle size={16} className="text-green-600" />
                      <div>
                        <div className="text-lg font-bold text-green-800">
                          {data?.assignmentRequests?.filter(req => req.status === 'accepted').length || 0}
                        </div>
                        <div className="text-xs text-green-600">Accepted</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-yellow-600" />
                      <div>
                        <div className="text-lg font-bold text-yellow-800">
                          {data?.assignmentRequests?.filter(req => req.status === 'pending').length || 0}
                        </div>
                        <div className="text-xs text-yellow-600">Pending</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <X size={16} className="text-red-600" />
                      <div>
                        <div className="text-lg font-bold text-red-800">
                          {data?.assignmentRequests?.filter(req => req.status === 'rejected').length || 0}
                        </div>
                        <div className="text-xs text-red-600">Rejected</div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Detailed Contractor List */}
                <div className="space-y-3">
                  <div className="text-sm font-medium text-gray-700 mb-2">Contractor Assignment Details:</div>
                  {data.contractorsSentEmails.map((contractor, index) => {
                    // Find corresponding assignment request
                    const assignmentRequest = data?.assignmentRequests?.find(req => 
                      req.contractorEmail === contractor.email || req.contractorName === contractor.name
                    )
                    
                    return (
                      <div key={index} className="border border-gray-200 rounded-lg p-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                              <User size={16} className="text-blue-600" />
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">{contractor.name}</div>
                              <div className="text-sm text-gray-500">{contractor.email}</div>
                              {contractor.phone && (
                                <div className="text-xs text-gray-400">{contractor.phone}</div>
                              )}
                            </div>
                          </div>
                          
                          <div className="text-right">
                            {assignmentRequest ? (
                              <div className="flex flex-col items-end gap-1">
                                <Badge 
                                  variant={assignmentRequest.status === 'accepted' ? 'default' : 
                                         assignmentRequest.status === 'rejected' ? 'destructive' : 'secondary'}
                                  className="text-xs"
                                >
                                  {assignmentRequest.status === 'accepted' ? 'Accepted' :
                                   assignmentRequest.status === 'rejected' ? 'Rejected' : 'Pending'}
                                </Badge>
                                <div className="text-xs text-gray-500">
                                  {assignmentRequest.responseTime || 'No response yet'}
                                </div>
                              </div>
                            ) : (
                              <Badge variant="secondary" className="text-xs">
                                Contacted
                              </Badge>
                            )}
                          </div>
                        </div>
                        
                        {assignmentRequest && (
                          <div className="mt-2 pt-2 border-t border-gray-100">
                            <div className="grid grid-cols-2 gap-4 text-xs text-gray-600">
                              <div>
                                <span className="font-medium">Request Sent:</span>
                                <span className="ml-1">
                                  {new Date(assignmentRequest.requestedAt).toLocaleString()}
                                </span>
                              </div>
                              {assignmentRequest.respondedAt && (
                                <div>
                                  <span className="font-medium">Responded:</span>
                                  <span className="ml-1">
                                    {new Date(assignmentRequest.respondedAt).toLocaleString()}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
                
                {/* Priority Information */}
                {data.contractorsSentEmails.length > 1 && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span>
                        <strong>Priority Assignment:</strong> Job offers were sent in priority order based on contractor match scores and availability
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Selected Contractors for Job Creation */}
            {data?.selectedContractors && data.selectedContractors.length > 0 && (
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-4">
                  <User size={20} className="text-blue-600" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Selected Contractors</h3>
                    <p className="text-sm text-gray-500">Contractors selected during job creation process</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  {data.selectedContractors.map((contractor, index) => (
                    <div key={contractor.id || index} className="border border-gray-200 rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <User size={16} className="text-blue-600" />
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{contractor.name}</div>
                            <div className="text-sm text-gray-500">{contractor.email}</div>
                            {contractor.phone && (
                              <div className="text-xs text-gray-400">{contractor.phone}</div>
                            )}
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="flex items-center gap-2">
                            <Badge 
                              variant="secondary"
                              className="text-xs"
                            >
                              Priority #{index + 1}
                            </Badge>
                            {contractor.matchPercentage && (
                              <Badge 
                                variant="outline"
                                className="text-xs"
                              >
                                {Math.round(contractor.matchPercentage)}% Match
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-2 pt-2 border-t border-gray-100">
                        <div className="grid grid-cols-2 gap-4 text-xs text-gray-600">
                          <div>
                            <span className="font-medium">Skills:</span>
                            <span className="ml-1">
                              {contractor.specializations?.join(', ') || 'General'}
                            </span>
                          </div>
                          <div>
                            <span className="font-medium">Rate:</span>
                            <span className="ml-1">
                              ${contractor.hourlyRate || 'N/A'}/hr
                            </span>
                          </div>
                        </div>
                        
                        {contractor.availability && (
                          <div className="mt-1 text-xs text-gray-600">
                            <span className="font-medium">Availability:</span>
                            <span className="ml-1">{contractor.availability}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span>
                      <strong>Auto Assignment:</strong> Job offers will be sent automatically in priority order
                    </span>
                  </div>
                </div>
              </div>
            )}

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
                  <Badge className="bg-blue-600 text-white">{data?.status || 'Scheduled'}</Badge>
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
                  <p className="text-sm text-gray-500">{role === 'contractor' ? 'Job notes and requirements' : 'Notes attached by client'}</p>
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
        const files = uploadedImages // Use the state instead of direct data
        const timeline = technicianData?.jobSummary?.timeline || 
                        data?.serviceDetails?.jobSummary?.timeline || 
                        data?.service_details?.jobSummary?.timeline || 
                        []
        
        // Dynamic status based on current status
        const getStatuses = () => {
          const statusOrder = ['Scheduled', 'On My Way', 'Job Started', 'Job Finished']
          const currentIndex = statusOrder.indexOf(currentStatus)
          
          return statusOrder.map((status, index) => ({
            name: status,
            completed: index <= currentIndex,
            clickable: role === 'contractor' && index === currentIndex + 1, // Only contractor can click next status
            hasImages: (status === 'On My Way' && files.some(f => f.phase === 'on_my_way')) ||
                     (status === 'Job Started' && files.some(f => f.phase === 'job_started'))
          }))
        }
        
        const statuses = getStatuses()
        
        return (
          <div className="space-y-4">
            {/* Job Status Section - Role-based */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Briefcase size={20} className="text-blue-600" />
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {role === 'contractor' ? 'Job Status' : 'Contractor Work Status'}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {role === 'contractor' ? 'Update your job status' : 'Real-time status from contractor'}
                    </p>
                  </div>
                </div>
                {role === 'admin' && onRefresh && (
                  <Button 
                    onClick={onRefresh}
                    disabled={isRefreshing}
                    size="sm" 
                    variant="outline"
                    className="flex items-center gap-2"
                  >
                    <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
                    Refresh
                  </Button>
                )}
              </div>
              
              <div className="space-y-4">
                {/* Loading indicator for contractor */}
                {role === 'contractor' && isUpdatingStatus && (
                  <div className="flex items-center gap-2 text-blue-600">
                    <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-sm font-medium">Updating status...</span>
                  </div>
                )}
                
                <div className="flex items-center gap-4">
                  {statuses.map((status, index) => {
                    const hasImages = (status.name === 'On My Way' && files.some(f => f.phase === 'on_my_way')) ||
                                     (status.name === 'Job Started' && files.some(f => f.phase === 'job_started'))
                    const phase = status.name === 'On My Way' ? 'on_my_way' : status.name === 'Job Started' ? 'job_started' : null
                    
                    return (
                      <div key={status.name} className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            if (status.clickable && !isUpdatingStatus) {
                              // Change status if clickable (contractor only)
                              handleStatusChange(status.name as 'Scheduled' | 'On My Way' | 'Job Started' | 'Job Finished')
                            } else if (hasImages && phase) {
                              // View images if has images
                              setSelectedImagePhase(phase)
                            }
                          }}
                          disabled={(!status.clickable && !hasImages) || (role === 'contractor' && isUpdatingStatus)}
                          className={`w-3 h-3 rounded-full transition-all ${
                            status.completed 
                              ? 'bg-blue-600 hover:bg-blue-700' 
                              : status.clickable 
                              ? 'bg-gray-300 hover:bg-gray-400 cursor-pointer' 
                              : hasImages
                              ? 'bg-green-400 hover:bg-green-500 cursor-pointer'
                              : 'bg-gray-200 cursor-not-allowed'
                          } ${(status.clickable || hasImages) && !(role === 'contractor' && isUpdatingStatus) ? 'hover:scale-110' : ''}`}
                          title={
                            status.clickable && !(role === 'contractor' && isUpdatingStatus)
                              ? `Click to change status to ${status.name}`
                              : hasImages 
                              ? `Click to view ${status.name} images`
                              : ''
                          }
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

            {/* Job Photos Section - Role-based */}
            {(currentStatus === 'On My Way' || currentStatus === 'Job Started' || currentStatus === 'Job Finished') && !selectedImagePhase && (
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-4">
                  <FileText size={20} className="text-blue-600" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Job Photos</h3>
                    <p className="text-sm text-gray-500">
                      {role === 'contractor' ? 'Upload and manage job photos' : 'Photos uploaded by contractor'}
                    </p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  {/* Job Started Images */}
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
                    
                    {role === 'contractor' ? (
                      <JobImageUpload
                        onUpload={handleImageUpload}
                        onDelete={handleImageDelete}
                        uploadedImages={files.filter(f => f.phase === 'job_started')}
                        maxImages={10}
                        phase="job_started"
                        disabled={currentStatus !== 'Job Started'}
                        currentStatus={currentStatus}
                      />
                    ) : (
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {files.filter(f => f.phase === 'job_started').map((file, index) => (
                          <div key={file.id || index} className="relative group">
                            <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                              <img
                                src={`/api/uploads/${file.id}/content`}
                                alt={`Job Started image ${index + 1}`}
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
                        ))}
                      </div>
                    )}
                  </div>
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
                        ? 'Photos from contractor\'s journey to the job site'
                        : 'Photos while working on the job'
                      }
                    </p>
                  </div>
                </div>
                
                {(() => {
                  const phaseImages = files.filter(f => f.phase === selectedImagePhase)
                  return phaseImages.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {phaseImages.map((file, index) => (
                        <div key={file.id || index} className="relative group">
                          <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                            <img
                              src={`/api/uploads/${file.id}/content`}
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
                      ))}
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

            {/* Job Summary Section - Only show when Job Started or later */}
            {(currentStatus === 'Job Started' || currentStatus === 'Job Finished') && (
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Briefcase size={20} className="text-blue-600" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Job Summary</h3>
                    <p className="text-sm text-gray-500">
                      {role === 'contractor' ? 'Track your work timeline' : 'Track contractor\'s work timeline'}
                    </p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  {timeline.map((event, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <Clock size={16} className="text-orange-500" />
                      <span className="text-sm font-medium text-gray-900">{event.time} {event.event}</span>
                    </div>
                  ))}
                  
                  {technicianData?.jobSummary?.totalTime && (
                    <div className="flex items-center gap-3 mt-4 pt-3 border-t border-gray-200">
                      <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                        <Clock size={16} className="text-white" />
                      </div>
                      <span className="text-sm font-medium text-gray-900">{technicianData.jobSummary.totalTime} Total Time</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )
      }
      
      case 'assignment-requests': {
        // Get current job ID for filtering
        const currentJobId = data?.id
        
        // Only use real assignment requests from props - NO MOCK DATA
        const assignmentRequests: AssignmentRequest[] = data?.assignmentRequests || []

        // Filter to ensure we only show requests for THIS job (extra safety check)
        const jobSpecificRequests = assignmentRequests.filter(req => req.jobId === currentJobId)

        const acceptedRequests = jobSpecificRequests.filter(req => req.status === 'accepted')
        const rejectedRequests = jobSpecificRequests.filter(req => req.status === 'rejected')
        const pendingRequests = jobSpecificRequests.filter(req => req.status === 'pending')

        // Get matching contractors who were filtered for this job - ALWAYS show this
        const matchingContractors = data?.matchingContractors || []

        if (jobSpecificRequests.length === 0) {
          // Get contractor job offers from props ONLY - NO MOCK DATA
          const contractorJobOffers = data?.contractorJobOffers || []
          
          // Filter to ensure we only show offers for THIS job
          const jobSpecificOffers = contractorJobOffers.filter(offer => offer.jobId === currentJobId)

          const acceptedOffers = jobSpecificOffers.filter(offer => offer.status === 'accepted')
          const rejectedOffers = jobSpecificOffers.filter(offer => offer.status === 'rejected')
          const pendingOffers = jobSpecificOffers.filter(offer => offer.status === 'pending')

          if (jobSpecificOffers.length === 0) {
            // Get contractors who were sent emails for this job (from job data)
            const contractorsSentEmails = data?.contractorsSentEmails || []
            
            // If no contractors were sent emails, show the assigned contractor
            if (contractorsSentEmails.length === 0) {
              // Get the assigned contractor from job data
              const assignedContractor = data?.assignedTech
              const contractorWorkStatus = data?.serviceDetails?.contractorWorkStatus || data?.service_details?.contractorWorkStatus
              
              return (
                <div className="space-y-6">
                  {/* Current Assignment Status */}
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <CheckCircle size={20} className="text-green-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Current Assignment Status</h3>
                        <p className="text-sm text-gray-500">Job: <strong>{data?.jobTitle || 'Fix leaking faucet'}</strong></p>
                      </div>
                    </div>
                    
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                          <User size={16} className="text-green-600" />
                        </div>
                        <div>
                          <div className="font-medium text-green-900">
                            {assignedContractor || 'Contractor Assigned'}
                          </div>
                          <div className="text-sm text-green-700">
                            Status: {contractorWorkStatus === 'job_finished' ? 'Job Completed' : 
                                   contractorWorkStatus === 'job_started' ? 'Job In Progress' :
                                   contractorWorkStatus === 'on_my_way' ? 'On The Way' : 'Scheduled'}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* No Assignment Requests */}
                  <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Bell size={24} className="text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Assignment Requests</h3>
                    <p className="text-gray-500 mb-4">
                      No contractors have been sent assignment requests for this specific job yet.
                    </p>
                    <div className="text-sm text-gray-400">
                      <p><strong>Job:</strong> {data?.jobTitle || 'Fix leaking faucet'}</p>
                      <p><strong>Job ID:</strong> {currentJobId}</p>
                    </div>
                    <p className="text-xs text-gray-400 mt-4">
                      💡 To send assignment requests to contractors for this job, use the job management system.
                    </p>
                  </div>
                </div>
              )
            }

            return (
              <div className="space-y-6">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <User size={20} className="text-blue-600" />
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-gray-900">{contractorsSentEmails.length}</div>
                        <div className="text-sm text-gray-500">Contractors Contacted</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <CheckCircle size={20} className="text-green-600" />
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-gray-900">1</div>
                        <div className="text-sm text-gray-500">Currently Assigned</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Contractors Sent Emails */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Bell size={20} className="text-blue-600" />
                    <div>
                      <h3 className="font-semibold text-gray-900">Contractors Sent Emails</h3>
                      <p className="text-sm text-gray-500">
                        Contractors who received emails for this job: <strong>{data?.jobTitle || 'Fix leaking faucet'}</strong>
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {contractorsSentEmails.map((contractor, index) => (
                        <div key={index} className="border border-gray-200 rounded-lg p-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                              <User size={16} className="text-blue-600" />
                            </div>
                            <div className="flex-1">
                              <div className="font-medium text-gray-900">{contractor.name}</div>
                              <div className="text-sm text-gray-500">{contractor.email}</div>
                              {contractor.phone && (
                                <div className="text-xs text-gray-400">{contractor.phone}</div>
                              )}
                            </div>
                            <div className="text-right">
                              <div className="text-xs text-gray-500">
                                {contractor.emailSentAt ? new Date(contractor.emailSentAt).toLocaleDateString() : 'Email sent'}
                              </div>
                              <div className="w-2 h-2 bg-green-500 rounded-full ml-auto mt-1"></div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    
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
            <div className="space-y-6">
              {/* Summary Cards for Contractor Offers */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle size={20} className="text-green-600" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-gray-900">{acceptedOffers.length}</div>
                      <div className="text-sm text-gray-500">Accepted Offers</div>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                      <X size={20} className="text-red-600" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-gray-900">{rejectedOffers.length}</div>
                      <div className="text-sm text-gray-500">Rejected Offers</div>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                      <Clock size={20} className="text-yellow-600" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-gray-900">{pendingOffers.length}</div>
                      <div className="text-sm text-gray-500">Pending Offers</div>
                    </div>
                  </div>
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

              {/* Contractor Job Offers History */}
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
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle size={20} className="text-green-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">{acceptedRequests.length}</div>
                    <div className="text-sm text-gray-500">Accepted Requests</div>
                  </div>
                </div>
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
                {jobSpecificRequests.map((request, index) => (
                  <div key={request.id || index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <User size={20} className="text-blue-600" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{request.contractorName}</div>
                          <div className="text-sm text-gray-500">{request.contractorEmail}</div>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <Badge 
                          variant={request.status === 'accepted' ? 'default' : 
                                 request.status === 'rejected' ? 'destructive' : 'secondary'}
                          className="mb-2"
                        >
                          {request.status === 'accepted' ? 'Accepted' :
                           request.status === 'rejected' ? 'Rejected' : 'Pending'}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Requested:</span>
                          <span className="ml-2 text-gray-900">
                            {new Date(request.requestedAt).toLocaleString()}
                          </span>
                        </div>
                        {request.respondedAt && (
                          <div>
                            <span className="text-gray-500">Response Time:</span>
                            <span className="ml-2 text-gray-900">{request.responseTime}</span>
                          </div>
                        )}
                      </div>
                      
                      {/* Additional details for accepted requests */}
                      {request.status === 'accepted' && request.respondedAt && (
                        <div className="mt-2 pt-2 border-t border-gray-100">
                          <div className="flex items-center gap-2 text-sm text-green-700 mb-2">
                            <CheckCircle size={14} />
                            <span>Contractor accepted the job assignment</span>
                          </div>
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
                        </div>
                      )}
                      
                      {request.status === 'pending' && (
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
              <p className="text-gray-600">
                {role === 'contractor' ? 'Manage your job progress and updates' : 'Monitor contractor progress and job updates'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {role === 'admin' && onRefresh && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={onRefresh}
                  disabled={isRefreshing}
                  className="flex items-center gap-2"
                >
                  <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
                  Refresh
                </Button>
              )}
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

        {/* Tab Content */}
        {renderTabContent()}
      </DialogContent>
    </Dialog>
  )
}
