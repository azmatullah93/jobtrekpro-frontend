import React, { useState } from 'react'
import { useSubscriptionStatus } from '@/hooks/useSubscriptionStatus'
import SubscriptionStatus from './SubscriptionStatus'
import UsageDashboard from './UsageDashboard'
import PlanSelection from './PlanSelection'
import PaymentMethodSetup from './PaymentMethodSetup'
import { useToast } from '@/hooks/use-toast'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

const BillingDashboard: React.FC = () => {
  const { status, loading, refetch } = useSubscriptionStatus()
  const [showPlanSelection, setShowPlanSelection] = useState(false)
  const [showPaymentSetup, setShowPaymentSetup] = useState(false)
  const { toast } = useToast()

  const handlePlanSelected = async (plan: any) => {
    try {
      // Here you would typically call the change plan API
      toast({
        title: 'Plan Selected',
        description: `You have selected the ${plan.name} plan`,
        variant: 'default'
      })
      setShowPlanSelection(false)
      await refetch()
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to change plan',
        variant: 'destructive'
      })
    }
  }

  const handlePaymentMethodSuccess = (message: string) => {
    toast({
      title: 'Success',
      description: message,
      variant: 'default'
    })
    setShowPaymentSetup(false)
    refetch()
  }

  const handlePaymentMethodError = (message: string) => {
    toast({
      title: 'Payment Error',
      description: message,
      variant: 'destructive'
    })
  }

  const handlePaymentMethodSkip = () => {
    toast({
      title: 'Payment Skipped',
      description: 'You can add a payment method later in your account settings.',
      variant: 'default'
    })
    setShowPaymentSetup(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading billing information...</p>
        </div>
      </div>
    )
  }

  // Show plan selection if needed
  if (status?.needsPlanSelection) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <PlanSelection onPlanSelected={handlePlanSelected} />
      </div>
    )
  }

  // Show payment setup if trial ended
  if (status?.subscriptionStatus === 'trial_ended') {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Trial Ended</h1>
          <p className="text-gray-600">Please add a payment method to continue using our service.</p>
        </div>
        <PaymentMethodSetup 
          onSuccess={handlePaymentMethodSuccess}
          onError={handlePaymentMethodError}
          onSkip={handlePaymentMethodSkip}
          onPaymentStateChange={() => {}}
          onAddPaymentMethodRef={() => {}}
        />
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Billing Dashboard</h1>
        <p className="text-gray-600">Manage your subscription and billing information</p>
      </div>

      {/* Subscription Status */}
      <div className="mb-8">
        <SubscriptionStatus />
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-4 mb-8">
        <Button 
          onClick={() => setShowPlanSelection(true)}
          variant="outline"
        >
          Change Plan
        </Button>
        <Button 
          onClick={() => setShowPaymentSetup(true)}
          variant="outline"
        >
          Update Payment Method
        </Button>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="usage" className="space-y-6">
        <TabsList>
          <TabsTrigger value="usage">Usage</TabsTrigger>
          <TabsTrigger value="billing">Billing History</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>
        
        <TabsContent value="usage">
          <UsageDashboard />
        </TabsContent>
        
        <TabsContent value="billing">
          <div className="p-6 bg-gray-50 rounded-lg">
            <h3 className="text-lg font-semibold mb-4">Billing History</h3>
            <p className="text-gray-600">Billing history will be displayed here once implemented.</p>
          </div>
        </TabsContent>
        
        <TabsContent value="settings">
          <div className="p-6 bg-gray-50 rounded-lg">
            <h3 className="text-lg font-semibold mb-4">Billing Settings</h3>
            <p className="text-gray-600">Billing settings will be displayed here once implemented.</p>
          </div>
        </TabsContent>
      </Tabs>

      {/* Modals */}
      {showPlanSelection && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Select a Plan</h2>
                <Button 
                  variant="outline" 
                  onClick={() => setShowPlanSelection(false)}
                >
                  Close
                </Button>
              </div>
              <PlanSelection onPlanSelected={handlePlanSelected} />
            </div>
          </div>
        </div>
      )}

      {showPaymentSetup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Update Payment Method</h2>
                <Button 
                  variant="outline" 
                  onClick={() => setShowPaymentSetup(false)}
                >
                  Close
                </Button>
              </div>
              <PaymentMethodSetup 
                onSuccess={handlePaymentMethodSuccess}
                onError={handlePaymentMethodError}
                onSkip={handlePaymentMethodSkip}
                onPaymentStateChange={() => {}}
                onAddPaymentMethodRef={() => {}}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default BillingDashboard
