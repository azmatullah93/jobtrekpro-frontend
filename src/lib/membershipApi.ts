import { billingApi } from './billingApi'
import { Plan, SubscriptionStatus, BillingData, UsageData, BillingHistory, PaymentMethod, PaymentMethodsResponse } from '@/types/membership'

class MembershipApi {
  // Get all available plans
  async getPlans(): Promise<{ plans: Plan[] }> {
    return billingApi.getPlans()
  }

  // Get current subscription status
  async getSubscriptionStatus(): Promise<SubscriptionStatus> {
    return billingApi.getSubscriptionStatus()
  }

  // Get detailed billing data
  async getBillingData(): Promise<{ success: boolean; billingData: BillingData }> {
    return billingApi.getBillingData()
  }

  // Get usage data
  async getUsageData(): Promise<{ usage: UsageData }> {
    return billingApi.getPlanUsage()
  }

  // Change subscription plan
  async changePlan(planId: string): Promise<{ success: boolean; message: string }> {
    return billingApi.changePlan(planId)
  }

  // Select a plan (for users without a plan)
  async selectPlan(planId: string): Promise<{ success: boolean; message: string }> {
    const baseUrl = import.meta.env.VITE_API_URL
    const response = await fetch(`${baseUrl}/api/billing/owners/select-plan`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({ planId })
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Failed to select plan')
    }

    return response.json()
  }

  // Cancel subscription
  async cancelSubscription(): Promise<{ success: boolean; message: string }> {
    const baseUrl = import.meta.env.VITE_API_URL
    const response = await fetch(`${baseUrl}/api/billing/owners/cancel-subscription`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Failed to cancel subscription')
    }

    return response.json()
  }

  // Reactivate subscription
  async reactivateSubscription(): Promise<{ success: boolean; message: string }> {
    const baseUrl = import.meta.env.VITE_API_URL
    const response = await fetch(`${baseUrl}/api/billing/owners/reactivate-subscription`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Failed to reactivate subscription')
    }

    return response.json()
  }

  // Get billing history
  async getBillingHistory(page = 1, limit = 10): Promise<BillingHistory> {
    const baseUrl = import.meta.env.VITE_API_URL
    const response = await fetch(`${baseUrl}/api/billing/owners/billing-history?page=${page}&limit=${limit}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Failed to fetch billing history')
    }

    return response.json()
  }

  // Download invoice
  async downloadInvoice(invoiceId: string): Promise<{ downloadUrl: string }> {
    const baseUrl = import.meta.env.VITE_API_URL
    const response = await fetch(`${baseUrl}/api/billing/owners/invoices/${invoiceId}/download`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Failed to download invoice')
    }

    return response.json()
  }

  // Update payment method
  async updatePaymentMethod(): Promise<{ clientSecret: string }> {
    return billingApi.setupPaymentMethod()
  }

  // Get payment methods
  async getPaymentMethods(): Promise<PaymentMethodsResponse> {
    return billingApi.getPaymentMethods()
  }

  // Set default payment method
  async setDefaultPaymentMethod(paymentMethodId: string): Promise<{ success: boolean; message: string }> {
    return billingApi.setDefaultPaymentMethod(paymentMethodId)
  }

  // Delete payment method
  async deletePaymentMethod(paymentMethodId: string): Promise<{ success: boolean; message: string }> {
    return billingApi.removePaymentMethod(paymentMethodId)
  }
}

export const membershipApi = new MembershipApi()
