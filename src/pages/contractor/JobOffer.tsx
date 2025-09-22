import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calendar, MapPin, User } from 'lucide-react'
import api from '@/lib/axios'

interface JobPreview {
  title: string
  scheduledDate?: string
  locationAddress?: string
  client?: {
    name?: string
  }
}

export default function ContractorJobOfferLanding() {
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()
  const [job, setJob] = useState<JobPreview | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      if (!token) return
      try {
        setLoading(true)
        const res = await api.get(`/jobs/offers/${token}/details`)
        if (res.data?.success) {
          setJob(res.data.data)
        }
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [token])

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-'
    try {
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric', month: 'numeric', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
      }).format(new Date(dateString))
    } catch {
      return dateString
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card>
          <CardHeader>
            <CardTitle>You are next on the priority list for:</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? (
              <div className="space-y-2">
                <div className="h-5 w-48 bg-gray-200 rounded animate-pulse" />
                <div className="h-5 w-64 bg-gray-200 rounded animate-pulse" />
                <div className="h-5 w-72 bg-gray-200 rounded animate-pulse" />
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-gray-400" />
                  <p className="text-sm"><span className="font-medium">Job:</span> {job?.title || '-'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <p className="text-sm"><span className="font-medium">Date:</span> {formatDate(job?.scheduledDate)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gray-400" />
                  <p className="text-sm"><span className="font-medium">Address:</span> {job?.locationAddress || '-'}</p>
                </div>
                <p className="text-sm text-gray-600">Please respond within 30 minutes.</p>
              </div>
            )}

            <div className="pt-4">
              <Button onClick={() => navigate(`/job-offer/${token}`)} className="w-full">
                View Details
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}


