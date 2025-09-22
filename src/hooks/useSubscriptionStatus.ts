import { useState, useEffect } from 'react'
import { billingApi } from '@/lib/billingApi'

interface SubscriptionStatusData {
  subscriptionStatus: 'trialing' | 'trialing_ending_soon' | 'trial_ended' | 'active' | 'past_due'
  trialEndsAt?: string
  currentPlanId?: string
  needsPlanSelection?: boolean
}

export const useSubscriptionStatus = () => {
  const [status, setStatus] = useState<SubscriptionStatusData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadStatus()
    
    // Poll for updates every 30 seconds
    const interval = setInterval(loadStatus, 30000)
    return () => clearInterval(interval)
  }, [])

  const loadStatus = async () => {
    try {
      setError(null)
      const response = await billingApi.getSubscriptionStatus()
      setStatus(response)
    } catch (error: any) {
      console.error('Failed to load subscription status:', error)
      setError(error.message || 'Failed to load subscription status')
    } finally {
      setLoading(false)
    }
  }

  return { 
    status, 
    loading, 
    error, 
    refetch: loadStatus 
  }
}
