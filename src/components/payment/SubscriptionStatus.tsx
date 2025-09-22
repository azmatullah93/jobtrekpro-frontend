import React, { useState, useEffect } from 'react'
import { billingApi } from '@/lib/billingApi'
import { useToast } from '@/hooks/use-toast'
import { Loader2, CheckCircle, AlertTriangle, XCircle } from 'lucide-react'

interface SubscriptionStatusData {
  subscriptionStatus: 'trialing' | 'trialing_ending_soon' | 'trial_ended' | 'active' | 'past_due'
  trialEndsAt?: string
  currentPlanId?: string
  needsPlanSelection?: boolean
}

const SubscriptionStatus: React.FC = () => {
  const [status, setStatus] = useState<SubscriptionStatusData | null>(null)
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    loadSubscriptionStatus()
    
    // Poll for updates every 30 seconds
    const interval = setInterval(loadSubscriptionStatus, 30000)
    return () => clearInterval(interval)
  }, [])

  const loadSubscriptionStatus = async () => {
    try {
      const response = await billingApi.getSubscriptionStatus()
      setStatus(response)
    } catch (error: any) {
      console.error('Failed to load subscription status:', error)
      toast({
        title: 'Error',
        description: 'Failed to load subscription status',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-4">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2">Loading subscription status...</span>
      </div>
    )
  }

  if (!status) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-600">Failed to load subscription status</p>
      </div>
    )
  }

  const getStatusInfo = () => {
    switch (status.subscriptionStatus) {
      case 'trialing':
        return {
          message: '🎉 You\'re on a free trial!',
          color: 'green',
          icon: CheckCircle,
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          textColor: 'text-green-800'
        }
      case 'trialing_ending_soon':
        return {
          message: '⚠️ Your trial is ending soon. Add a payment method to continue.',
          color: 'orange',
          icon: AlertTriangle,
          bgColor: 'bg-orange-50',
          borderColor: 'border-orange-200',
          textColor: 'text-orange-800'
        }
      case 'trial_ended':
        return {
          message: '❌ Your trial has ended. Please select a plan to continue.',
          color: 'red',
          icon: XCircle,
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          textColor: 'text-red-800'
        }
      case 'active':
        return {
          message: '✅ Your subscription is active',
          color: 'green',
          icon: CheckCircle,
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          textColor: 'text-green-800'
        }
      case 'past_due':
        return {
          message: '⚠️ Payment failed. Please update your payment method.',
          color: 'red',
          icon: AlertTriangle,
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          textColor: 'text-red-800'
        }
      default:
        return {
          message: 'Unknown subscription status',
          color: 'gray',
          icon: AlertTriangle,
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200',
          textColor: 'text-gray-800'
        }
    }
  }

  const statusInfo = getStatusInfo()
  const IconComponent = statusInfo.icon

  return (
    <div className={`p-4 rounded-lg border ${statusInfo.bgColor} ${statusInfo.borderColor}`}>
      <div className="flex items-start space-x-3">
        <IconComponent className={`h-5 w-5 ${statusInfo.textColor} mt-0.5`} />
        <div className="flex-1">
          <h3 className={`text-sm font-semibold ${statusInfo.textColor}`}>
            Subscription Status
          </h3>
          <p className={`text-sm ${statusInfo.textColor} mt-1`}>
            {statusInfo.message}
          </p>
          
          {status.trialEndsAt && (
            <p className={`text-xs ${statusInfo.textColor} mt-2`}>
              Trial ends: {new Date(status.trialEndsAt).toLocaleDateString()}
            </p>
          )}
          
          {status.currentPlanId && (
            <p className={`text-xs ${statusInfo.textColor} mt-1`}>
              Current plan: {status.currentPlanId}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default SubscriptionStatus
