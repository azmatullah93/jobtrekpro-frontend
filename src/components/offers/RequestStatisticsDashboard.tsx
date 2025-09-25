import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { BarChart3, RefreshCw, Mail, Clock, CheckCircle, XCircle, Timer } from 'lucide-react'
import { useRequestStats, JobWithStats } from '@/hooks/useRequestStats'
import { formatDistanceToNow } from 'date-fns'

interface RequestStatisticsDashboardProps {
  className?: string
}

const JobStatsCard: React.FC<{ job: JobWithStats }> = ({ job }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800'
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800'
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'cancelled':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const jobDate = job.scheduledDate 
    ? new Date(job.scheduledDate).toLocaleDateString()
    : 'Not scheduled'

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg truncate">{job.title}</CardTitle>
          <Badge className={getStatusColor(job.status)}>
            {job.status.replace('_', ' ').toUpperCase()}
          </Badge>
        </div>
        <CardDescription>
          Scheduled: {jobDate}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Statistics */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">
              {job.requestStats.totalRequestsSent}
            </div>
            <div className="text-xs text-blue-600">Total Sent</div>
          </div>
          
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">
              {job.requestStats.activeRequests}
            </div>
            <div className="text-xs text-green-600">Active</div>
          </div>
          
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold text-gray-600">
              {job.requestStats.byStatus.accepted || 0}
            </div>
            <div className="text-xs text-gray-600">Accepted</div>
          </div>
        </div>

        {/* Status Breakdown */}
        {Object.keys(job.requestStats.byStatus).length > 0 && (
          <div className="space-y-2">
            <div className="text-sm font-medium text-gray-700">Status Breakdown:</div>
            <div className="flex flex-wrap gap-2">
              {Object.entries(job.requestStats.byStatus).map(([status, count]) => (
                <Badge key={status} variant="outline" className="text-xs">
                  {status}: {count}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Status Message */}
        <div className="pt-2 border-t">
          {job.requestStats.noActiveRequests ? (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span>No active requests. Total requests sent: {job.requestStats.totalRequestsSent}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-sm text-orange-600">
              <Timer className="h-4 w-4" />
              <span>{job.requestStats.activeRequests} active request{job.requestStats.activeRequests !== 1 ? 's' : ''}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

const LoadingSkeleton: React.FC = () => (
  <div className="space-y-4">
    {/* Overall Stats Skeleton */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {[1, 2, 3].map((i) => (
        <Card key={i}>
          <CardContent className="p-6">
            <div className="text-center">
              <Skeleton className="h-8 w-16 mx-auto mb-2" />
              <Skeleton className="h-4 w-24 mx-auto" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
    
    {/* Job Cards Skeleton */}
    {[1, 2, 3].map((i) => (
      <Card key={i}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-6 w-20" />
          </div>
          <Skeleton className="h-4 w-32" />
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-4">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </CardContent>
      </Card>
    ))}
  </div>
)

export const RequestStatisticsDashboard: React.FC<RequestStatisticsDashboardProps> = ({ className }) => {
  const { overallStats, jobs, isLoading, error, refreshStats, lastUpdated } = useRequestStats()

  if (error) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-red-600">Error Loading Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          <Button onClick={refreshStats} className="mt-4" variant="outline">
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
                Request Statistics Dashboard
                {isLoading && <RefreshCw className="h-4 w-4 animate-spin" />}
              </CardTitle>
              <CardDescription>
                Comprehensive overview of job request statistics
                {lastUpdated && (
                  <span className="ml-2 text-xs">
                    (Last updated: {formatDistanceToNow(lastUpdated, { addSuffix: true })})
                  </span>
                )}
              </CardDescription>
            </div>
            <Button onClick={refreshStats} variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <LoadingSkeleton />
          ) : (
            <div className="space-y-6">
              {/* Overall Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-blue-50 border-blue-200">
                  <CardContent className="p-6 text-center">
                    <div className="text-3xl font-bold text-blue-600 mb-2">
                      {overallStats.totalRequestsSent}
                    </div>
                    <div className="text-sm text-blue-600 font-medium">Total Requests Sent</div>
                  </CardContent>
                </Card>
                
                <Card className="bg-green-50 border-green-200">
                  <CardContent className="p-6 text-center">
                    <div className="text-3xl font-bold text-green-600 mb-2">
                      {overallStats.activeRequests}
                    </div>
                    <div className="text-sm text-green-600 font-medium">Active Requests</div>
                  </CardContent>
                </Card>
                
                <Card className="bg-gray-50 border-gray-200">
                  <CardContent className="p-6 text-center">
                    <div className="text-3xl font-bold text-gray-600 mb-2">
                      {overallStats.totalRequestsSent - overallStats.activeRequests}
                    </div>
                    <div className="text-sm text-gray-600 font-medium">Completed Requests</div>
                  </CardContent>
                </Card>
              </div>

              {/* Status Summary */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-gray-600" />
                    <span className="font-medium text-gray-700">Status Summary</span>
                  </div>
                  <div className="text-right">
                    {overallStats.activeRequests === 0 ? (
                      <div className="flex items-center gap-2 text-green-600">
                        <CheckCircle className="h-4 w-4" />
                        <span className="text-sm font-medium">No active requests</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-orange-600">
                        <Timer className="h-4 w-4" />
                        <span className="text-sm font-medium">
                          {overallStats.activeRequests} active request{overallStats.activeRequests !== 1 ? 's' : ''}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-2 text-sm text-gray-600">
                  Total requests sent: {overallStats.totalRequestsSent}
                </div>
              </div>

              {/* Job Statistics */}
              {jobs.length > 0 ? (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-800">Job Statistics</h3>
                  <div className="grid gap-4">
                    {jobs.map((job) => (
                      <JobStatsCard key={job.id} job={job} />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-gray-500 mb-4">
                    <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No job statistics available</p>
                    <p className="text-sm">Create jobs to see request statistics</p>
                  </div>
                </div>
              )}

              <div className="text-xs text-gray-500 text-center pt-4 border-t">
                Auto-refreshing every 10 seconds
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default RequestStatisticsDashboard
