import PaymentMethodManager from '@/components/payment/PaymentMethodManager'
import PaymentMethodSetupMembership from '@/components/payment/PaymentMethodSetupMembership'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { useMembership } from '@/hooks/useMembership'
import { AlertTriangle, Loader2, Phone, XCircle } from 'lucide-react'
import React, { useEffect, useState } from 'react'
// import { Button } from '@/components/ui/button'
// import { useToast } from '@/hooks/use-toast'
// import { useMembership } from '@/hooks/useMembership'
import {
  formatDate,
  formatPrice,
  getStatusText,
  getTrialDaysLeft,
  getTrialProgress,
  getUsagePercentage,
  isUsageNearLimit
} from '@/lib/membershipUtils'
import { Plan } from '@/types/membership'
// import { AlertTriangle, Loader2, XCircle } from 'lucide-react'
// import React, { useEffect, useState } from 'react'

const MembershipPage: React.FC = () => {
  const [isAnnual, setIsAnnual] = useState(false)
  const [showPaymentSetup, setShowPaymentSetup] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null)
  const [isChangingPlan, setIsChangingPlan] = useState(false)
  const [showCancelDialog, setShowCancelDialog] = useState(false)
  const [isCanceling, setIsCanceling] = useState(false)

  const { toast } = useToast()
  const {
    plans,
    subscriptionStatus,
    billingData,
    usageData,
    paymentMethods,
    defaultPaymentMethod,
    loading,
    error,
    changePlan,
    selectPlan,
    cancelSubscription,
    reactivateSubscription,
    loadBillingHistory,
    setDefaultPaymentMethod,
    removePaymentMethod,
    loadMembershipData
  } = useMembership()

  useEffect(() => {
    if (error) {
      toast({
        title: 'Error',
        description: error,
        variant: 'destructive'
      })
    }
  }, [error, toast])

  const handlePlanChange = async (plan: Plan) => {
    if (!subscriptionStatus) return

    setIsChangingPlan(true)
    try {
      // Use selectPlan if user has no current plan, otherwise use changePlan
      const hasCurrentPlan = billingData?.plan?.id
      const result = hasCurrentPlan 
        ? await changePlan(plan.id)
        : await selectPlan(plan.id)
      
      toast({
        title: 'Success',
        description: result.message || (hasCurrentPlan ? 'Plan changed successfully' : 'Plan selected successfully'),
        variant: 'default'
      })
    } catch (error: any) {
      // Check if it's a payment method error
      if (error.message?.includes('Payment method required')) {
        toast({
          title: 'Payment Method Required',
          description: 'Please add a payment method before selecting a plan.',
          variant: 'destructive'
        })
        // Optionally show payment method setup modal
        setShowPaymentSetup(true)
      } else {
        toast({
          title: 'Error',
          description: error.message || 'Failed to select plan',
          variant: 'destructive'
        })
      }
    } finally {
      setIsChangingPlan(false)
    }
  }

  const handleCancelSubscription = async () => {
    setIsCanceling(true)
    try {
      const result = await cancelSubscription()
      toast({
        title: 'Subscription Canceled',
        description: result.message || 'Your subscription has been canceled',
        variant: 'default'
      })
      setShowCancelDialog(false)
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to cancel subscription',
        variant: 'destructive'
      })
    } finally {
      setIsCanceling(false)
    }
  }

  const handleReactivateSubscription = async () => {
    try {
      const result = await reactivateSubscription()
      toast({
        title: 'Subscription Reactivated',
        description: result.message || 'Your subscription has been reactivated',
        variant: 'default'
      })
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to reactivate subscription',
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
    loadMembershipData()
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

  const handleBookCall = () => {
    toast({
      title: 'Book a Call',
      description: 'Contact us feature coming soon!',
      variant: 'default'
    })
  }

  const handlePaymentMethodManagerSuccess = () => {
    loadMembershipData()
  }

  const handleSetDefaultPaymentMethod = async (paymentMethodId: string) => {
    try {
      await setDefaultPaymentMethod(paymentMethodId)
    } catch (error: any) {
      throw error
    }
  }

  const handleRemovePaymentMethod = async (paymentMethodId: string) => {
    try {
      await removePaymentMethod(paymentMethodId)
    } catch (error: any) {
      throw error
    }
  }

  if (loading) {
    return (
      <div className="container-fluid mx-auto p-8 bg-[#F5F8FF] min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading membership information...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container-fluid mx-auto p-3 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#000000] mb-2">Membership</h1>
        <p className="text-[#6B7280] font-regular text-sm">Manage your subscription, trial, and billing preferences.</p>
      </div>

      {/* Trial Status and Current Plan */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        {/* Trial Status */}
        {billingData?.subscriptionStatus === 'trialing' && (
          <div className="bg-white rounded-lg p-6 shadow-sm border-none">
            <div className="w-[244px] bg-gradient-to-r from-[#003098] to-[#0051FE] -ml-6 mt-2 mb-6 flex rounded-r-full items-center justify-center h-[33px] text-white text-[16px] font-semibold">
              {getStatusText(billingData.subscriptionStatus as any)}
            </div>

            <div className="mb-6">
              {billingData.trialEndsAt && (
                <>
                  <h2 className="text-2xl font-bold text-[#000000] mb-2">
                    {getTrialDaysLeft(billingData.trialEndsAt)} days left{' '}
                    <span className="text-2xl font-bold text-[#000000]">
                      (ends {formatDate(billingData.trialEndsAt)})
                    </span>
                  </h2>

                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-semibold text-[#6B7280]">Free Trial</span>
                      <span className="text-sm font-semibold text-[#6B7280]">
                        {getTrialDaysLeft(billingData.trialEndsAt)} days left
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${getTrialProgress(billingData.trialEndsAt)}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Trial Information */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-8 mb-4">
                    <div className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center mt-0.5 flex-shrink-0">
                        <svg className="w-3 h-3 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                      <div className="space-y-2">
                        {billingData.plan?.id ? (
                          <>
                            {subscriptionStatus?.cancelAtPeriodEnd ? (
                              <>
                                <p className="text-sm text-orange-800 font-medium">
                                  Your subscription will end on {subscriptionStatus.currentPeriodEnd ? formatDate(subscriptionStatus.currentPeriodEnd) : 'the end of your billing period'}.
                                </p>
                                <div className="text-xs text-orange-700 space-y-1">
                                  <p>• You'll retain access until the end of your billing period</p>
                                  <p>• You can reactivate your subscription anytime before it ends</p>
                                  <p>
                                    • Current plan: {billingData.plan.name} (${billingData.plan.price}/
                                    {billingData.plan.interval === 'year' ? 'year' : 'month'})
                                  </p>
                                </div>
                              </>
                            ) : (
                              <>
                                <p className="text-sm text-blue-800 font-medium">
                                  You'll be automatically charged for the {billingData.plan.name} plan after your 14-day trial
                                  ends.
                                </p>
                                <div className="text-xs text-blue-700 space-y-1">
                                  <p>• You can cancel anytime during or after the trial</p>
                                  <p>• Switch between plans at any time</p>
                                  <p>
                                    • Selected plan: {billingData.plan.name} (${billingData.plan.price}/
                                    {billingData.plan.interval === 'year' ? 'year' : 'month'})
                                  </p>
                                </div>
                              </>
                            )}
                          </>
                        ) : (
                          <>
                            <p className="text-sm text-blue-800 font-medium">
                              Please select a plan to continue after your 14-day trial ends.
                            </p>
                            <div className="text-xs text-blue-700 space-y-1">
                              <p>• Choose from our available plans below</p>
                              <p>• You can change your plan anytime</p>
                              <p>• No plan selected yet - please choose one</p>
                              <p>• <strong>Payment method required</strong> before plan selection</p>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* <Button
                                onClick={() => {
                                    if (paymentMethods.length === 0) {
                                        setShowPaymentSetup(true)
                                    } else {
                                        // Handle upgrade logic here - maybe redirect to plan selection or show upgrade modal
                                        toast({
                                            title: 'Upgrade',
                                            description: 'You can upgrade your plan using the plan selection below.',
                                            variant: 'default'
                                        })
                                    }
                                }}
                                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors"
                            >
                                {paymentMethods.length === 0 ? 'Add Payment Method' : 'Upgrade Now'}
                            </Button> */}
            </div>
          </div>
        )}

        {/* Current Plan */}
        {billingData && (
          <div className="bg-white rounded-lg p-6 shadow-sm border-none">
            {billingData.plan?.id ? (
              <div className="min-w-[244px] max-w-[264px] bg-gradient-to-r from-[#FABE15] to-[#FA7E16] -ml-6 mt-2 mb-4 flex rounded-r-full items-center justify-center h-[33px] text-[#000000] lg:text-[16px] text-[14px] font-semibold">
                {billingData.plan.name} ({billingData.plan.interval})
              </div>
            ) : (
              <div className="min-w-[244px] max-w-[264px] bg-gradient-to-r from-[#EF4444] to-[#DC2626] -ml-6 mt-2 mb-4 flex rounded-r-full items-center justify-center h-[33px] text-white lg:text-[16px] text-[14px] font-semibold">
                NO PLAN SELECTED
              </div>
            )}

            <h2 className="text-[24px] font-bold text-[#000000] mb-4 lg:block hidden">
              {billingData.plan?.id ? 'Current Plan' : 'Plan Selection Required'}
            </h2>

            {billingData.plan?.id ? (
              <div className="space-y-3">
                {/* Header Row - Only show on desktop */}
                <div className="hidden lg:grid grid-cols-4 gap-4">
                  <div className="font-semibold text-[#000000] text-[16px]">Status</div>
                  {billingData.trialEndsAt && (
                    <>
                      <div className="font-semibold text-[#000000] text-[16px]">Start Date</div>
                      <div className="font-semibold text-[#000000] text-[16px]">Next Billing Date</div>
                    </>
                  )}
                  <div className="font-semibold text-[#000000] text-[16px]">Amount</div>
                </div>

                {/* Values Row */}
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                  <div className="order-1">
                    <div className="text-sm text-[#000000] font-semibold lg:hidden mb-2">Status</div>
                    <div className="text-[#000000] font-medium text-[13px]">
                      {getStatusText(billingData.subscriptionStatus as any)}
                    </div>
                  </div>
                  {billingData.trialEndsAt && (
                    <>
                      <div className="order-2">
                        <div className="text-sm text-[#000000] font-semibold lg:hidden mb-2">Start Date</div>
                        <div className="text-[#000000] font-medium text-[13px]">
                          {formatDate(billingData.createdAt || billingData.trialStartedAt || new Date().toISOString())}
                        </div>
                      </div>
                      <div className="order-3">
                        <div className="text-sm text-[#000000] font-semibold lg:hidden mb-2">Next Billing Date</div>
                        <div className="text-[#000000] font-medium text-[13px]">
                          {formatDate(billingData.trialEndsAt)}
                        </div>
                      </div>
                    </>
                  )}
                  <div className="order-4">
                    <div className="text-sm text-[#000000] font-semibold lg:hidden mb-2">Amount</div>
                    <div className="text-[#000000] font-medium text-[13px] flex items-baseline">
                      <span>{formatPrice(billingData.plan.price, billingData.plan.interval).price}</span>
                      <span className="text-[#000000] font-medium text-[13px] ml-0.5">
                        {formatPrice(billingData.plan.price, billingData.plan.interval).interval}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center mt-0.5 flex-shrink-0">
                      <svg className="w-3 h-3 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-red-800 font-medium">
                        No plan selected. Please choose a plan to continue after your trial ends.
                      </p>
                      <div className="text-xs text-red-700 space-y-1">
                        <p>• Select a plan from the options below</p>
                        <p>• You can change your plan anytime</p>
                        <p>• Trial ends in {billingData.trialEndsAt ? getTrialDaysLeft(billingData.trialEndsAt) : 'N/A'} days</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Payment Method Section */}
            <div className="pt-4 border-t border-gray-200">
              <PaymentMethodManager
                paymentMethods={paymentMethods}
                defaultPaymentMethod={defaultPaymentMethod}
                onSetDefault={handleSetDefaultPaymentMethod}
                onRemove={handleRemovePaymentMethod}
                onAddSuccess={handlePaymentMethodManagerSuccess}
              />
            </div>

            {subscriptionStatus?.cancelAtPeriodEnd && (
              <div className="flex items-center gap-2 p-3 bg-orange-50 rounded-lg">
                <AlertTriangle className="h-4 w-4 text-orange-600" />
                <span className="text-orange-700 text-sm">Subscription will cancel at period end</span>
                <Button size="sm" variant="outline" onClick={handleReactivateSubscription} className="ml-auto">
                  Reactivate
                </Button>
              </div>
            )}

            {/* {billingData && billingData.subscriptionStatus === 'active' && !subscriptionStatus?.cancelAtPeriodEnd && ( */}
            {/* Cancellation Section - Show for active subscriptions with a plan selected */}
            {billingData &&
              billingData.plan &&
              (billingData.subscriptionStatus === 'active' || billingData.subscriptionStatus === 'trialing') &&
              !subscriptionStatus?.cancelAtPeriodEnd && (
                <div className="pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="lg:mr-4">
                      <h3 className="text-sm font-medium text-gray-900">Cancel Subscription</h3>
                      <p className="text-xs text-gray-500 mt-1">
                        Cancel your subscription and retain access until the end of your billing period.
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowCancelDialog(true)}
                      className="text-red-600 border-red-300 hover:bg-red-50 "
                    >
                      Cancel Subscription
                    </Button>
                  </div>
                </div>
              )}
          </div>
        )}
      </div>

      {/* Usage Tracking */}
      {usageData && billingData && billingData.plan && (
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Current Usage</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">Users</span>
                <span className="text-sm text-gray-500">
                  {usageData.users} / {billingData.plan.limits.users || '∞'}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    isUsageNearLimit(usageData.users, billingData.plan.limits.users) ? 'bg-red-500' : 'bg-blue-500'
                  }`}
                  style={{
                    width: `${getUsagePercentage(usageData.users, billingData.plan.limits.users)}%`
                  }}
                ></div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">Jobs</span>
                <span className="text-sm text-gray-500">
                  {usageData.jobs} / {billingData.plan.limits.jobs || '∞'}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    isUsageNearLimit(usageData.jobs, billingData.plan.limits.jobs) ? 'bg-red-500' : 'bg-green-500'
                  }`}
                  style={{
                    width: `${getUsagePercentage(usageData.jobs, billingData.plan.limits.jobs)}%`
                  }}
                ></div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">Clients</span>
                <span className="text-sm text-gray-500">
                  {usageData.clients} / {billingData.plan.limits.clients || '∞'}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    isUsageNearLimit(usageData.clients, billingData.plan.limits.clients)
                      ? 'bg-red-500'
                      : 'bg-purple-500'
                  }`}
                  style={{
                    width: `${getUsagePercentage(usageData.clients, billingData.plan.limits.clients)}%`
                  }}
                ></div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">API Calls</span>
                <span className="text-sm text-gray-500">
                  {usageData.apiCalls} / {billingData.plan.limits.apiCalls || '∞'}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    isUsageNearLimit(usageData.apiCalls, billingData.plan.limits.apiCalls)
                      ? 'bg-red-500'
                      : 'bg-orange-500'
                  }`}
                  style={{
                    width: `${getUsagePercentage(usageData.apiCalls, billingData.plan.limits.apiCalls)}%`
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Monthly/Annual Toggle */}
      <div className="flex items-center justify-center gap-4 mb-8">
        <span className={`text-sm font-medium ${!isAnnual ? 'text-blue-600' : 'text-gray-600'}`}>Monthly</span>
        <button
          onClick={() => setIsAnnual(!isAnnual)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            isAnnual ? 'bg-blue-600' : 'bg-gray-300'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              isAnnual ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
        <span className={`text-sm font-medium ${isAnnual ? 'text-blue-600' : 'text-gray-600'}`}>Annual</span>
        <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded">Save 20%</span>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
        {plans
          .filter((plan) => (isAnnual ? plan.interval === 'year' : plan.interval === 'month'))
          .map((plan) => {
            const isCurrentPlan = billingData?.plan?.id === plan.id
            const isChanging = isChangingPlan && selectedPlan?.id === plan.id

            return (
              <div
                key={plan.id}
                className={`flex flex-col h-full bg-white rounded-lg p-6 shadow-sm border-2 relative ${
                  isCurrentPlan ? 'border-orange-400' : 'border-none'
                }`}
              >
                {isCurrentPlan && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <div className="bg-orange-400 text-white px-3 py-1 rounded-full text-xs font-medium">
                      Current Plan
                    </div>
                  </div>
                )}

                {plan.isPopular && (
                  <div className="absolute -top-3 right-4">
                    <div className="bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-medium">Popular</div>
                  </div>
                )}

                <div className="mt-2">
                  <h3 className="2xl:text-[22px] lg:text-[18px] font-bold text-[#000000] mb-1">{plan.name}</h3>
                  <p className="2xl:text-[16px] lg:text-[11px] font-regular text-[#575757] mb-4">{plan.tagline}</p>

                  <div className="mb-[17px] mt-[17px] ">
                    <div className="flex items-baseline">
                      <span className="2xl:text-4xl lg:text-3xl font-bold text-[#000000]">
                        {formatPrice(plan.price, plan.interval).price}
                      </span>
                      <span className="text-sm font-regular text-[#575757] ml-1">
                        {formatPrice(plan.price, plan.interval).interval}
                      </span>
                    </div>
                    {isAnnual && <div className="text-xs text-blue-600 mt-1">Billed annually (${plan.price})</div>}
                  </div>
                </div>

                <div className="2xl:space-y-[19px] space-y-[10px] mb-6 flex-grow">
                  {plan.features.map((feature) => (
                    <div key={feature.id} className="flex items-start gap-[7px]">
                      <div className="w-5 h-5 rounded-full flex items-center justify-center mt-0.5 flex-shrink-0">
                        {feature.included ? (
                          <img
                            src="/assets/images/thumbs-up.jpg"
                            className="2xl:w-[18px] 2xl:h-[15px] lg:w-[13px] lg:h-[12px] lg:mb-1 2xl:mb-0 text-blue-600"
                          />
                        ) : (
                          <XCircle className="w-[14px] h-[15px] text-gray-400" />
                        )}
                      </div>
                      <span
                        className={`2xl:text-[16px] lg:text-[12px] font-regular ${feature.included ? 'text-[#575757]' : 'text-gray-400'}`}
                      >
                        {feature.name}
                      </span>
                    </div>
                  ))}
                </div>

                {plan.hasVAAdmin && (
                  <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg mb-6">
                    <div className="w-5 h-5 rounded bg-blue-500 flex items-center justify-center">
                      <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <span className="text-blue-700 text-sm font-medium">VA/Admin Portal Included</span>
                  </div>
                )}

                {plan.price === 0 ? (
                  // Enterprise Plus plan - Contact us pricing
                  <Button
                    onClick={handleBookCall}
                    className="w-full xl:text-[10px] 2xl:text-[14px] bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <Phone className="mr-1" />
                    BOOK A CALL
                  </Button>
                ) : (
                  // Regular plans
                  <Button
                    onClick={() => {
                      setSelectedPlan(plan)
                      handlePlanChange(plan)
                    }}
                    disabled={isCurrentPlan || isChanging}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium 2xl:text-[14px] xl:text-[10px] py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    {isChanging ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {billingData?.plan?.id ? 'Switching...' : 'Selecting...'}
                      </>
                    ) : isCurrentPlan ? (
                      'CURRENT PLAN'
                    ) : (
                      <>
                        {billingData?.plan?.id ? 'SWITCH PLAN' : 'SELECT PLAN'}
                        {/* <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg> */}
                        <img
                          src="/assets/images/button-arrow.svg"
                          className="xl:w-2.5 xl:h-2.5 2xl:w-4 2xl:h-4 2xl:ml-2 "
                          alt=""
                        />
                      </>
                    )}
                  </Button>
                )}
              </div>
            )
          })}
      </div>

      {/* Bottom Features */}
      {/* <div className="flex items-center justify-center gap-8 text-gray-600 mt-12">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-full border border-blue-500 flex items-center justify-center">
            <svg className="w-3 h-3 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <span className="text-sm">14-day free trial</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-full border border-blue-500 flex items-center justify-center">
            <svg className="w-3 h-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <span className="text-sm">No contracts</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-full border border-blue-500 flex items-center justify-center">
            <svg className="w-3 h-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
          </div>
          <span className="text-sm">Secure billing</span>
        </div>
      </div> */}

      {/* Payment Method Setup Modal */}
      {showPaymentSetup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Add Payment Method</h2>
                <Button variant="outline" onClick={() => setShowPaymentSetup(false)}>
                  Close
                </Button>
              </div>

              <PaymentMethodSetupMembership
                key="membership-payment-setup-new"
                onSuccess={handlePaymentMethodSuccess}
                onError={handlePaymentMethodError}
                onAddPaymentMethodRef={() => {}}
              />
            </div>
          </div>
        </div>
      )}

      {/* Cancellation Confirmation Dialog */}
      <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Subscription</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel your subscription? You will retain access to all features until the end of
              your current billing period (
              {subscriptionStatus?.currentPeriodEnd ? formatDate(subscriptionStatus.currentPeriodEnd) : 'end of period'}
              ).
              <br />
              <br />
              You can reactivate your subscription at any time before the period ends.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isCanceling}>Keep Subscription</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleCancelSubscription}
              disabled={isCanceling}
              className="bg-red-600 hover:bg-red-700"
            >
              {isCanceling ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Canceling...
                </>
              ) : (
                'Cancel Subscription'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default MembershipPage
