import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { loadStripe } from '@stripe/stripe-js'
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements
} from '@stripe/react-stripe-js'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, CheckCircle, XCircle, CreditCard } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY)

interface PaymentSetupFormProps {
  clientSecret: string
  onSuccess: () => void
  onError: (error: string) => void
}

function PaymentSetupForm({ clientSecret, onSuccess, onError }: PaymentSetupFormProps) {
  const stripe = useStripe()
  const elements = useElements()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!stripe || !elements) {
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const { error } = await stripe.confirmSetup({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/client/payment-setup/success`,
        },
        redirect: 'if_required'
      })

      if (error) {
        setError(error.message || 'An error occurred')
        onError(error.message || 'An error occurred')
      } else {
        onSuccess()
      }
    } catch (err: any) {
      const errorMessage = err.message || 'An error occurred'
      setError(errorMessage)
      onError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CreditCard className="h-4 w-4" />
          <span>Your payment information is secure and encrypted</span>
        </div>
        
        <PaymentElement 
          options={{
            layout: 'tabs'
          }}
        />
      </div>

      {error && (
        <Alert variant="destructive">
          <XCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Button 
        type="submit" 
        disabled={!stripe || isLoading}
        className="w-full"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          'Save Payment Method'
        )}
      </Button>
    </form>
  )
}

export default function ClientPaymentSetup() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { toast } = useToast()
  const [status, setStatus] = useState<'loading' | 'success' | 'error' | 'form'>('loading')
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const setupIntentClientSecret = searchParams.get('setup_intent_client_secret')
  const clientId = searchParams.get('client_id')

  useEffect(() => {
    if (!setupIntentClientSecret || !clientId) {
      setError('Invalid setup link - missing required parameters')
      setStatus('error')
      return
    }

    // Validate that this is a SetupIntent client secret
    if (!setupIntentClientSecret.startsWith('seti_')) {
      setError('Invalid setup link - incorrect client secret format')
      setStatus('error')
      return
    }

    setClientSecret(setupIntentClientSecret)
    setStatus('form')
  }, [setupIntentClientSecret, clientId])

  const handleSuccess = () => {
    setStatus('success')
    toast({
      title: 'Success!',
      description: 'Your payment method has been saved securely.',
      variant: 'default'
    })
    
    // Redirect after 3 seconds
    setTimeout(() => {
      navigate('/')
    }, 3000)
  }

  const handleError = (errorMessage: string) => {
    setError(errorMessage)
    setStatus('error')
    toast({
      title: 'Error',
      description: errorMessage,
      variant: 'destructive'
    })
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading payment setup...</p>
        </div>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <CardTitle className="text-red-600">Setup Failed</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-muted-foreground mb-4">
              {error || 'There was an error setting up your payment method.'}
            </p>
            <Button onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (status === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
            <CardTitle className="text-green-600">Payment Method Saved!</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-muted-foreground mb-4">
              Your payment method has been securely saved. You can now receive services and payments will be processed automatically.
            </p>
            <p className="text-sm text-muted-foreground">
              Redirecting you back to the main page...
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CreditCard className="h-12 w-12 text-blue-500 mx-auto mb-4" />
          <CardTitle>Set Up Payment Method</CardTitle>
          <p className="text-muted-foreground">
            Add your payment method to enable secure payments for services
          </p>
        </CardHeader>
        <CardContent>
          {clientSecret && (
            <Elements 
              stripe={stripePromise} 
              options={{ 
                clientSecret,
                appearance: {
                  theme: 'stripe',
                  variables: {
                    colorPrimary: '#3B82F6',
                  }
                }
              }}
            >
              <PaymentSetupForm 
                clientSecret={clientSecret}
                onSuccess={handleSuccess}
                onError={handleError}
              />
            </Elements>
          )}
        </CardContent>
      </Card>
    </div>
  )
}


