export interface PlanFeature {
  id: string
  name: string
  included: boolean
  limit?: number
}

export interface Plan {
  id: string
  name: string
  tagline: string
  price: number
  priceId: string
  interval: 'month' | 'year'
  features: PlanFeature[]
  limits: {
    users: number | null
    jobs?: number | null
    clients?: number | null
    storage?: number | null
    apiCalls?: number | null
  }
  permissions: string[]
  isPopular?: boolean
  hasVAAdmin?: boolean
}

export interface SubscriptionStatus {
  subscriptionStatus: 'trialing' | 'trialing_ending_soon' | 'trial_ended' | 'active' | 'past_due' | 'canceled'
  trialEndsAt?: string
  currentPlanId?: string
  needsPlanSelection?: boolean
  cancelAtPeriodEnd?: boolean
  currentPeriodEnd?: string
  isActive?: boolean
  canUseApp?: boolean
}

export interface BillingData {
  stripeCustomerId: string
  stripeSubscriptionId: string
  subscriptionStatus: string
  currentPlanId: string
  currentPriceId: string
  trialEndsAt?: string
  planUsage: UsageData
  plan: Plan
  paymentMethod?: {
    id: string
    type: string
    card?: {
      brand: string
      last4: string
      expMonth: number
      expYear: number
    }
  }
}

export interface UsageData {
  users: number
  jobs: number
  clients: number
  storage: number
  apiCalls: number
}

export interface Invoice {
  id: string
  number: string
  status: string
  amount: number
  currency: string
  created: string
  dueDate?: string
  paidAt?: string
  downloadUrl?: string
}

export interface BillingHistory {
  invoices: Invoice[]
  hasMore: boolean
  totalCount: number
}

export interface PaymentMethod {
  id: string
  type: string
  card?: {
    brand: string
    last4: string
    exp_month: number
    exp_year: number
  } | null
  isDefault: boolean
}

export interface PaymentMethodsResponse {
  paymentMethods: PaymentMethod[]
  defaultPaymentMethod: PaymentMethod | null
}