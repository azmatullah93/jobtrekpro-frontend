import React, { useState } from 'react'
import PaymentMethodSetup from './PaymentMethodSetup'
import { useToast } from '@/hooks/use-toast'
import { Button } from '@/components/ui/button'

const PaymentDemo: React.FC = () => {
  const [showPaymentForm, setShowPaymentForm] = useState(false)
  const { toast } = useToast()

  const handleSuccess = (message: string) => {
    toast({
      title: 'Success',
      description: message,
      variant: 'default'
    })
    setShowPaymentForm(false)
  }

  const handleError = (message: string) => {
    toast({
      title: 'Error',
      description: message,
      variant: 'destructive'
    })
  }

  const handleSkip = () => {
    toast({
      title: 'Payment Skipped',
      description: 'You can add a payment method later in your account settings.',
      variant: 'default'
    })
    setShowPaymentForm(false)
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Payment Method Demo</h1>
        <p className="text-gray-600">Test the Stripe payment method setup with skip functionality</p>
      </div>

      {!showPaymentForm ? (
        <div className="text-center">
          <Button 
            onClick={() => setShowPaymentForm(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            Add Payment Method
          </Button>
        </div>
      ) : (
        <PaymentMethodSetup 
          onSuccess={handleSuccess}
          onError={handleError}
          onSkip={handleSkip}
        />
      )}
    </div>
  )
}

export default PaymentDemo
