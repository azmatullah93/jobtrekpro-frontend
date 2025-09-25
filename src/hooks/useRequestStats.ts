import { api } from '@/lib/axios'
import { useCallback, useEffect, useState } from 'react'

export interface RequestStats {
  totalRequestsSent: number
  activeRequests: number
  noActiveRequests: boolean
  byStatus: Record<string, number>
}

export interface JobWithStats {
  id: string
  title: string
  status: string
  scheduledDate: string | null
  requestStats: RequestStats
}

export interface OverallStats {
  totalRequestsSent: number
  activeRequests: number
}

interface UseRequestStatsReturn {
  overallStats: OverallStats
  jobs: JobWithStats[]
  isLoading: boolean
  error: string | null
  refreshStats: () => Promise<void>
  lastUpdated: Date | null
}

export const useRequestStats = (pollInterval: number = 10000): UseRequestStatsReturn => {
  const [overallStats, setOverallStats] = useState<OverallStats>({ totalRequestsSent: 0, activeRequests: 0 })
  const [jobs, setJobs] = useState<JobWithStats[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const fetchRequestStats = useCallback(async () => {
    try {
      const response = await api.get('/jobs/request-stats')
      const data = response.data.data

      setOverallStats(data.overallStats)
      setJobs(data.jobs || [])
      setError(null)
      setLastUpdated(new Date())
    } catch (err: any) {
      console.error('Error fetching request stats:', err)
      setError(err.response?.data?.message || 'Failed to fetch request statistics')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const refreshStats = useCallback(async () => {
    await fetchRequestStats()
  }, [fetchRequestStats])

  useEffect(() => {
    // Initial fetch
    fetchRequestStats()

    // Set up polling
    const interval = setInterval(fetchRequestStats, pollInterval)

    return () => {
      clearInterval(interval)
    }
  }, [fetchRequestStats, pollInterval])

  return {
    overallStats,
    jobs,
    isLoading,
    error,
    refreshStats,
    lastUpdated
  }
}

export default useRequestStats
