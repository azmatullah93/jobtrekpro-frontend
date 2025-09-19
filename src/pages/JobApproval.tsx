import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { CheckCircle, XCircle, Clock, MapPin, Calendar, DollarSign, User, Phone, Mail } from 'lucide-react'
import api from '@/lib/axios'

interface JobData {
  id: string
  title: string
  description?: string
  scheduledDate?: string
  totalAmount?: number
  locationAddress?: string
  status: string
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

export default function JobApproval() {
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()
  const [job, setJob] = useState<JobData | null>(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [declineReason, setDeclineReason] = useState('')
  const [showDeclineForm, setShowDeclineForm] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (token) {
      fetchJob()
    }
  }, [token])

  const fetchJob = async () => {
    try {
      setLoading(true)
      const response = await api.get(`/jobs/approval/${token}`)
      if (response.data?.success) {
        setJob(response.data.data)
      } else {
        setError('Job not found or approval link has expired')
      }
    } catch (err: any) {
      console.error('Error fetching job:', err)
      setError(err.response?.data?.message || 'Failed to load job details')
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async () => {
    if (!token) return

    try {
      setActionLoading(true)
      const response = await api.post(`/jobs/approval/${token}/approve`)
      if (response.data?.success) {
        setSuccess('Job approved successfully! You will receive a confirmation email shortly.')
        setJob(prev => prev ? { ...prev, status: 'scheduled' } : null)
      }
    } catch (err: any) {
      console.error('Error approving job:', err)
      setError(err.response?.data?.message || 'Failed to approve job')
    } finally {
      setActionLoading(false)
    }
  }

  const handleDecline = async () => {
    if (!token) return

    try {
      setActionLoading(true)
      const response = await api.post(`/jobs/approval/${token}/decline`, {
        reason: declineReason
      })
      if (response.data?.success) {
        setSuccess('Job declined. Thank you for your feedback.')
        setJob(prev => prev ? { ...prev, status: 'cancelled' } : null)
        setShowDeclineForm(false)
      }
    } catch (err: any) {
      console.error('Error declining job:', err)
      setError(err.response?.data?.message || 'Failed to decline job')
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
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Job Not Found</h2>
              <p className="text-gray-600 mb-4">{error || 'The job you are looking for could not be found.'}</p>
              <p className="text-sm text-gray-500">
                This could be because:
              </p>
              <ul className="text-sm text-gray-500 text-left mt-2">
                <li>• The approval link has expired</li>
                <li>• The job has already been processed</li>
                <li>• The link is invalid</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const isProcessed = job.status !== 'pending'

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {isProcessed ? 'Job Status' : 'Job Estimate Approval'}
          </h1>
          <p className="text-gray-600">
            {isProcessed 
              ? 'This job has already been processed.' 
              : 'Please review the job details below and approve or decline this estimate.'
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
                      variant={job.status === 'pending' ? 'secondary' : job.status === 'scheduled' ? 'default' : 'destructive'}
                    >
                      {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                    </Badge>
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
                  <CardTitle>Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button 
                    onClick={handleApprove}
                    disabled={actionLoading}
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    {actionLoading ? 'Approving...' : 'Approve Job'}
                  </Button>

                  <Button 
                    onClick={() => setShowDeclineForm(!showDeclineForm)}
                    disabled={actionLoading}
                    variant="outline"
                    className="w-full border-red-300 text-red-600 hover:bg-red-50"
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Decline Job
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
                          placeholder="Please let us know why you're declining this job..."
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

            {/* Terms & Conditions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Terms & Conditions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xs text-gray-600 space-y-2">
                  <p>• Deposit of 20% is due upon booking and remaining balance is due upon completion.</p>
                  <p>• Deposits are non-refundable.</p>
                  <p>• Re-scheduling is free at no extra cost if done 24 hours before the job.</p>
                  <p>• Any same day reschedules will incur a $25 rescheduling fee.</p>
                  <p>• Upon approving this job, you agree to the above terms and conditions.</p>
                  <p>• Pricing subject to change for any additional requirements.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
