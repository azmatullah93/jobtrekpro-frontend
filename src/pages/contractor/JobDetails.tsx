import { useEffect, useState, MouseEvent } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { CheckCircle, XCircle, Clock, MapPin, Calendar, DollarSign, User, Phone, Mail, AlertCircle, Eye, Upload, Paperclip, Loader2, X } from 'lucide-react'
import api from '@/lib/axios'
import { ContractorJobDetailsModal } from '@/components/job'
import { UploadModel, useCreateUpload, useDeleteUpload } from '@/features/upload'
import { useFileDialog } from '@mantine/hooks'

interface JobDetails {
  id: string
  title: string
  description?: string
  status: string
  priority: string
  jobTag?: string
  selectedTags?: string[]
  // Backend may return snake_case
  job_tag?: string
  selected_tags?: string[]
  locationAddress?: string
  scheduledDate?: string
  totalAmount?: number
  serviceDetails?: any
  service_details?: any
  // Add missing properties for basePrice
  basePrice?: number
  base_price?: number
  client: {
    name: string
    email: string
    phone?: string
    address?: string
  }
  user: {
    profile: {
      businessName?: string
      businessEmail?: string
      businessPhone?: string
    }
  }
}

export default function ContractorJobDetails() {
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()
  const [job, setJob] = useState<JobDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [declineReason, setDeclineReason] = useState('')
  const [showDeclineForm, setShowDeclineForm] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState<UploadModel[]>([])

  // EXACT SAME CODE AS CHAT COMPOSER
  const { mutate: uploadFile, isPending: isUploading } = useCreateUpload()
  const { mutate: deleteUpload, isPending: isDeleting } = useDeleteUpload()

  const { open } = useFileDialog({
    accept: 'image/jpeg,image/jpg,image/png,image/gif,image/webp,application/pdf,text/plain,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv',
    multiple: true,
    onChange: (files) => {
      if (files) {
        // Upload each file sequentially
        Array.from(files).forEach((file) => {
          uploadFile(
            { 
              file,
              attachableType: 'job',
              attachableId: job?.id || ''
            },
            {
              onSuccess: (data) => {
                setUploadedFiles(prev => [...prev, data.data])
                console.log('file uploaded')
              }
            }
          )
        })
      }
    }
  })

  useEffect(() => {
    if (token) {
      fetchJobDetails()
    }
  }, [token])

  const fetchJobDetails = async () => {
    try {
      setLoading(true)
      const response = await api.get(`/jobs/offers/${token}/details`)
      if (response.data?.success) {
        console.log('🔍 Contractor fetchJobDetails - response data:', response.data.data)
        console.log('🔍 Contractor fetchJobDetails - job_tag:', response.data.data.job_tag)
        console.log('🔍 Contractor fetchJobDetails - selected_tags:', response.data.data.selected_tags)
        console.log('🔍 Contractor fetchJobDetails - selected_tags type:', typeof response.data.data.selected_tags)
        console.log('🔍 Contractor fetchJobDetails - selected_tags is array:', Array.isArray(response.data.data.selected_tags))
        setJob(response.data.data)
      } else {
        setError('Job offer not found or has expired')
      }
    } catch (err: any) {
      console.error('Error fetching job details:', err)
      setError(err.response?.data?.message || 'Failed to load job details')
    } finally {
      setLoading(false)
    }
  }

  const handleAccept = async () => {
    if (!token) return

    try {
      setActionLoading(true)
      const response = await api.post(`/jobs/offers/${token}/accept`)
      if (response.data?.success) {
        setSuccess('Job offer accepted successfully! You will be contacted soon.')
        setJob(prev => prev ? { ...prev, status: 'accepted' } : null)
      }
    } catch (err: any) {
      console.error('Error accepting job:', err)
      setError(err.response?.data?.message || 'Failed to accept job offer')
    } finally {
      setActionLoading(false)
    }
  }

  const handleDecline = async () => {
    if (!token) return

    try {
      setActionLoading(true)
      const response = await api.post(`/jobs/offers/${token}/decline`, {
        reason: declineReason
      })
      if (response.data?.success) {
        setSuccess('Job offer declined. Thank you for your response.')
        setJob(prev => prev ? { ...prev, status: 'declined' } : null)
        setShowDeclineForm(false)
      }
    } catch (err: any) {
      console.error('Error declining job:', err)
      setError(err.response?.data?.message || 'Failed to decline job offer')
    } finally {
      setActionLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(dateString))
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }

  const handleStatusUpdate = async (status: string) => {
    try {
      console.log('Updating job status to:', status)
      
      // Make API call to update the job status
      const response = await api.put(`/jobs/${job?.id}`, {
        serviceDetails: {
          ...job?.serviceDetails,
          ...job?.service_details,
          contractorWorkStatus: status,
          contractorStatusUpdatedAt: new Date().toISOString()
        }
      })
      
      if (response.data?.success) {
        setSuccess(`Job status updated to ${status}`)
        // Re-fetch job details to get updated data
        await fetchJobDetails()
      } else {
        setError('Failed to update job status')
      }
    } catch (error) {
      console.error('Error updating status:', error)
      setError('Failed to update job status')
    }
  }

  // MULTIPLE FILE UPLOAD HANDLERS
  const handleFileUpload = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()

    if (isUploading) {
      return
    }

    open()
  }

  const handleUploadDelete = (fileId: string) => {
    deleteUpload(fileId, {
      onSuccess: () => {
        setUploadedFiles(prev => prev.filter(file => file.id !== fileId))
      }
    })
  }

  const handleFileUploadForModal = async (files: File[]) => {
    try {
      // This is for the modal component compatibility
      console.log('Uploading files:', files)
      setSuccess(`${files.length} file(s) uploaded successfully`)
    } catch (error) {
      console.error('Error uploading files:', error)
      setError('Failed to upload files')
    }
  }

  const handleTimelineUpdate = async (event: { time: string; event: string }) => {
    try {
      // Here you would make an API call to add timeline event
      console.log('Adding timeline event:', event)
      // await api.post(`/jobs/${job?.id}/timeline`, event)
      setSuccess('Timeline event added successfully')
    } catch (error) {
      console.error('Error adding timeline event:', error)
      setError('Failed to add timeline event')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading job details...</p>
        </div>
      </div>
    )
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Job Offer Not Found</h2>
              <p className="text-gray-600 mb-4">{error || 'The job offer you are looking for could not be found.'}</p>
              <p className="text-sm text-gray-500">
                This could be because:
              </p>
              <ul className="text-sm text-gray-500 text-left mt-2">
                <li>• The offer link has expired</li>
                <li>• The offer has already been processed</li>
                <li>• The link is invalid</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const isProcessed = job.status === 'accepted' || job.status === 'declined'

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-4 mb-2">
            <h1 className="text-3xl font-bold text-gray-900">
              {isProcessed ? 'Job Offer Status' : 'New Job Offer'}
            </h1>
            {isProcessed && job.status === 'accepted' && (
              <Button 
                onClick={() => setShowDetailsModal(true)}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <Eye size={16} />
                View Details
              </Button>
            )}
          </div>
          <p className="text-gray-600">
            {isProcessed 
              ? 'You have already responded to this job offer.' 
              : 'Please review the job details below and accept or decline this offer.'
            }
          </p>
        </div>

        {/* Success/Error Messages */}
        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex">
              <CheckCircle className="h-5 w-5 text-green-400 mr-2" />
              <p className="text-green-800">{success}</p>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex">
              <XCircle className="h-5 w-5 text-red-400 mr-2" />
              <p className="text-red-800">{error}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Job Details */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Job Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{job.title}</h3>
                  {job.description && (
                    <p className="text-gray-600">{job.description}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {job.scheduledDate && (
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Scheduled Date</p>
                        <p className="text-sm text-gray-600">{formatDate(job.scheduledDate)}</p>
                      </div>
                    </div>
                  )}

                  {job.locationAddress && (
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Location</p>
                        <p className="text-sm text-gray-600">{job.locationAddress}</p>
                      </div>
                    </div>
                  )}

                  {job.totalAmount && (
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Total Amount</p>
                        <p className="text-sm text-gray-600 font-semibold">{formatCurrency(job.totalAmount)}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <Badge 
                      variant={job.priority === 'urgent' ? 'destructive' : job.priority === 'high' ? 'default' : 'secondary'}
                    >
                      {job.priority.charAt(0).toUpperCase() + job.priority.slice(1)} Priority
                    </Badge>
                  </div>
                </div>

                {/* Service Details */}
                {job.serviceDetails && (
                  <div className="border-t pt-4">
                    <h4 className="font-medium text-gray-900 mb-3">Service Details</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      {job.serviceDetails.durationHours && (
                        <div>
                          <span className="text-gray-500">Duration:</span>
                          <span className="ml-2 font-medium">{job.serviceDetails.durationHours} hours</span>
                        </div>
                      )}
                      {job.serviceDetails.basePrice && (
                        <div>
                          <span className="text-gray-500">Base Price:</span>
                          <span className="ml-2 font-medium">{formatCurrency(job.serviceDetails.basePrice)}</span>
                        </div>
                      )}
                      {job.serviceDetails.materialsCost && (
                        <div>
                          <span className="text-gray-500">Materials:</span>
                          <span className="ml-2 font-medium">{formatCurrency(job.serviceDetails.materialsCost)}</span>
                        </div>
                      )}
                      {job.serviceDetails.markup && (
                        <div>
                          <span className="text-gray-500">Markup:</span>
                          <span className="ml-2 font-medium">{job.serviceDetails.markup}%</span>
                        </div>
                      )}
                    </div>
                    {job.serviceDetails.keywords && (
                      <div className="mt-3">
                        <span className="text-gray-500 text-sm">Keywords:</span>
                        <p className="text-sm text-gray-600 mt-1">{job.serviceDetails.keywords}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* MULTIPLE FILE UPLOAD UI */}
                <div className="border-t pt-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Upload className="h-4 w-4 text-gray-600" />
                    <h4 className="font-medium text-gray-900">Attach Files</h4>
                    <span className="text-sm text-gray-500">({uploadedFiles.length} files)</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    Upload documents, images, or other files related to this job
                  </p>
                  
                  <div className="flex flex-col gap-4">
                    {/* Uploaded Files Grid */}
                    {uploadedFiles.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                        {uploadedFiles.map((file) => (
                          <div key={file.id} className="relative group">
                            <div className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                              <img
                                src={file.url}
                                alt={file.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            
                            {/* Delete Button */}
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  type="button"
                                  size="icon"
                                  className="absolute top-1 right-1 w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                  onClick={() => handleUploadDelete(file.id)}
                                  disabled={isDeleting}
                                >
                                  <X className="size-3" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Remove file</p>
                              </TooltipContent>
                            </Tooltip>
                            
                            {/* File Name */}
                            <div className="mt-2 text-xs text-gray-500 truncate">
                              {file.name}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {/* Upload Button */}
                    <div className="flex items-center gap-2">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="secondary"
                              size="icon"
                              onClick={handleFileUpload}
                              disabled={isUploading}
                              className="border border-[#D1D5DB] bg-white rounded-sm size-8"
                            >
                              {isUploading ? (
                                <Loader2 className="!size-5 animate-spin" />
                              ) : (
                                <Paperclip className="!size-5" />
                              )}
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Select files to attach</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                      <span className="text-sm text-gray-500">
                        {isUploading ? 'Uploading...' : 'Click to add files'}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Client Info & Actions */}
          <div className="space-y-6">
            {/* Client Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Client Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-900">Name</p>
                  <p className="text-sm text-gray-600">{job.client.name}</p>
                </div>
                
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Email</p>
                    <p className="text-sm text-gray-600">{job.client.email}</p>
                  </div>
                </div>

                {job.client.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Phone</p>
                      <p className="text-sm text-gray-600">{job.client.phone}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Business Information */}
            {job.user?.profile && (
              <Card>
                <CardHeader>
                  <CardTitle>Service Provider</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {job.user.profile.businessName && (
                    <div>
                      <p className="text-sm font-medium text-gray-900">Business Name</p>
                      <p className="text-sm text-gray-600">{job.user.profile.businessName}</p>
                    </div>
                  )}
                  
                  {job.user.profile.businessEmail && (
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Contact Email</p>
                        <p className="text-sm text-gray-600">{job.user.profile.businessEmail}</p>
                      </div>
                    </div>
                  )}

                  {job.user.profile.businessPhone && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Contact Phone</p>
                        <p className="text-sm text-gray-600">{job.user.profile.businessPhone}</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Action Buttons */}
            {!isProcessed && (
              <Card>
                <CardHeader>
                  <CardTitle>Your Response</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex">
                      <AlertCircle className="h-5 w-5 text-yellow-400 mr-2" />
                      <div>
                        <p className="text-sm font-medium text-yellow-800">Time Sensitive</p>
                        <p className="text-sm text-yellow-700">Please respond within 20 minutes.</p>
                      </div>
                    </div>
                  </div>

                  <Button 
                    onClick={handleAccept}
                    disabled={actionLoading}
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    {actionLoading ? 'Accepting...' : 'Accept Order'}
                  </Button>

                  <Button 
                    onClick={() => setShowDeclineForm(!showDeclineForm)}
                    disabled={actionLoading}
                    variant="outline"
                    className="w-full border-red-300 text-red-600 hover:bg-red-50"
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Reject Order
                  </Button>

                  {showDeclineForm && (
                    <div className="space-y-4 pt-4 border-t">
                      <div>
                        <label className="text-sm font-medium text-gray-900 mb-2 block">
                          Reason for declining (optional)
                        </label>
                        <Textarea
                          value={declineReason}
                          onChange={(e) => setDeclineReason(e.target.value)}
                          placeholder="Please let us know why you're declining this job offer..."
                          rows={3}
                        />
                      </div>
                      <Button 
                        onClick={handleDecline}
                        disabled={actionLoading}
                        variant="destructive"
                        className="w-full"
                      >
                        {actionLoading ? 'Declining...' : 'Confirm Decline'}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Response Status */}
            {isProcessed && (
              <Card>
                <CardHeader>
                  <CardTitle>Response Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className={`p-4 rounded-lg ${
                    job.status === 'accepted' 
                      ? 'bg-green-50 border border-green-200' 
                      : 'bg-red-50 border border-red-200'
                  }`}>
                    <div className="flex items-center">
                      {job.status === 'accepted' ? (
                        <CheckCircle className="h-5 w-5 text-green-400 mr-2" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-400 mr-2" />
                      )}
                      <p className={`font-medium ${
                        job.status === 'accepted' ? 'text-green-800' : 'text-red-800'
                      }`}>
                        {job.status === 'accepted' ? 'Job Offer Accepted' : 'Job Offer Declined'}
                      </p>
                    </div>
                    <p className={`text-sm mt-1 ${
                      job.status === 'accepted' ? 'text-green-700' : 'text-red-700'
                    }`}>
                      {job.status === 'accepted' 
                        ? 'You will be contacted soon to discuss the project details.'
                        : 'Thank you for your response. We will contact you about future opportunities.'
                      }
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Job Details Modal */}
        <ContractorJobDetailsModal
          open={showDetailsModal}
          onOpenChange={setShowDetailsModal}
          data={job ? {
            id: job.id,
            client: job.client,
            address: job.locationAddress || job.client?.address,
            jobTitle: job.title,
            date: job.scheduledDate ? formatDate(job.scheduledDate) : undefined,
            time: job.scheduledDate ? formatDate(job.scheduledDate) : undefined,
            assignedTech: job.client.name,
            status: job.status,
            tags: (() => {
              // Debug: Log the job data to see what's available
              console.log('🔍 Contractor JobDetails - job data for tags:', job)
              console.log('🔍 Contractor JobDetails - selectedTags:', job.selectedTags)
              console.log('🔍 Contractor JobDetails - selected_tags:', job.selected_tags)
              console.log('🔍 Contractor JobDetails - jobTag:', job.jobTag)
              console.log('🔍 Contractor JobDetails - job_tag:', job.job_tag)
              
              // Use the same logic as admin modal to get tags
              if (Array.isArray(job.selectedTags) && job.selectedTags.length) return job.selectedTags
              if (Array.isArray(job.selected_tags) && job.selected_tags.length) return job.selected_tags
              return job.jobTag ? [job.jobTag] : job.job_tag ? [job.job_tag] : []
            })(),
            notes: job.description,
            invoiceAmount: (() => {
              // Use the same calculation as admin modal for consistency
              const serviceDetails = job.serviceDetails || job.service_details
              const basePrice = serviceDetails?.basePrice || serviceDetails?.base_price || job.basePrice || job.base_price
              
              if (!basePrice) {
                return job.totalAmount ? formatCurrency(job.totalAmount) : undefined
              }
              
              const materialsCost = serviceDetails?.materialsCost || serviceDetails?.materials_cost || 0
              const markup = serviceDetails?.markup || 0
              
              // Calculate total: basePrice + materialsCost + (markup% of basePrice)
              const markupAmount = (basePrice * markup) / 100
              const total = basePrice + materialsCost + markupAmount
              
              return formatCurrency(total)
            })(),
            invoiceBreakdown: (() => {
              // Use the same calculation as admin modal for consistency
              const serviceDetails = job.serviceDetails || job.service_details
              const basePrice = serviceDetails?.basePrice || serviceDetails?.base_price || job.basePrice || job.base_price
              
              if (!basePrice) {
                return undefined
              }
              
              const materialsCost = serviceDetails?.materialsCost || serviceDetails?.materials_cost || 0
              const markup = serviceDetails?.markup || 0
              const markupAmount = (basePrice * markup) / 100
              
              return {
                basePrice: basePrice,
                materialsCost: materialsCost,
                markup: markup,
                markupAmount: markupAmount
              }
            })(),
            technicianActivity: {
              jobStatus: {
                currentStatus: (() => {
                  // Get contractor work status from serviceDetails
                  const contractorWorkStatus = job.serviceDetails?.contractorWorkStatus || job.service_details?.contractorWorkStatus || 'scheduled'
                  
                  // Map backend status to frontend display status
                  const statusMap: { [key: string]: 'Scheduled' | 'On My Way' | 'Job Started' | 'Job Finished' } = {
                    'scheduled': 'Scheduled',
                    'on_my_way': 'On My Way',
                    'job_started': 'Job Started',
                    'job_finished': 'Job Finished'
                  }
                  
                  return statusMap[contractorWorkStatus] || 'Scheduled'
                })(),
                statuses: [
                  { name: 'Scheduled', completed: true },
                  { name: 'On My Way', completed: true },
                  { name: 'Job Started', completed: false },
                  { name: 'Job Finished', completed: false }
                ]
              },
              filesAttached: [],
              jobSummary: {
                timeline: [
                  { time: '1:30 PM', event: 'Departed Home' },
                  { time: '1:55 PM', event: 'Arrived at Job' }
                ],
                totalTime: '1 hr 40 min'
              }
            }
          } : undefined}
          onStatusUpdate={handleStatusUpdate}
          onFileUpload={handleFileUploadForModal}
          onTimelineUpdate={handleTimelineUpdate}
        />
      </div>
    </div>
  )
}
