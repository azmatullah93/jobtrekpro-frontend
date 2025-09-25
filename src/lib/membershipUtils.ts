import { Plan, SubscriptionStatus, UsageData } from '@/types/membership'

export const formatPrice = (price: number, interval: string): { price: string; interval: string } => {
  return {
    price: `$${price}`,
    interval: `/${interval}`
  }
}

export const calculateSavings = (monthlyPrice: number, annualPrice: number): number => {
  const monthlyTotal = monthlyPrice * 12
  const annualTotal = annualPrice * 12
  return Math.round(((monthlyTotal - annualTotal) / monthlyTotal) * 100)
}

export const getTrialDaysLeft = (trialEndsAt: string): number => {
  const now = new Date()
  const trialEnd = new Date(trialEndsAt)
  const diffTime = trialEnd.getTime() - now.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return Math.max(0, diffDays)
}

export const getTrialProgress = (trialEndsAt: string, trialDurationDays = 14): number => {
  const daysLeft = getTrialDaysLeft(trialEndsAt)
  const daysUsed = trialDurationDays - daysLeft
  return Math.min(100, (daysUsed / trialDurationDays) * 100)
}

export const getStatusColor = (status: SubscriptionStatus['subscriptionStatus']): string => {
  switch (status) {
    case 'trialing':
      return 'bg-blue-600'
    case 'trialing_ending_soon':
      return 'bg-orange-500'
    case 'trial_ended':
      return 'bg-red-600'
    case 'active':
      return 'bg-green-600'
    case 'past_due':
      return 'bg-red-600'
    case 'canceled':
      return 'bg-gray-600'
    default:
      return 'bg-gray-600'
  }
}

export const getStatusText = (status: SubscriptionStatus['subscriptionStatus']): string => {
  switch (status) {
    case 'trialing':
      return `You're on a 14-day free trial`
    case 'trialing_ending_soon':
      return 'Trial Ending Soon'
    case 'trial_ended':
      return 'Trial Ended'
    case 'active':
      return 'Active'
    case 'past_due':
      return 'Past Due'
    case 'canceled':
      return 'Canceled'
    default:
      return 'Unknown'
  }
}

export const getUsagePercentage = (current: number, limit: number | null): number => {
  if (limit === null) return 0 // Unlimited
  return Math.min((current / limit) * 100, 100)
}

export const isUsageNearLimit = (current: number, limit: number | null, threshold = 80): boolean => {
  if (limit === null) return false // Unlimited
  return (current / limit) * 100 >= threshold
}

export const formatCardNumber = (last4: string, brand: string): string => {
  return `**** **** **** ${last4}`
}

export const getCardBrandColor = (brand: string): string => {
  switch (brand.toLowerCase()) {
    case 'visa':
      return 'bg-blue-600'
    case 'mastercard':
      return 'bg-red-600'
    case 'amex':
      return 'bg-green-600'
    case 'discover':
      return 'bg-orange-600'
    default:
      return 'bg-gray-600'
  }
}

export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

export const formatCurrency = (amount: number, currency = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(amount / 100) // Assuming amount is in cents
}

export const getPlanDisplayName = (plan: Plan, isAnnual: boolean): string => {
  const price = isAnnual ? plan.price : plan.price
  const interval = isAnnual ? 'year' : 'month'
  return `${plan.name} (${formatPrice(price, interval)})`
}

export const canUpgrade = (currentPlan: Plan | null, targetPlan: Plan): boolean => {
  if (!currentPlan) return true
  return targetPlan.price > currentPlan.price
}

export const canDowngrade = (currentPlan: Plan | null, targetPlan: Plan): boolean => {
  if (!currentPlan) return false
  return targetPlan.price < currentPlan.price
}
