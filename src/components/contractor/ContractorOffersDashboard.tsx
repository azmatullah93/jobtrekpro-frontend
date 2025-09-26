import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Clock, Calendar, MapPin, RefreshCw, CheckCircle, XCircle } from 'lucide-react'
import { api } from '@/lib/axios'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { formatDistanceToNow } from 'date-fns'

interface ContractorOffer {
  token: string
  status: string
  sentAt: string | null
  expiresAt: string | null
  job: {
    id: string
    title: string
    scheduledDate: string | null
    locationAddress: string | null
  }
}

interface ContractorOffersDashboardProps {
  className?: string
}

const ContractorOfferCard: React.FC<{ 
  offer: ContractorOffer
  onAccept: (token: string) => void
  onDecline: (token: string) => void
}> = ({ offer, onAccept, onDecline }) => {
  const timeRemaining = offer.expiresAt 
    ? Math.max(0, Math.floor((new Date(offer.expiresAt).getTime() - Date.now()) / 1000))
    : null

  const isExpired = timeRemaining !== null && timeRemaining <= 0
  const canRespond = offer.status === 'sent' && !isExpired

  const jobDate = offer.job.scheduledDate 
    ? new Date(offer.job.scheduledDate).toLocaleDateString()
    : 'Not scheduled'

  const getStatusBadge = () => {
    if (isExpired) {
      return <Badge variant="destructive" className="bg-red-100 text-red-800">Expired</Badge>
    }
    if (offer.status === 'sent') {
      return <Badge variant="default" className="bg-blue-100 text-blue-800">Active</Badge>
    }
    if (offer.status === 'accepted') {
      return <Badge variant="default" className="bg-green-100 text-green-800">Accepted</Badge>
    }
    if (offer.status === 'declined') {
      return <Badge variant="destructive" className="bg-red-100 text-red-800">Declined</Badge>
    }
    return <Badge variant="secondary">{offer.status}</Badge>
  }

  const formatTimeRemaining = (seconds: number) => {
    if (seconds <= 0) return 'Expired'
    
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    
    if (minutes > 0) {
      return `${minutes}m ${remainingSeconds}s remaining`
    }
    
    return `${remainingSeconds}s remaining`
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{offer.job.title}</CardTitle>
          {getStatusBadge()}
        </div>
        <CardDescription>
          Job offer from client
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-3 text-sm">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-gray-500" />
            <span className="font-medium">Scheduled:</span>
            <span>{jobDate}</span>
          </div>
          
          {offer.job.locationAddress && (
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-gray-500 mt-0.5" />
              <span className="font-medium">Location:</span>
              <span className="text-gray-600">{offer.job.locationAddress}</span>
            </div>
          )}
          
          {timeRemaining !== null && (
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-gray-500" />
              <span className="font-medium">Time remaining:</span>
              <span className={isExpired ? 'text-red-600 font-medium' : 'text-orange-600 font-medium'}>
                {formatTimeRemaining(timeRemaining)}
              </span>
            </div>
          )}
        </div>

        {offer.sentAt && (
          <div className="text-xs text-gray-500 pt-2 border-t">
            Received {formatDistanceToNow(new Date(offer.sentAt), { addSuffix: true })}
          </div>
        )}

        {canRespond && (
          <div className="flex gap-2 pt-2">
            <Button 
              onClick={() => onAccept(offer.token)} 
              size="sm" 
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Accept
            </Button>
            <Button 
              onClick={() => onDecline(offer.token)} 
              size="sm" 
              variant="destructive"
              className="flex-1"
            >
              <XCircle className="h-4 w-4 mr-2" />
              Decline
            </Button>
          </div>
        )}

        {isExpired && offer.status === 'sent' && (
          <div className="text-center py-2">
            <p className="text-sm text-red-600 font-medium">This offer has expired</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

const LoadingSkeleton: React.FC = () => (
  <div className="space-y-4">
    {[1, 2].map((i) => (
      <Card key={i}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-6 w-16" />
          </div>
          <Skeleton className="h-4 w-32" />
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <div className="flex gap-2 pt-2">
              <Skeleton className="h-8 flex-1" />
              <Skeleton className="h-8 flex-1" />
            </div>
          </div>
        </CardContent>
      </Card>
    ))}
  </div>
)

export const ContractorOffersDashboard: React.FC<ContractorOffersDashboardProps> = ({ className }) => {
  const queryClient = useQueryClient()

  const { data: offers = [], isLoading, error, refetch } = useQuery({
    queryKey: ['contractor-offers'],
    queryFn: async () => {
      const response = await api.get('/jobs/offers/my-pending')
      return response.data.data || []
    },
    refetchInterval: 5000, // Poll every 5 seconds
    refetchIntervalInBackground: true,
  })

  const acceptMutation = useMutation({
    mutationFn: async (token: string) => {
      const response = await api.post(`/jobs/offers/${token}/accept`)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contractor-offers'] })
      queryClient.invalidateQueries({ queryKey: ['contractor-jobs'] })
    },
  })

  const declineMutation = useMutation({
    mutationFn: async (token: string) => {
      const response = await api.post(`/jobs/offers/${token}/decline`)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contractor-offers'] })
    },
  })

  const handleAccept = (token: string) => {
    acceptMutation.mutate(token)
  }

  const handleDecline = (token: string) => {
    declineMutation.mutate(token)
  }

  const activeOffers = offers.filter((offer: ContractorOffer) => 
    offer.status === 'sent' && 
    (!offer.expiresAt || new Date(offer.expiresAt) > new Date())
  )

  if (error) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-red-600">Error Loading Offers</CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertDescription>
              Failed to load job offers. Please try again.
            </AlertDescription>
          </Alert>
          <Button onClick={() => refetch()} className="mt-4" variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                Job Offers
                {isLoading && <RefreshCw className="h-4 w-4 animate-spin" />}
              </CardTitle>
              <CardDescription>
                New job opportunities sent to you
              </CardDescription>
            </div>
            <Button onClick={() => refetch()} variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <LoadingSkeleton />
          ) : activeOffers.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-gray-500 mb-4">
                <MapPin className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No pending offers</p>
                <p className="text-sm">You'll see new job opportunities here</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid gap-4">
                {activeOffers.map((offer: ContractorOffer) => (
                  <ContractorOfferCard 
                    key={offer.token} 
                    offer={offer}
                    onAccept={handleAccept}
                    onDecline={handleDecline}
                  />
                ))}
              </div>
              
              <div className="text-xs text-gray-500 text-center pt-4 border-t">
                Auto-refreshing every 5 seconds • {activeOffers.length} pending offer{activeOffers.length !== 1 ? 's' : ''}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default ContractorOffersDashboard
