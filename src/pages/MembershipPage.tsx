import React, { useState, useEffect } from 'react'
import { useMembership } from '@/hooks/useMembership'
import { useToast } from '@/hooks/use-toast'
import { Button } from '@/components/ui/button'
import { Loader2, CreditCard, Download, AlertTriangle, CheckCircle, XCircle, Phone } from 'lucide-react'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
    formatPrice,
    getTrialDaysLeft,
    getTrialProgress,
    getStatusColor,
    getStatusText,
    formatCardNumber,
    getCardBrandColor,
    formatDate,
    formatCurrency,
    getUsagePercentage,
    isUsageNearLimit
} from '@/lib/membershipUtils'
import { Plan } from '@/types/membership'
import PaymentMethodSetup from '@/components/payment/PaymentMethodSetup'
import PaymentMethodManager from '@/components/payment/PaymentMethodManager'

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
            const result = await changePlan(plan.id)
            toast({
                title: 'Success',
                description: result.message || 'Plan changed successfully',
                variant: 'default'
            })
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to change plan',
                variant: 'destructive'
            })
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
            <div className="container-fluid mx-auto p-8 bg-gray-50 min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
                    <p className="text-gray-600">Loading membership information...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="container-fluid mx-auto p-8 bg-gray-50 min-h-screen">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Membership</h1>
                <p className="text-gray-600">Manage your subscription, trial, and billing preferences.</p>
            </div>

            {/* Trial Status and Current Plan */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                {/* Trial Status */}
                {billingData?.subscriptionStatus === 'trialing' && (
                    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                        <div className={`${getStatusColor(billingData.subscriptionStatus as any)} text-white px-4 py-2 rounded-full text-sm font-medium inline-block mb-4`}>
                            {getStatusText(billingData.subscriptionStatus as any)}
                        </div>

                        <div className="mb-6">
                            {billingData.trialEndsAt && (
                                <>
                                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                                        {getTrialDaysLeft(billingData.trialEndsAt)} days left
                                        <span className="text-gray-500 font-normal">(ends {formatDate(billingData.trialEndsAt)})</span>
                                    </h2>

                                    <div className="mb-4">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="text-sm font-medium text-gray-700">Free Trial</span>
                                            <span className="text-sm text-gray-500">{getTrialDaysLeft(billingData.trialEndsAt)} days left</span>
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
                                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                            <div className="space-y-2">
                                                <p className="text-sm text-blue-800 font-medium">
                                                    You'll be automatically charged for the {billingData.plan.name} plan after your 14-day trial ends.
                                                </p>
                                                <div className="text-xs text-blue-700 space-y-1">
                                                    <p>• You can cancel anytime during or after the trial</p>
                                                    <p>• Switch between plans at any time</p>
                                                    <p>
                                                        • Selected plan: {billingData.plan.name} (${billingData.plan.price}
                                                        /{billingData.plan.interval === 'year' ? 'year' : 'month'})
                                                    </p>
                                                </div>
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
                    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                        <div className={`${getStatusColor(billingData.subscriptionStatus as any)} text-white px-4 py-2 rounded-full text-sm font-medium inline-block mb-4`}>
                            {billingData.plan.name} ({billingData.plan.interval})
                        </div>

                        <h2 className="text-xl font-bold text-gray-900 mb-4">Current Plan</h2>

                        <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div className="font-medium text-gray-700">Status</div>
                                <div className="font-medium text-gray-700">Amount</div>
                            </div>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div className="text-gray-900">{getStatusText(billingData.subscriptionStatus as any)}</div>
                                <div className="text-gray-900">{formatPrice(billingData.plan.price, billingData.plan.interval)}</div>
                            </div>

                            {billingData.trialEndsAt && (
                                <>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div className="font-medium text-gray-700">Trial Started</div>
                                        <div className="font-medium text-gray-700">Trial Ends</div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div className="text-gray-900">{formatDate(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())}</div>
                                        <div className="text-gray-900">{formatDate(billingData.trialEndsAt)}</div>
                                    </div>
                                </>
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
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={handleReactivateSubscription}
                                        className="ml-auto"
                                    >
                                        Reactivate
                                    </Button>
                                </div>
                            )}

                            {/* {billingData && billingData.subscriptionStatus === 'active' && !subscriptionStatus?.cancelAtPeriodEnd && ( */}
                            {/* Cancellation Section - Show for active subscriptions */}
                            {billingData && (billingData.subscriptionStatus === 'active' || billingData.subscriptionStatus === 'trialing') && !subscriptionStatus?.cancelAtPeriodEnd && (
                                <div className="pt-4 border-t border-gray-200">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="text-sm font-medium text-gray-900">Cancel Subscription</h3>
                                            <p className="text-xs text-gray-500 mt-1">
                                                Cancel your subscription and retain access until the end of your billing period.
                                            </p>
                                        </div>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => setShowCancelDialog(true)}
                                            className="text-red-600 border-red-300 hover:bg-red-50"
                                        >
                                            Cancel Subscription
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Usage Tracking */}
            {usageData && billingData && (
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
                                    className={`h-2 rounded-full transition-all duration-300 ${isUsageNearLimit(usageData.users, billingData.plan.limits.users)
                                        ? 'bg-red-500'
                                        : 'bg-blue-500'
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
                                    className={`h-2 rounded-full transition-all duration-300 ${isUsageNearLimit(usageData.jobs, billingData.plan.limits.jobs)
                                        ? 'bg-red-500'
                                        : 'bg-green-500'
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
                                    className={`h-2 rounded-full transition-all duration-300 ${isUsageNearLimit(usageData.clients, billingData.plan.limits.clients)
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
                                    className={`h-2 rounded-full transition-all duration-300 ${isUsageNearLimit(usageData.apiCalls, billingData.plan.limits.apiCalls)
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
                <span className={`text-sm font-medium ${!isAnnual ? 'text-blue-600' : 'text-gray-600'}`}>
                    Monthly
                </span>
                <button
                    onClick={() => setIsAnnual(!isAnnual)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isAnnual ? 'bg-blue-600' : 'bg-gray-300'
                        }`}
                >
                    <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isAnnual ? 'translate-x-6' : 'translate-x-1'
                            }`}
                    />
                </button>
                <span className={`text-sm font-medium ${isAnnual ? 'text-blue-600' : 'text-gray-600'}`}>
                    Annual
                </span>
                <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded">
                    Save 20%
                </span>
            </div>

            {/* Plans Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {plans
                    .filter(plan => isAnnual ? plan.interval === 'year' : plan.interval === 'month')
                    .map((plan) => {
                        const isCurrentPlan = billingData?.plan.id === plan.id
                        const isChanging = isChangingPlan && selectedPlan?.id === plan.id

                        return (
                            <div key={plan.id} className={`bg-white rounded-lg p-6 shadow-sm border-2 relative ${isCurrentPlan ? 'border-orange-400' : 'border-gray-200'}`}>
                                {isCurrentPlan && (
                                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                                        <div className="bg-orange-400 text-white px-3 py-1 rounded-full text-xs font-medium">
                                            Current Plan
                                        </div>
                                    </div>
                                )}

                                {plan.isPopular && (
                                    <div className="absolute -top-3 right-4">
                                        <div className="bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-medium">
                                            Popular
                                        </div>
                                    </div>
                                )}

                                <div className="mb-6">
                                    <h3 className="text-xl font-bold text-gray-900 mb-1">{plan.name}</h3>
                                    <p className="text-gray-600 text-sm mb-4">{plan.tagline}</p>

                                    <div className="mb-6">
                                        {plan.price === 0 ? (
                                            <span className="text-2xl font-bold text-gray-900">
                                                Contact us
                                            </span>
                                        ) : (
                                            <>
                                                <span className="text-3xl font-bold text-gray-900">
                                                    {formatPrice(plan.price, plan.interval)}
                                                </span>
                                                {isAnnual && (
                                                    <div className="text-xs text-blue-600 mt-1">
                                                        Billed annually (${plan.price})
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-3 mb-8">
                                    {plan.features.map((feature) => (
                                        <div key={feature.id} className="flex items-start gap-3">
                                            <div className={`w-5 h-5 rounded-full flex items-center justify-center mt-0.5 flex-shrink-0 ${feature.included ? 'bg-blue-100' : 'bg-gray-100'
                                                }`}>
                                                {feature.included ? (
                                                    <CheckCircle className="w-3 h-3 text-blue-600" />
                                                ) : (
                                                    <XCircle className="w-3 h-3 text-gray-400" />
                                                )}
                                            </div>
                                            <span className={`text-sm ${feature.included ? 'text-gray-700' : 'text-gray-400'}`}>
                                                {feature.name}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                {plan.hasVAAdmin && (
                                    <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg mb-6">
                                        <div className="w-5 h-5 rounded bg-blue-500 flex items-center justify-center">
                                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                                            </svg>
                                        </div>
                                        <span className="text-blue-700 text-sm font-medium">VA/Admin Portal Included</span>
                                    </div>
                                )}

                                {plan.price === 0 ? (
                                    // Enterprise Plus plan - Contact us pricing
                                    <Button
                                        onClick={handleBookCall}
                                        className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                                    >
                                        <Phone className="w-4 h-4" />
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
                                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                                    >
                                        {isChanging ? (
                                            <>
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                Switching...
                                            </>
                                        ) : isCurrentPlan ? (
                                            'CURRENT PLAN'
                                        ) : (
                                            <>
                                                SWITCH PLAN
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                </svg>
                                            </>
                                        )}
                                    </Button>
                                )}
                            </div>
                        )
                    })}
            </div>

            {/* Bottom Features */}
            <div className="flex items-center justify-center gap-8 text-gray-600 mt-12">
                <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full border border-blue-500 flex items-center justify-center">
                        <svg className="w-3 h-3 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <span className="text-sm">14-day free trial</span>
                </div>

                <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full border border-blue-500 flex items-center justify-center">
                        <svg className="w-3 h-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <span className="text-sm">No contracts</span>
                </div>

                <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full border border-blue-500 flex items-center justify-center">
                        <svg className="w-3 h-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                    </div>
                    <span className="text-sm">Secure billing</span>
                </div>
            </div>

            {/* Payment Method Setup Modal */}
            {showPaymentSetup && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-bold">Add Payment Method</h2>
                                <Button
                                    variant="outline"
                                    onClick={() => setShowPaymentSetup(false)}
                                >
                                    Close
                                </Button>
                            </div>

                            <PaymentMethodSetup
                                key="membership-payment-setup"
                                onSuccess={handlePaymentMethodSuccess}
                                onError={handlePaymentMethodError}
                                onSkip={handlePaymentMethodSkip}
                                onPaymentStateChange={() => { }}
                                onAddPaymentMethodRef={() => { }}
                                showSkipOption={false}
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
                            Are you sure you want to cancel your subscription? You will retain access to all features until the end of your current billing period ({subscriptionStatus?.currentPeriodEnd ? formatDate(subscriptionStatus.currentPeriodEnd) : 'end of period'}).
                            <br /><br />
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
    );
};

export default MembershipPage;