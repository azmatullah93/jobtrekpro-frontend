import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Play, Square, RefreshCw, Settings, Activity } from 'lucide-react'
import { api } from '@/lib/axios'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

interface CronServiceStatus {
  isRunning: boolean
  checkInterval: string
  cronJobStatus: string
}

interface CronServiceStatusProps {
  className?: string
}

export const CronServiceStatus: React.FC<CronServiceStatusProps> = ({ className }) => {
  const queryClient = useQueryClient()

  const { data: status, isLoading, error, refetch } = useQuery({
    queryKey: ['cron-service-status'],
    queryFn: async () => {
      const response = await api.get('/jobs/cron-service/status')
      return response.data.data as CronServiceStatus
    },
    refetchInterval: 10000, // Poll every 10 seconds
  })

  const manualCheckMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post('/jobs/cron-service/manual-check')
      return response.data
    },
    onSuccess: (data) => {
      toast.success(`Manual check completed. Processed ${data.data.processedCount} expired offers`)
      refetch()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to perform manual check')
    },
  })

  const handleManualCheck = () => {
    manualCheckMutation.mutate()
  }

  const getStatusBadge = () => {
    if (isLoading) {
      return <Skeleton className="h-6 w-20" />
    }
    
    if (!status) {
      return <Badge variant="destructive">Unknown</Badge>
    }

    if (status.isRunning) {
      return <Badge variant="default" className="bg-green-100 text-green-800">Running</Badge>
    } else {
      return <Badge variant="destructive" className="bg-red-100 text-red-800">Stopped</Badge>
    }
  }

  const getStatusIcon = () => {
    if (isLoading) return <RefreshCw className="h-4 w-4 animate-spin" />
    if (!status) return <Square className="h-4 w-4" />
    return status.isRunning ? <Play className="h-4 w-4 text-green-600" /> : <Square className="h-4 w-4 text-red-600" />
  }

  const formatCronExpression = (cronExpression: string) => {
    // Convert cron expression to human readable format
    if (cronExpression === '*/5 * * * * *') {
      return 'Every 5 seconds'
    }
    if (cronExpression === '*/10 * * * * *') {
      return 'Every 10 seconds'
    }
    if (cronExpression === '*/30 * * * * *') {
      return 'Every 30 seconds'
    }
    if (cronExpression === '0 * * * * *') {
      return 'Every minute'
    }
    return cronExpression
  }

  if (error) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-red-600">Error Loading Status</CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertDescription>
              Failed to load cron service status. Please check your connection.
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
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Cron Service Status
            </CardTitle>
            <CardDescription>
              Real-time offer timeout management system
            </CardDescription>
          </div>
          <Button onClick={() => refetch()} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium">Service Status</span>
            </div>
            <div className="flex items-center gap-2">
              {getStatusIcon()}
              {getStatusBadge()}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium">Check Interval</span>
            </div>
            <div className="text-sm text-gray-600">
              {isLoading ? (
                <Skeleton className="h-4 w-24" />
              ) : status ? (
                formatCronExpression(status.checkInterval)
              ) : (
                'Unknown'
              )}
            </div>
          </div>
        </div>

        {status && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Settings className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium">Cron Job Status</span>
            </div>
            <div className="text-sm text-gray-600 font-mono bg-gray-100 p-2 rounded">
              {status.cronJobStatus || 'No status available'}
            </div>
          </div>
        )}

        <div className="pt-4 border-t">
          <Button 
            onClick={handleManualCheck} 
            disabled={manualCheckMutation.isPending}
            className="w-full"
            variant="outline"
          >
            {manualCheckMutation.isPending ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Checking...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                Manual Check
              </>
            )}
          </Button>
          <p className="text-xs text-gray-500 text-center mt-2">
            Manually trigger expired offer processing
          </p>
        </div>

        <div className="text-xs text-gray-500 text-center pt-2 border-t">
          Auto-refreshing every 10 seconds
        </div>
      </CardContent>
    </Card>
  )
}

export default CronServiceStatus
