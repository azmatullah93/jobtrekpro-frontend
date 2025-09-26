import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Clock, User, Calendar, MapPin, RefreshCw, Mail, BarChart3 } from 'lucide-react'
import { useActiveOffers, ActiveOffer } from '@/hooks/useActiveOffers'
import { formatDistanceToNow } from 'date-fns'
import { api } from '@/lib/axios'
import { toast } from 'sonner'

interface ActiveOffersDashboardProps {
  className?: string
}

const OfferStatusBadge: React.FC<{ status: ActiveOffer['status'] }> = ({ status }) => {
  const getStatusConfig = (status: ActiveOffer['status']) => {
    switch (status) {
      case 'sent':
        return { label: 'Sent', variant: 'default' as const, className: 'bg-blue-100 text-blue-800' }
      case 'pending':
        return { label: 'Pending', variant: 'secondary' as const, className: 'bg-yellow-100 text-yellow-800' }
      case 'expired':
        return { label: 'Expired', variant: 'destructive' as const, className: 'bg-red-100 text-red-800' }
      case 'declined':
        return { label: 'Declined', variant: 'destructive' as const, className: 'bg-red-100 text-red-800' }
      case 'accepted':
        return { label: 'Accepted', variant: 'default' as const, className: 'bg-green-100 text-green-800' }
      default:
        return { label: status, variant: 'secondary' as const, className: 'bg-gray-100 text-gray-800' }
    }
  }

  const config = getStatusConfig(status)
  
  return (
    <Badge variant={config.variant} className={config.className}>
      {config.label}
    </Badge>
  )
}

const TimeRemainingDisplay: React.FC<{ timeRemaining: number | null }> = ({ timeRemaining }) => {
  if (timeRemaining === null) {
    return <span className="text-gray-500">No time limit</span>
  }

  if (timeRemaining <= 0) {
    return <span className="text-red-600 font-medium">Expired</span>
  }

  const minutes = Math.floor(timeRemaining / 60)
  const seconds = timeRemaining % 60

  if (minutes > 0) {
    return (
      <span className="text-orange-600 font-medium">
        {minutes}m {seconds}s remaining
      </span>
    )
  }

  return (
    <span className="text-red-600 font-medium">
      {seconds}s remaining
    </span>
  )
}

const OfferCard: React.FC<{ 
  offer: ActiveOffer
  onResendEmail: (offerId: string) => void
  isResending: boolean
  sendCount?: number
}> = ({ offer, onResendEmail, isResending, sendCount = 1 }) => {
  const contractorName = [offer.contractor.firstName, offer.contractor.lastName]
    .filter(Boolean)
    .join(' ') || 'Unknown Contractor'

  const jobDate = offer.job.scheduledDate 
    ? new Date(offer.job.scheduledDate).toLocaleDateString()
    : 'Not scheduled'

  const handleResendEmail = () => {
    onResendEmail(offer.id)
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{offer.job.title}</CardTitle>
          <div className="flex items-center gap-2">
            <OfferStatusBadge status={offer.status} />
            <Badge variant="outline">Rank #{offer.rank}</Badge>
          </div>
        </div>
        <CardDescription>
          Sent to {contractorName} ({sendCount} time{sendCount !== 1 ? 's' : ''})
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-gray-500" />
            <span>{jobDate}</span>
          </div>
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-gray-500" />
            <span className="truncate">{contractorName}</span>
          </div>
        </div>
        
        {offer.contractor.email && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span className="font-medium">Email:</span>
            <span className="truncate">{offer.contractor.email}</span>
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t">
          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 text-gray-500" />
            <TimeRemainingDisplay timeRemaining={offer.timeRemaining} />
          </div>
          
          {offer.sentAt && (
            <span className="text-xs text-gray-500">
              Sent {formatDistanceToNow(new Date(offer.sentAt), { addSuffix: true })}
            </span>
          )}
        </div>

        <div className="pt-2">
          <Button
            onClick={handleResendEmail}
            disabled={isResending}
            size="sm"
            variant="outline"
            className="w-full"
          >
            {isResending ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Resending...
              </>
            ) : (
              <>
                <Mail className="h-4 w-4 mr-2" />
                Resend Email
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

const LoadingSkeleton: React.FC = () => (
  <div className="space-y-4">
    {[1, 2, 3].map((i) => (
      <Card key={i}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-48" />
            <div className="flex gap-2">
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-6 w-20" />
            </div>
          </div>
          <Skeleton className="h-4 w-32" />
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-28" />
            </div>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-32" />
          </div>
        </CardContent>
      </Card>
    ))}
  </div>
)

export const ActiveOffersDashboard: React.FC<ActiveOffersDashboardProps> = ({ className }) => {
  const { activeOffers, isLoading, error, refreshOffers, lastUpdated } = useActiveOffers()
  const [isResending, setIsResending] = React.useState<string | null>(null)


  const handleResendEmail = async (offerId: string) => {
    setIsResending(offerId)
    try {
      await api.post(`/jobs/offers/${offerId}/resend-email`)
      toast.success('Email resent successfully')
      refreshOffers() // Refresh the offers to update timestamps
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to resend email')
    } finally {
      setIsResending(null)
    }
  }

  if (error) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-red-600">Error Loading Offers</CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          <Button onClick={refreshOffers} className="mt-4" variant="outline">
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
                <BarChart3 className="h-5 w-5" />
                Job Request Dashboard
                {isLoading && <RefreshCw className="h-4 w-4 animate-spin" />}
              </CardTitle>
              <CardDescription>
                Real-time tracking of job offers sent to contractors
                {lastUpdated && (
                  <span className="ml-2 text-xs">
                    (Last updated: {formatDistanceToNow(lastUpdated, { addSuffix: true })})
                  </span>
                )}
              </CardDescription>
            </div>
            <Button onClick={refreshOffers} variant="outline" size="sm">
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
                <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p className="text-lg font-medium">No active requests</p>
                <p className="text-sm">Total requests sent: 1</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Simple Status Message */}
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-lg font-medium text-gray-700">
                  {activeOffers.length === 0 ? 'No active requests' : `${activeOffers.length} active request${activeOffers.length !== 1 ? 's' : ''}`}
                </p>
                <p className="text-sm text-gray-600">Total requests sent: {activeOffers.length}</p>
              </div>

              <div className="grid gap-4">
                {activeOffers.map((offer) => (
                  <OfferCard 
                    key={offer.id} 
                    offer={offer}
                    onResendEmail={handleResendEmail}
                    isResending={isResending === offer.id}
                    sendCount={offer.sendCount}
                  />
                ))}
              </div>
              
              <div className="text-xs text-gray-500 text-center pt-4 border-t">
                Auto-refreshing every 5 seconds • {activeOffers.length} active offer{activeOffers.length !== 1 ? 's' : ''}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default ActiveOffersDashboard
