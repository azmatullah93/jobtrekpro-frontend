import { useState, useEffect } from 'react'
import { membershipApi } from '@/lib/membershipApi'
import { Plan, SubscriptionStatus, BillingData, UsageData, BillingHistory, PaymentMethod, PaymentMethodsResponse } from '@/types/membership'

export const useMembership = () => {
  const [plans, setPlans] = useState<Plan[]>([])
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatus | null>(null)
  const [billingData, setBillingData] = useState<BillingData | null>(null)
  const [usageData, setUsageData] = useState<UsageData | null>(null)
  const [billingHistory, setBillingHistory] = useState<BillingHistory | null>(null)
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([])
  const [defaultPaymentMethod, setDefaultPaymentMethodState] = useState<PaymentMethod | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadMembershipData = async () => {
    try {
      setError(null)
      const [plansResponse, statusResponse, billingResponse, usageResponse, paymentMethodsResponse] = await Promise.all([
        membershipApi.getPlans(),
        membershipApi.getSubscriptionStatus(),
        membershipApi.getBillingData(),
        membershipApi.getUsageData(),
        membershipApi.getPaymentMethods()
      ])

      setPlans(plansResponse.plans)
      setSubscriptionStatus(statusResponse)
      setBillingData(billingResponse.billingData)
      setUsageData(billingResponse.billingData.planUsage)
      setPaymentMethods(paymentMethodsResponse.paymentMethods)
      setDefaultPaymentMethodState(paymentMethodsResponse.defaultPaymentMethod)
    } catch (err: any) {
      setError(err.message || 'Failed to load membership data')
    } finally {
      setLoading(false)
    }
  }

  const loadBillingHistory = async (page = 1, limit = 10) => {
    try {
      const history = await membershipApi.getBillingHistory(page, limit)
      setBillingHistory(history)
    } catch (err: any) {
      setError(err.message || 'Failed to load billing history')
    }
  }

  const changePlan = async (planId: string) => {
    try {
      setError(null)
      const result = await membershipApi.changePlan(planId)
      if (result.success) {
        // Reload data to reflect changes
        await loadMembershipData()
      }
      return result
    } catch (err: any) {
      setError(err.message || 'Failed to change plan')
      throw err
    }
  }

  const selectPlan = async (planId: string) => {
    try {
      setError(null)
      const result = await membershipApi.selectPlan(planId)
      if (result.success) {
        // Reload data to reflect changes
        await loadMembershipData()
      }
      return result
    } catch (err: any) {
      setError(err.message || 'Failed to select plan')
      throw err
    }
  }

  const cancelSubscription = async () => {
    try {
      setError(null)
      const result = await membershipApi.cancelSubscription()
      if (result.success) {
        await loadMembershipData()
      }
      return result
    } catch (err: any) {
      setError(err.message || 'Failed to cancel subscription')
      throw err
    }
  }

  const reactivateSubscription = async () => {
    try {
      setError(null)
      const result = await membershipApi.reactivateSubscription()
      if (result.success) {
        await loadMembershipData()
      }
      return result
    } catch (err: any) {
      setError(err.message || 'Failed to reactivate subscription')
      throw err
    }
  }

  const setDefaultPaymentMethod = async (paymentMethodId: string) => {
    try {
      setError(null)
      const result = await membershipApi.setDefaultPaymentMethod(paymentMethodId)
      if (result.success) {
        await loadMembershipData()
      }
      return result
    } catch (err: any) {
      setError(err.message || 'Failed to set default payment method')
      throw err
    }
  }

  const removePaymentMethod = async (paymentMethodId: string) => {
    try {
      setError(null)
      const result = await membershipApi.deletePaymentMethod(paymentMethodId)
      if (result.success) {
        await loadMembershipData()
      }
      return result
    } catch (err: any) {
      setError(err.message || 'Failed to remove payment method')
      throw err
    }
  }

  useEffect(() => {
    loadMembershipData()
  }, [])

  return {
    plans,
    subscriptionStatus,
    billingData,
    usageData,
    billingHistory,
    paymentMethods,
    defaultPaymentMethod,
    loading,
    error,
    loadMembershipData,
    loadBillingHistory,
    changePlan,
    selectPlan,
    cancelSubscription,
    reactivateSubscription,
    setDefaultPaymentMethod,
    removePaymentMethod
  }
}
