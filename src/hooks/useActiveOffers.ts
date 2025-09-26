import { api } from '@/lib/axios'
import { useCallback, useEffect, useState } from 'react'

export interface ActiveOffer {
  id: string
  token: string
  status: 'sent' | 'pending' | 'expired' | 'declined' | 'accepted'
  rank: number
  sentAt: string | null
  expiresAt: string | null
  timeRemaining: number | null
  sendCount: number
  job: {
    id: string
    title: string
    scheduledDate: string | null
    status: string
  }
  contractor: {
    id: string
    email: string
    firstName: string | null
    lastName: string | null
  }
}

interface UseActiveOffersReturn {
  activeOffers: ActiveOffer[]
  isLoading: boolean
  error: string | null
  refreshOffers: () => Promise<void>
  lastUpdated: Date | null
}

export const useActiveOffers = (pollInterval: number = 5000): UseActiveOffersReturn => {
  const [activeOffers, setActiveOffers] = useState<ActiveOffer[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const fetchActiveOffers = useCallback(async () => {
    try {
      const response = await api.get('/jobs/active-offers')
      setActiveOffers(response.data.data || [])
      setError(null)
      setLastUpdated(new Date())
    } catch (err: any) {
      console.error('Error fetching active offers:', err)
      setError(err.response?.data?.message || 'Failed to fetch active offers')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const refreshOffers = useCallback(async () => {
    await fetchActiveOffers()
  }, [fetchActiveOffers])

  useEffect(() => {
    // Initial fetch
    fetchActiveOffers()

    // Set up polling
    const interval = setInterval(fetchActiveOffers, pollInterval)

    return () => {
      clearInterval(interval)
    }
  }, [fetchActiveOffers, pollInterval])

  return {
    activeOffers,
    isLoading,
    error,
    refreshOffers,
    lastUpdated
  }
}

export default useActiveOffers
