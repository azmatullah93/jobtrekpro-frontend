import React, { useState } from 'react'
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { useToast } from '@/hooks/use-toast'
import { CreditCard, Loader2 } from 'lucide-react'

interface StripeCardInputProps {
  clientId: string
  clientName: string
  onSuccess: () => void
  onCancel: () => void
}

const StripeCardInput: React.FC<StripeCardInputProps> = ({ 
  clientId, 
  clientName, 
  onSuccess, 
  onCancel 
}) => {
  const stripe = useStripe()
  const elements = useElements()
  const { toast } = useToast()
  const [processing, setProcessing] = useState(false)
  const [billingDetails, setBillingDetails] = useState({
    name: '',
    email: '',
    address: {
      postal_code: ''
    }
  })

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!stripe || !elements) {
      return
    }

    const cardElement = elements.getElement(CardElement)
    if (!cardElement) {
      return
    }

    setProcessing(true)

    try {
      // Create payment method
      const { error, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
        billing_details: billingDetails,
      })

      if (error) {
        console.error('Error creating payment method:', error)
        toast({
          title: 'Error',
          description: error.message || 'Failed to process payment method',
          variant: 'destructive'
        })
        return
      }

      // Send payment method to backend to attach to customer
      console.log('Attaching payment method:', paymentMethod.id, 'to client:', clientId)
      
      const token = localStorage.getItem('token')
      const apiUrl = import.meta.env.VITE_API_URL
      const response = await fetch(`${apiUrl}/api/clients/${clientId}/attach-payment-method`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          paymentMethodId: paymentMethod.id
        })
      })

      console.log('API response status:', response.status)
      
      if (!response.ok) {
        const errorText = await response.text()
        console.error('API error response:', errorText)
        throw new Error(`Failed to save payment method: ${errorText}`)
      }

      const result = await response.json()
      console.log('Payment method attached successfully:', result)

      toast({
        title: 'Success',
        description: 'Payment method added successfully'
      })

      onSuccess()
    } catch (error: any) {
      console.error('Error:', error)
      toast({
        title: 'Error',
        description: error.message || 'Failed to add payment method',
        variant: 'destructive'
      })
    } finally {
      setProcessing(false)
    }
  }

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '14px',
        color: '#000000',
        '::placeholder': {
          color: '#6b7280',
        },
      },
      invalid: {
        color: '#ef4444',
      },
    },
    hidePostalCode: true,
    disableLink: true,
  }

  return (
    <div className="space-y-4 p-4 border rounded-lg bg-blue-50 border-blue-200">
      <div className="flex items-center gap-2 text-blue-600 mb-3">
        <CreditCard className="h-5 w-5" />
        <span className="font-medium">Secure Card Entry for {clientName}</span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* <div>
          <Label>Cardholder Name</Label>
          <Input
            value={billingDetails.name}
            onChange={(e) => setBillingDetails(prev => ({ 
              ...prev, 
              name: e.target.value 
            }))}
            placeholder="John Doe"
            required
          />
        </div> */}

        {/* <div>
          <Label>Email (Optional)</Label>
          <Input
            type="email"
            value={billingDetails.email}
            onChange={(e) => setBillingDetails(prev => ({ 
              ...prev, 
              email: e.target.value 
            }))}
            placeholder="john@example.com"
          />
        </div> */}

        {/* <div>
          <Label>ZIP Code</Label>
          <Input
            value={billingDetails.address.postal_code}
            onChange={(e) => setBillingDetails(prev => ({ 
              ...prev, 
              address: { postal_code: e.target.value } 
            }))}
            placeholder="12345"
            required
          />
        </div> */}

        <div>
          <Label>Card Details</Label>
          <div className="mt-2 p-3 border rounded-md bg-white">
            <CardElement options={cardElementOptions} />
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={processing}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={!stripe || processing}
            className="flex-1"
          >
            {processing ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              'Save Payment Method'
            )}
          </Button>
        </div>
      </form>

      <div className="text-xs text-muted-foreground space-y-1">
        <p>✅ Secured by Stripe - Your card details are encrypted</p>
        <p>✅ PCI DSS Level 1 Compliant</p>
        <p>✅ No card data stored on our servers</p>
      </div>
    </div>
  )
}

export default StripeCardInput
