import React, { useState, useEffect } from 'react'
import { billingApi } from '@/lib/billingApi'
import { useToast } from '@/hooks/use-toast'
import { Button } from '@/components/ui/button'
import { Loader2, Check } from 'lucide-react'

interface Plan {
  id: string
  name: string
  price: number
  interval: string
  tagline: string
  features: Array<{
    id: string
    name: string
    included: boolean
  }>
}

interface PlanSelectionProps {
  onPlanSelected: (plan: Plan) => void
  className?: string
}

const PlanSelection: React.FC<PlanSelectionProps> = ({ onPlanSelected, className = '' }) => {
  const [plans, setPlans] = useState<Plan[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    loadPlans()
  }, [])

  const loadPlans = async () => {
    try {
      const response = await billingApi.getPlans()
      setPlans(response.plans)
    } catch (error: any) {
      console.error('Failed to load plans:', error)
      toast({
        title: 'Error',
        description: 'Failed to load available plans',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const handlePlanSelect = (plan: Plan) => {
    setSelectedPlan(plan)
    onPlanSelected(plan)
  }

  if (loading) {
    return (
      <div className={`flex items-center justify-center p-8 ${className}`}>
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2">Loading plans...</span>
      </div>
    )
  }

  const monthlyPlans = plans.filter(plan => plan.interval === 'month')
  const annualPlans = plans.filter(plan => plan.interval === 'year')

  return (
    <div className={`space-y-8 ${className}`}>
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Choose Your Plan</h2>
        <p className="text-gray-600">Select the plan that best fits your business needs</p>
      </div>
      
      {monthlyPlans.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-gray-900">Monthly Plans</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {monthlyPlans.map(plan => (
              <div 
                key={plan.id} 
                className={`relative p-6 border-2 rounded-lg cursor-pointer transition-all ${
                  selectedPlan?.id === plan.id 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => handlePlanSelect(plan)}
              >
                {selectedPlan?.id === plan.id && (
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                )}
                
                <div className="text-center mb-4">
                  <h3 className="text-xl font-semibold text-gray-900">{plan.name}</h3>
                  <p className="text-3xl font-bold text-blue-600">${plan.price}</p>
                  <p className="text-gray-500">per {plan.interval}</p>
                  <p className="text-sm text-gray-600 mt-2">{plan.tagline}</p>
                </div>
                
                <ul className="space-y-2 mb-6">
                  {plan.features.map(feature => (
                    <li key={feature.id} className="flex items-center text-sm">
                      <span className="mr-2">
                        {feature.included ? '✅' : '❌'}
                      </span>
                      <span className={feature.included ? 'text-gray-700' : 'text-gray-400'}>
                        {feature.name}
                      </span>
                    </li>
                  ))}
                </ul>
                
                <Button 
                  className={`w-full ${
                    selectedPlan?.id === plan.id 
                      ? 'bg-blue-600 hover:bg-blue-700' 
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                  onClick={() => handlePlanSelect(plan)}
                >
                  {selectedPlan?.id === plan.id ? 'Selected' : 'Select Plan'}
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {annualPlans.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-gray-900">Annual Plans (20% off)</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {annualPlans.map(plan => (
              <div 
                key={plan.id} 
                className={`relative p-6 border-2 rounded-lg cursor-pointer transition-all ${
                  selectedPlan?.id === plan.id 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => handlePlanSelect(plan)}
              >
                {selectedPlan?.id === plan.id && (
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                )}
                
                <div className="text-center mb-4">
                  <h3 className="text-xl font-semibold text-gray-900">{plan.name}</h3>
                  <p className="text-3xl font-bold text-blue-600">${plan.price}</p>
                  <p className="text-gray-500">per {"month"}</p>
                  <p className="text-sm text-gray-600 mt-2">{plan.tagline}</p>
                  <div className="mt-2 px-3 py-1 bg-green-100 text-green-800 text-xs rounded-full inline-block">
                    Save 20% with annual billing
                  </div>
                </div>
                
                <ul className="space-y-2 mb-6">
                  {plan.features.map(feature => (
                    <li key={feature.id} className="flex items-center text-sm">
                      <span className="mr-2">
                        {feature.included ? '✅' : '❌'}
                      </span>
                      <span className={feature.included ? 'text-gray-700' : 'text-gray-400'}>
                        {feature.name}
                      </span>
                    </li>
                  ))}
                </ul>
                
                <Button 
                  className={`w-full ${
                    selectedPlan?.id === plan.id 
                      ? 'bg-blue-600 hover:bg-blue-700' 
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                  onClick={() => handlePlanSelect(plan)}
                >
                  {selectedPlan?.id === plan.id ? 'Selected' : 'Select Plan'}
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default PlanSelection
