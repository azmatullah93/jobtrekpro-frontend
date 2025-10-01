import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calendar, MapPin, User, CheckCircle, XCircle, Loader2, Eye } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import api from '@/lib/axios'
import { ContractorJobDetailsModal } from '@/components/job'

const JobRequest: React.FC = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const params = new URLSearchParams(location.search)
  const token = params.get('token')
  const [job, setJob] = useState<any | null>(null)
  const [jobs, setJobs] = useState<Array<{
    id: string
    title: string
    description: string
    status: string
    scheduledDate?: string
    locationAddress?: string
    totalAmount?: number
    client: { name: string; email: string; phone: string }
    businessName: string
    isAssigned: boolean
    offers?: Array<{ 
      token: string; 
      status: string; 
      sentAt?: string; 
      expiresAt?: string; 
      respondedAt?: string 
    }>
  }>>([])
  const [loading, setLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [nowTs, setNowTs] = useState<number>(Date.now())
  const [selectedJob, setSelectedJob] = useState<any | null>(null)
  const [showJobModal, setShowJobModal] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        setError(null)
        if (token) {
          const res = await api.get(`/jobs/offers/${token}/details`)
          if (res.data?.success) {
            const jobData = res.data.data
            // Map service_details to serviceDetails for frontend compatibility
            setJob({
              ...jobData,
              serviceDetails: jobData.service_details ? {
                ...jobData.service_details,
                // Map contractor work status from snake_case to title case
                contractorWorkStatus: jobData.service_details.contractorWorkStatus ? 
                  jobData.service_details.contractorWorkStatus
                    .split('_')
                    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(' ') : jobData.service_details.contractorWorkStatus
              } : jobData.serviceDetails
            })
          } else setError('Offer not found or expired')
        } else {
          // No token: show all contractor jobs (pending and approved)
          const res = await api.get('/jobs/contractor/jobs')
          if (res.data?.success) {
            const jobsData = res.data.data || []
            console.log('🔍 Raw jobs data from backend:', jobsData)
            console.log('🔍 First job service_details:', jobsData[0]?.service_details)
            console.log('🔍 First job contractorWorkStatus:', jobsData[0]?.service_details?.contractorWorkStatus)
            // Ensure each job has an offers array
            const jobsWithOffers = jobsData.map(job => {
              console.log('🔍 Processing job:', job.id, 'service_details:', job.service_details)
              console.log('🔍 Job service_details.contractorWorkStatus:', job.service_details?.contractorWorkStatus)
              return {
              ...job,
              offers: job.offers || [],
              // Map service_details to serviceDetails for frontend compatibility
              serviceDetails: job.service_details ? {
                ...job.service_details,
                // Map contractor work status from snake_case to title case
                contractorWorkStatus: job.service_details.contractorWorkStatus ? 
                  job.service_details.contractorWorkStatus
                    .split('_')
                    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(' ') : job.service_details.contractorWorkStatus
              } : job.serviceDetails
            }
            })
            console.log('🔍 Mapped jobs with serviceDetails:', jobsWithOffers)
            setJobs(jobsWithOffers)
          }
        }
      } catch (e: any) {
        setError(e.response?.data?.message || 'Failed to load jobs')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [token])

  // Tick every second to update countdowns
  useEffect(() => {
    const id = setInterval(() => setNowTs(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  const formatDate = (dateString?: string) => {
    if (!dateString) return '—'
    try {
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
      }).format(new Date(dateString))
    } catch {
      return dateString
    }
  }

  const handleAccept = async () => {
    if (!token) return
    try {
      setActionLoading(true)
      setError(null)
      const res = await api.post(`/jobs/offers/${token}/accept`)
      if (res.data?.success) {
        setSuccess('Order accepted. Redirecting to job request page...')
        // Redirect to job request page after 2 seconds
        setTimeout(() => {
          navigate('/contractor/job-request')
        }, 2000)
      }
    } catch (e: any) {
      setError(e.response?.data?.message || 'Failed to accept order')
    } finally {
      setActionLoading(false)
    }
  }

  const handleReject = async () => {
    if (!token) return
    try {
      setActionLoading(true)
      setError(null)
      const res = await api.post(`/jobs/offers/${token}/decline`, {})
      if (res.data?.success) {
        setSuccess('Order rejected. Redirecting to job request page...')
        // Redirect to job request page after 2 seconds
        setTimeout(() => {
          navigate('/contractor/job-request')
        }, 2000)
      }
    } catch (e: any) {
      setError(e.response?.data?.message || 'Failed to reject order')
    } finally {
      setActionLoading(false)
    }
  }

  const getRemainingMs = (expiresAt?: string) => {
    if (!expiresAt) return null
    try {
      const diff = new Date(expiresAt).getTime() - nowTs
      return diff
    } catch {
      return null
    }
  }

  const formatRemaining = (ms?: number | null) => {
    if (ms === null || ms === undefined) return '—'
    if (ms <= 0) return 'Expired'
    const totalSeconds = Math.floor(ms / 1000)
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    if (hours > 0) return `${hours}h ${mins}m ${seconds.toString().padStart(2, '0')}s`
    return `${mins}m ${seconds.toString().padStart(2, '0')}s`
  }

  const handleViewJob = (job: any) => {
    setSelectedJob(job)
    setShowJobModal(true)
  }

  const handleStatusUpdate = async (contractorWorkStatus: string) => {
    try {
      if (!selectedJob?.id) {
        console.error('No job selected for status update')
        return
      }
      
      console.log('Updating contractor work status to:', contractorWorkStatus)
      
      const currentTime = new Date()
      const timeString = currentTime.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      })
      const dateString = currentTime.toLocaleDateString('en-US', {
        month: '2-digit',
        day: '2-digit',
        year: 'numeric'
      })
      const fullTimestamp = `${dateString}, ${timeString}`
      
      // Create timeline event based on status
      let timelineEvent = ''
      switch (contractorWorkStatus) {
        case 'On My Way':
          timelineEvent = 'Departed for job location'
          break
        case 'Job Started':
          timelineEvent = 'Arrived and started work'
          break
        case 'Job Finished':
          timelineEvent = 'Completed work'
          break
        default:
          timelineEvent = `Status updated to ${contractorWorkStatus}`
      }
      
      // Convert frontend status to backend format (title case to snake_case)
      const backendStatus = contractorWorkStatus
        .toLowerCase()
        .replace(/\s+/g, '_')
      
      // Update contractor work status in service_details field (not main job status)
      const response = await api.put(`/jobs/${selectedJob.id}`, { 
        serviceDetails: {
          ...selectedJob.serviceDetails,
          contractorWorkStatus: backendStatus,
          contractorStatusUpdatedAt: currentTime.toISOString(),
          // Add timeline event to job summary
          jobSummary: {
            ...selectedJob.serviceDetails?.jobSummary,
            timeline: [
              ...(selectedJob.serviceDetails?.jobSummary?.timeline || []),
              { time: fullTimestamp, event: timelineEvent }
            ]
          }
        }
      })
      
      if (response.data?.success) {
        console.log('Contractor work status updated successfully:', contractorWorkStatus)
        
        // Update the job in the local state with new service details
        const updatedJob = {
          ...selectedJob,
          serviceDetails: {
            ...selectedJob.serviceDetails,
            contractorWorkStatus: backendStatus,
            contractorStatusUpdatedAt: currentTime.toISOString(),
            jobSummary: {
              ...selectedJob.serviceDetails?.jobSummary,
              timeline: [
                ...(selectedJob.serviceDetails?.jobSummary?.timeline || []),
                { time: timeString, event: timelineEvent }
              ]
            }
          }
        }
        
        setJobs(prevJobs => 
          prevJobs.map(job => 
            job.id === selectedJob.id 
              ? updatedJob
              : job
          )
        )
        
        // Update selected job
        setSelectedJob(updatedJob)
        
        // Refresh the jobs list to get the latest data from backend
        try {
          const refreshRes = await api.get('/jobs/contractor/jobs')
          if (refreshRes.data?.success) {
            const jobsData = refreshRes.data.data || []
            const jobsWithOffers = jobsData.map(job => ({
              ...job,
              offers: job.offers || [],
              // Map service_details to serviceDetails for frontend compatibility
              serviceDetails: job.service_details ? {
                ...job.service_details,
                // Map contractor work status from snake_case to title case
                contractorWorkStatus: job.service_details.contractorWorkStatus ? 
                  job.service_details.contractorWorkStatus
                    .split('_')
                    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(' ') : job.service_details.contractorWorkStatus
              } : job.serviceDetails
            }))
            setJobs(jobsWithOffers)
            console.log('🔍 Jobs list refreshed after status update')
            console.log('🔍 Refreshed jobs data:', jobsWithOffers)
          }
        } catch (refreshError) {
          console.error('Failed to refresh jobs list:', refreshError)
        }
        
        // Send email notification to client
        try {
          await api.post(`/jobs/${selectedJob.id}/notify-status-change`, {
            status: contractorWorkStatus,
            timestamp: currentTime.toISOString(),
            message: `Job status updated to: ${contractorWorkStatus}`
          })
          console.log('Status change notification sent to client')
        } catch (emailError) {
          console.error('Failed to send status notification:', emailError)
          // Don't throw error for email failure, status update was successful
        }
      } else {
        throw new Error('Failed to update contractor work status')
      }
    } catch (error) {
      console.error('Error updating status:', error)
      throw error // Re-throw to let the modal handle the error
    }
  }

  const handleFileUpload = async (files: File[]) => {
    try {
      if (!selectedJob?.id) {
        console.error('No job selected for file upload')
        return
      }
      
      console.log('Uploading files:', files)
      
      const formData = new FormData()
      files.forEach(file => {
        formData.append('files', file)
      })
      formData.append('jobId', selectedJob.id)
      formData.append('uploadedAt', new Date().toISOString())
      
      // Make API call to upload files
      const response = await api.post(`/jobs/${selectedJob.id}/files`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      
      if (response.data?.success) {
        console.log('Files uploaded successfully:', files.length)
        
        // Update the job with new files info
        const uploadedFiles = response.data.data?.files || []
        setSelectedJob(prev => prev ? { 
          ...prev, 
          files: [...(prev.files || []), ...uploadedFiles]
        } : null)
      } else {
        throw new Error('Failed to upload files')
      }
    } catch (error) {
      console.error('Error uploading files:', error)
      throw error // Re-throw to let the modal handle the error
    }
  }

  const handleTimelineUpdate = async (event: { time: string; event: string }) => {
    try {
      if (!selectedJob?.id) {
        console.error('No job selected for timeline update')
        return
      }
      
      console.log('Adding timeline event:', event)
      
      // Make API call to add timeline event
      const response = await api.post(`/jobs/${selectedJob.id}/timeline`, {
        ...event,
        jobId: selectedJob.id,
        createdAt: new Date().toISOString()
      })
      
      if (response.data?.success) {
        console.log('Timeline event added successfully')
        
        // Update the job with new timeline event
        const newEvent = response.data.data
        setSelectedJob(prev => prev ? { 
          ...prev, 
          timeline: [...(prev.timeline || []), newEvent]
        } : null)
      } else {
        throw new Error('Failed to add timeline event')
      }
    } catch (error) {
      console.error('Error adding timeline event:', error)
      throw error // Re-throw to let the modal handle the error
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Job Request</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{token ? 'You are next on the priority list for:' : 'Your Jobs'}</CardTitle>
          <CardDescription>
            {token ? 'Review the details and respond within 30 minutes.' : 'View all your jobs - both pending approval and scheduled jobs with offers.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-gray-500"><Loader2 className="h-4 w-4 animate-spin" /> Loading...</div>
            </div>
          ) : error ? (
            <div className="text-sm text-red-600">{error}</div>
          ) : token ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-gray-400" />
                <p className="text-sm"><span className="font-medium">Job:</span> {job?.title || '-'}</p>
              </div>
              {(job?.scheduledDate || job?.sentAt || job?.expiresAt) && (
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <div className="text-xs">
                    {job?.scheduledDate && (
                      <p className="text-sm"><span className="font-medium">Scheduled:</span> {formatDate(job?.scheduledDate)}</p>
                    )}
                    {job?.sentAt && (
                      <p><span className="font-medium">Sent:</span> {formatDate(job?.sentAt)}</p>
                    )}
                    {job?.expiresAt && (
                      <p>
                        <span className="font-medium">Expires:</span> {formatDate(job?.expiresAt)}
                        <span className="ml-2 text-[11px] text-gray-500">(
                          {formatRemaining(getRemainingMs(job?.expiresAt))} remaining
                        )</span>
                      </p>
                    )}
                  </div>
                </div>
              )}
              {job?.locationAddress && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gray-400" />
                  <p className="text-sm"><span className="font-medium">Address:</span> {job?.locationAddress}</p>
                </div>
              )}
              {success && (
                <div className="text-green-700 text-sm">{success}</div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {!jobs || jobs.length === 0 ? (
                <p className="text-sm text-gray-600">No jobs available.</p>
              ) : (
                <div className="space-y-4">
                  {jobs.map((job) => (
                    <div key={job.id} className="border rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="text-lg font-medium">{job.title}</div>
                        <div className="flex gap-2">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            job.status === 'pending' 
                              ? 'bg-yellow-100 text-yellow-800' 
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {job.status === 'pending' ? 'Pending Approval' : 'Scheduled'}
                          </span>
                          {job.isAssigned && (
                            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              You're Assigned
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div className="text-sm text-gray-600 mb-3">
                        <div><strong>Client:</strong> {job.client.name}</div>
                        <div><strong>Address:</strong> {job.locationAddress || '—'}</div>
                        <div><strong>Date:</strong> {job.scheduledDate ? formatDate(job.scheduledDate) : '—'}</div>
                        {job.totalAmount && <div><strong>Amount:</strong> ${job.totalAmount}</div>}
                      </div>

                      {job.isAssigned ? (
                        <div className="space-y-2">
                          <div className="text-sm font-medium text-gray-700">Assignment Status:</div>
                          <div className="flex items-center justify-between p-3 bg-green-50 rounded border border-green-200">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                  You're Assigned
                                </span>
                              </div>
                              <div className="text-xs text-gray-600">
                                You have been assigned to this job and can start working.
                              </div>
                            </div>
                            <Button size="sm" variant="outline" onClick={() => handleViewJob(job)}>
                              <Eye size={14} className="mr-1" />
                              View Job
                            </Button>
                          </div>
                        </div>
                      ) : job.offers && job.offers.length > 0 ? (
                        <div className="space-y-2">
                          <div className="text-sm font-medium text-gray-700">Job Request:</div>
                          {(() => {
                            const activeOffer = job.offers.find(offer => 
                              offer.status === 'sent' && getRemainingMs(offer.expiresAt) > 0
                            )
                            const requestCount = job.offers.filter(offer => 
                              offer.status === 'sent' || offer.status === 'expired'
                            ).length
                            
                            return activeOffer ? (
                              <div className="flex items-center justify-between p-3 bg-green-50 rounded border border-green-200">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                      Active Request
                                    </span>
                                    {requestCount > 1 && (
                                      <span className="text-xs text-gray-500">
                                        (Request #{requestCount})
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    <span>Sent: {formatDate(activeOffer.sentAt)}</span>
                                    <span className="ml-2">
                                      Expires: {formatDate(activeOffer.expiresAt)} 
                                      <span className="ml-1 text-red-600 font-medium">
                                        ({formatRemaining(getRemainingMs(activeOffer.expiresAt))} remaining)
                                      </span>
                                    </span>
                                  </div>
                                </div>
                                <div className="flex gap-2">
                                  <Button 
                                    size="sm" 
                                    onClick={() => {
                                      const url = new URL(window.location.href)
                                      url.searchParams.set('token', activeOffer.token)
                                      window.location.href = url.toString()
                                    }}
                                    className="bg-green-600 hover:bg-green-700 text-white"
                                  >
                                    Accept
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline" 
                                    onClick={() => {
                                      const url = new URL(window.location.href)
                                      url.searchParams.set('token', activeOffer.token)
                                      url.searchParams.set('action', 'decline')
                                      window.location.href = url.toString()
                                    }}
                                    className="border-red-300 text-red-600 hover:bg-red-50"
                                  >
                                    Decline
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <div className="p-3 bg-gray-50 rounded border">
                                <div className="text-sm text-gray-600">
                                  No active requests. Total requests sent: {requestCount}
                                </div>
                              </div>
                            )
                          })()}
                        </div>
                      ) : (
                        <div className="text-sm text-gray-500 italic">
                          No offers sent yet - waiting for client approval
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {token && (
            <div className="space-y-4">
              {/* Show offer status if already responded */}
              {job?.offerStatus && job.offerStatus !== 'sent' && (
                <div className="flex items-center justify-center p-4 bg-gray-50 rounded-lg border">
                  <div className="text-center">
                    <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium mb-2 ${
                      job.offerStatus === 'accepted' 
                        ? 'bg-green-100 text-green-800'
                        : job.offerStatus === 'declined'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {job.offerStatus === 'accepted' ? '✓ Accepted' : 
                       job.offerStatus === 'declined' ? '✗ Declined' : 
                       job.offerStatus}
                    </div>
                    <p className="text-sm text-gray-600">
                      {job.offerStatus === 'accepted' 
                        ? 'You have accepted this job offer.' 
                        : job.offerStatus === 'declined'
                        ? 'You have declined this job offer.'
                        : job.offerStatus === 'expired' || job.isExpired
                        ? 'This offer has expired and is no longer available.'
                        : 'This offer has been processed.'}
                    </p>
                  </div>
                </div>
              )}
              
              {/* Show Accept/Reject buttons only for active offers */}
              {job?.canRespond && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <Button onClick={handleAccept} disabled={actionLoading || !token} className="w-full bg-green-600 hover:bg-green-700">
                    <CheckCircle className="h-4 w-4 mr-2" />
                    {actionLoading ? 'Processing...' : 'Accept'}
                  </Button>
                  <Button onClick={handleReject} disabled={actionLoading || !token} variant="outline" className="w-full border-red-300 text-red-600 hover:bg-red-50">
                    <XCircle className="h-4 w-4 mr-2" />
                    Reject
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Job Details Modal */}
      <ContractorJobDetailsModal
        open={showJobModal}
        onOpenChange={setShowJobModal}
        data={selectedJob ? {
          id: selectedJob.id,
          client: selectedJob.client,
          address: selectedJob.locationAddress || selectedJob.client?.address,
          jobTitle: selectedJob.title,
          date: selectedJob.scheduledDate ? formatDate(selectedJob.scheduledDate) : undefined,
          time: selectedJob.scheduledDate ? formatDate(selectedJob.scheduledDate) : undefined,
          assignedTech: selectedJob.client?.name,
          status: selectedJob.status,
          tags: selectedJob.priority ? [selectedJob.priority] : [],
          notes: selectedJob.description,
          invoiceAmount: (() => {
            // Use the same calculation as admin modal for consistency
            const serviceDetails = selectedJob.serviceDetails || selectedJob.service_details
            const basePrice = serviceDetails?.basePrice || serviceDetails?.base_price || selectedJob.basePrice || selectedJob.base_price
            
            if (!basePrice) {
              return selectedJob.totalAmount ? `$${selectedJob.totalAmount}` : undefined
            }
            
            const materialsCost = serviceDetails?.materialsCost || serviceDetails?.materials_cost || 0
            const markup = serviceDetails?.markup || 0
            
            // Calculate total: basePrice + materialsCost + (markup% of basePrice)
            const markupAmount = (basePrice * markup) / 100
            const total = basePrice + materialsCost + markupAmount
            
            return `$${total.toFixed(2)}`
          })(),
          invoiceBreakdown: (() => {
            // Use the same calculation as admin modal for consistency
            const serviceDetails = selectedJob.serviceDetails || selectedJob.service_details
            const basePrice = serviceDetails?.basePrice || serviceDetails?.base_price || selectedJob.basePrice || selectedJob.base_price
            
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
                const rawStatus = selectedJob.serviceDetails?.contractorWorkStatus || selectedJob.service_details?.contractorWorkStatus || 'Scheduled'
                console.log('🔍 Raw status from backend:', rawStatus)
                
                // Convert snake_case to title case
                const convertedStatus = rawStatus === 'on_my_way' ? 'On My Way' :
                                     rawStatus === 'job_started' ? 'Job Started' :
                                     rawStatus === 'job_finished' ? 'Job Finished' :
                                     rawStatus === 'scheduled' ? 'Scheduled' :
                                     rawStatus
                
                console.log('🔍 Converted status for modal:', convertedStatus)
                console.log('🔍 Selected job data:', selectedJob)
                return convertedStatus
              })(),
              statuses: (() => {
                const rawStatus = selectedJob.serviceDetails?.contractorWorkStatus || selectedJob.service_details?.contractorWorkStatus || 'scheduled'
                return [
                  { name: 'Scheduled', completed: true },
                  { name: 'On My Way', completed: rawStatus !== 'scheduled' },
                  { name: 'Job Started', completed: rawStatus === 'job_started' || rawStatus === 'job_finished' },
                  { name: 'Job Finished', completed: rawStatus === 'job_finished' }
                ]
              })()
            },
            filesAttached: [],
            jobSummary: {
              timeline: selectedJob.serviceDetails?.jobSummary?.timeline || 
                       selectedJob.service_details?.jobSummary?.timeline || 
                       [
                         { time: '1:30 PM', event: 'Departed Home' },
                         { time: '1:55 PM', event: 'Arrived at Job' }
                       ],
              totalTime: selectedJob.serviceDetails?.jobSummary?.totalTime || 
                        selectedJob.service_details?.jobSummary?.totalTime || 
                        '1 hr 40 min'
            }
          }
        } : undefined}
        onStatusUpdate={handleStatusUpdate}
        onFileUpload={handleFileUpload}
        onTimelineUpdate={handleTimelineUpdate}
      />
    </div>
  )
}

export default JobRequest


