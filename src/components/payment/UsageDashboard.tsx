import React, { useState, useEffect } from 'react'
import { billingApi } from '@/lib/billingApi'
import { useToast } from '@/hooks/use-toast'
import { Loader2, AlertTriangle } from 'lucide-react'

interface Plan {
  id: string
  name: string
  price: number
  interval: string
  limits: {
    users: number | null
    jobs: number | null
    clients: number | null
    storage: number | null
    apiCalls: number | null
  }
}

interface Usage {
  users: number
  jobs: number
  clients: number
  storage: number
  apiCalls: number
}

interface UsageDashboardProps {
  className?: string
}

const UsageDashboard: React.FC<UsageDashboardProps> = ({ className = '' }) => {
  const [usage, setUsage] = useState<Usage | null>(null)
  const [plan, setPlan] = useState<Plan | null>(null)
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    loadUsageData()
  }, [])

  const loadUsageData = async () => {
    try {
      const [usageResponse, billingResponse] = await Promise.all([
        billingApi.getPlanUsage(),
        billingApi.getBillingData()
      ])
      
      setUsage(usageResponse.usage)
      setPlan(billingResponse.billingData.plan)
    } catch (error: any) {
      console.error('Failed to load usage data:', error)
      toast({
        title: 'Error',
        description: 'Failed to load usage data',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className={`flex items-center justify-center p-4 ${className}`}>
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2">Loading usage data...</span>
      </div>
    )
  }

  if (!usage || !plan) {
    return (
      <div className={`p-4 bg-red-50 border border-red-200 rounded-lg ${className}`}>
        <p className="text-red-600">Failed to load usage data</p>
      </div>
    )
  }

  const getUsagePercentage = (current: number, limit: number | null) => {
    if (limit === null) return 0 // Unlimited
    return Math.min((current / limit) * 100, 100)
  }

  const UsageBar: React.FC<{
    label: string
    current: number
    limit: number | null
    unit?: string
  }> = ({ label, current, limit, unit = '' }) => {
    const percentage = getUsagePercentage(current, limit)
    const isUnlimited = limit === null
    const isNearLimit = percentage > 80 && !isUnlimited
    
    return (
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-gray-700">{label}</span>
          <span className="text-sm text-gray-600">
            {current}{unit} / {isUnlimited ? '∞' : `${limit}${unit}`}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${
              isNearLimit ? 'bg-orange-500' : 'bg-blue-500'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
        {isNearLimit && (
          <div className="flex items-center space-x-1 text-orange-600">
            <AlertTriangle className="h-3 w-3" />
            <p className="text-xs">Approaching limit</p>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className={`space-y-6 ${className}`}>
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Plan Usage</h2>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="text-lg font-medium text-blue-900">{plan.name}</h3>
          <p className="text-blue-700">${plan.price}/{plan.interval}</p>
        </div>
      </div>
      
      <div className="space-y-4">
        <UsageBar 
          label="Users" 
          current={usage.users} 
          limit={plan.limits.users} 
        />
        <UsageBar 
          label="Jobs" 
          current={usage.jobs} 
          limit={plan.limits.jobs} 
        />
        <UsageBar 
          label="Clients" 
          current={usage.clients} 
          limit={plan.limits.clients} 
        />
        <UsageBar 
          label="Storage" 
          current={usage.storage} 
          limit={plan.limits.storage} 
          unit=" MB" 
        />
        <UsageBar 
          label="API Calls" 
          current={usage.apiCalls} 
          limit={plan.limits.apiCalls} 
        />
      </div>
    </div>
  )
}

export default UsageDashboard
