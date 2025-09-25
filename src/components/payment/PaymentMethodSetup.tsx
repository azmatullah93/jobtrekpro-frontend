import React, { useState } from 'react'
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { stripePromise } from '@/lib/stripe'
import { billingApi } from '@/lib/billingApi'
import { useToast } from '@/hooks/use-toast'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'

const cardElementOptions = {
  style: {
    base: {
      fontSize: '16px',
      color: '#424770',
      '::placeholder': {
        color: '#aab7c4',
      },
    },
    invalid: {
      color: '#9e2146',
    },
  },
}

interface PaymentMethodSetupProps {
  onSuccess: (message: string) => void
  onError: (message: string) => void
  onSkip: () => void
  onPaymentStateChange: (canComplete: boolean) => void
  onAddPaymentMethodRef: (ref: (() => Promise<void>) | null) => void
  showSkipOption?: boolean
}

const PaymentMethodForm: React.FC<{
  onSuccess: (message: string) => void
  onError: (message: string) => void
  onSkip: () => void
  onPaymentStateChange: (canComplete: boolean) => void
  onAddPaymentMethodRef: (ref: (() => Promise<void>) | null) => void
  showSkipOption?: boolean
}> = ({ onSuccess, onError, onSkip, onPaymentStateChange, onAddPaymentMethodRef, showSkipOption = true }) => {
  const stripe = useStripe()
  const elements = useElements()
  const [loading, setLoading] = useState(false)
  const [skipPayment, setSkipPayment] = useState(false)
  const [cardComplete, setCardComplete] = useState(false)
  
  // Debug logging
  console.log('PaymentMethodForm - showSkipOption:', showSkipOption)
  const { toast } = useToast()

  // Update parent component when payment state changes
  React.useEffect(() => {
    // Can complete if skip is checked OR if card is complete
    const canComplete = skipPayment || cardComplete
    onPaymentStateChange(canComplete)
  }, [skipPayment, cardComplete, onPaymentStateChange])

  // Store the addPaymentMethod function for parent to call
  const addPaymentMethod = React.useCallback(async () => {
    if (!stripe || !elements) {
      onError('Stripe is not loaded')
      return
    }

    setLoading(true)

    try {
      // Check if user has existing payment methods
      const { paymentMethods } = await billingApi.getPaymentMethods()
      const hasExistingPaymentMethods = paymentMethods.length > 0

      // Get client secret from backend
      const { clientSecret } = await billingApi.setupPaymentMethod()
      
      // Confirm setup intent
      const { error, setupIntent } = await stripe.confirmCardSetup(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement)!,
          billing_details: {
            name: 'User Name', // You can get this from user profile
            email: 'user@example.com', // You can get this from user profile
          },
        },
      })

      if (error) {
        onError(error.message || 'Payment method setup failed')
      } else {
        // If this is the first payment method, set it as default
        if (!hasExistingPaymentMethods && setupIntent?.payment_method) {
          try {
            await billingApi.setDefaultPaymentMethod(setupIntent.payment_method as string)
            console.log('Set first payment method as default')
          } catch (error) {
            console.error('Failed to set default payment method:', error)
            // Don't fail the whole operation if setting default fails
          }
        }
        onSuccess('Payment method added successfully!')
      }
    } catch (error: any) {
      onError(error.message || 'An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }, [stripe, elements, onError, onSuccess])

  // Expose the function to parent
  React.useEffect(() => {
    onAddPaymentMethodRef(addPaymentMethod)
  }, [addPaymentMethod, onAddPaymentMethodRef])

  const handleCardChange = (event: any) => {
    setCardComplete(event.complete)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (skipPayment) {
      onSkip()
      return
    }

    if (!stripe || !elements) {
      onError('Stripe is not loaded')
      return
    }

    if (!cardComplete) {
      onError('Please complete the card information')
      return
    }

    setLoading(true)

    try {
      // Check if user has existing payment methods
      const { paymentMethods } = await billingApi.getPaymentMethods()
      const hasExistingPaymentMethods = paymentMethods.length > 0

      // Get client secret from backend
      const { clientSecret } = await billingApi.setupPaymentMethod()
      
      // Confirm setup intent
      const { error, setupIntent } = await stripe.confirmCardSetup(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement)!,
          billing_details: {
            name: 'User Name', // You can get this from user profile
            email: 'user@example.com', // You can get this from user profile
          },
        },
      })

      if (error) {
        onError(error.message || 'Payment method setup failed')
      } else {
        // If this is the first payment method, set it as default
        if (!hasExistingPaymentMethods && setupIntent?.payment_method) {
          try {
            await billingApi.setDefaultPaymentMethod(setupIntent.payment_method as string)
            console.log('Set first payment method as default')
          } catch (error) {
            console.error('Failed to set default payment method:', error)
            // Don't fail the whole operation if setting default fails
          }
        }
        onSuccess('Payment method added successfully!')
      }
    } catch (error: any) {
      onError(error.message || 'An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-semibold text-black">Card Information</label>
        <div className="p-3 border border-[#686D76] rounded-[10px] bg-white">
          <CardElement 
            options={cardElementOptions}
            onChange={handleCardChange}
          />
        </div>
      </div>
      
      {/* Skip Payment Option - Only show if showSkipOption is true */}
      {showSkipOption === true && (
        <div className="flex items-center space-x-2">
          <Checkbox 
            id="skip-payment" 
            checked={skipPayment}
            onCheckedChange={(checked) => setSkipPayment(checked as boolean)}
          />
          <label 
            htmlFor="skip-payment" 
            className="text-sm text-gray-700 cursor-pointer"
          >
            Skip adding card details for now and continue setup
          </label>
        </div>
      )}

      {/* Submit Button */}
      <div className="pt-4">
        <Button
          type="submit"
          disabled={(!showSkipOption && !cardComplete) || (showSkipOption && !skipPayment && !cardComplete) || loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
              {showSkipOption && skipPayment ? 'Skipping...' : 'Adding Payment Method...'}
            </>
          ) : (
            showSkipOption && skipPayment ? 'Skip Payment Setup' : 'Add Payment Method'
          )}
        </Button>
      </div>
    </form>
  )
}

const PaymentMethodSetup: React.FC<PaymentMethodSetupProps> = ({ 
  onSuccess, 
  onError, 
  onSkip, 
  onPaymentStateChange,
  onAddPaymentMethodRef,
  showSkipOption = true
}) => {
  // Debug logging
  console.log('PaymentMethodSetup - showSkipOption:', showSkipOption)
  
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[24px] font-semibold text-[#000000] mb-2">Payment Information</h2>
        <p className="text-gray-600 mb-4">Add a payment method to continue after your trial ends.</p>
      </div>
      
      <Elements stripe={stripePromise}>
        <PaymentMethodForm 
          onSuccess={onSuccess} 
          onError={onError} 
          onSkip={onSkip}
          onPaymentStateChange={onPaymentStateChange}
          onAddPaymentMethodRef={onAddPaymentMethodRef}
          showSkipOption={showSkipOption}
        />
      </Elements>
    </div>
  )
}

export default PaymentMethodSetup