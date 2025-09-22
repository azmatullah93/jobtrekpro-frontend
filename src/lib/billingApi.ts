const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

class BillingApi {
  private baseURL: string

  constructor() {
    this.baseURL = API_BASE_URL
  }

  // Helper method to make authenticated requests
  private async request(endpoint: string, options: RequestInit = {}) {
    const token = localStorage.getItem('token')
    
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers,
      },
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Request failed')
    }

    return response.json()
  }

  // Get available plans
  async getPlans() {
    return this.request('/api/billing/plans')
  }

  // Get subscription status
  async getSubscriptionStatus() {
    return this.request('/api/billing/owners/subscription-status')
  }

  // Get billing data
  async getBillingData() {
    return this.request('/api/billing/owners/billing-data')
  }

  // Get plan usage
  async getPlanUsage() {
    return this.request('/api/billing/plans/usage')
  }

  // Setup payment method
  async setupPaymentMethod() {
    return this.request('/api/billing/owners/add-payment-method', {
      method: 'POST',
    })
  }

  // Change plan
  async changePlan(planId: string) {
    return this.request('/api/billing/owners/change-plan', {
      method: 'POST',
      body: JSON.stringify({ planId }),
    })
  }

  // Check permission
  async checkPermission(action: string) {
    return this.request(`/api/billing/plans/permissions/${action}`)
  }

  // Get payment methods
  async getPaymentMethods() {
    return this.request('/api/billing/payment-methods')
  }

  // Set default payment method
  async setDefaultPaymentMethod(paymentMethodId: string) {
    return this.request('/api/billing/payment-methods/set-default', {
      method: 'POST',
      body: JSON.stringify({ paymentMethodId }),
    })
  }

  // Remove payment method
  async removePaymentMethod(paymentMethodId: string) {
    return this.request(`/api/billing/payment-methods/${paymentMethodId}`, {
      method: 'DELETE',
    })
  }
}

export const billingApi = new BillingApi()
