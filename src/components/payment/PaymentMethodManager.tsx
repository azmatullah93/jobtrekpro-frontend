import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { PaymentMethod } from '@/types/membership'
import { formatCardNumber, getCardBrandColor } from '@/lib/membershipUtils'
import { CreditCard, Trash2, Star, Plus, Loader2 } from 'lucide-react'
import PaymentMethodSetup from './PaymentMethodSetup'

interface PaymentMethodManagerProps {
  paymentMethods: PaymentMethod[]
  defaultPaymentMethod: PaymentMethod | null
  onSetDefault: (paymentMethodId: string) => Promise<void>
  onRemove: (paymentMethodId: string) => Promise<void>
  onAddSuccess: () => void
}

const PaymentMethodManager: React.FC<PaymentMethodManagerProps> = ({
  paymentMethods,
  defaultPaymentMethod,
  onSetDefault,
  onRemove,
  onAddSuccess
}) => {
  const [showAddForm, setShowAddForm] = useState(false)
  const [loading, setLoading] = useState<string | null>(null)
  const { toast } = useToast()

  const handleSetDefault = async (paymentMethodId: string) => {
    setLoading(paymentMethodId)
    try {
      await onSetDefault(paymentMethodId)
      toast({
        title: 'Success',
        description: 'Default payment method updated',
        variant: 'default'
      })
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update default payment method',
        variant: 'destructive'
      })
    } finally {
      setLoading(null)
    }
  }

  const handleRemove = async (paymentMethodId: string) => {
    // Prevent removal if this is the only payment method
    if (paymentMethods.length === 1) {
      toast({
        title: 'Cannot Remove Payment Method',
        description: 'You must have at least one payment method. Please add another payment method before removing this one.',
        variant: 'destructive'
      })
      return
    }

    if (!confirm('Are you sure you want to remove this payment method?')) {
      return
    }

    setLoading(paymentMethodId)
    try {
      await onRemove(paymentMethodId)
      toast({
        title: 'Success',
        description: 'Payment method removed',
        variant: 'default'
      })
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to remove payment method',
        variant: 'destructive'
      })
    } finally {
      setLoading(null)
    }
  }

  const handleAddSuccess = (message: string) => {
    toast({
      title: 'Success',
      description: message,
      variant: 'default'
    })
    setShowAddForm(false)
    onAddSuccess()
  }

  const handleAddError = (message: string) => {
    toast({
      title: 'Error',
      description: message,
      variant: 'destructive'
    })
  }

  const handleAddSkip = () => {
    toast({
      title: 'Payment Skipped',
      description: 'You can add a payment method later.',
      variant: 'default'
    })
    setShowAddForm(false)
  }

  return (
    <div className="space-y-4">
      {paymentMethods.length > 0 && (
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Payment Methods</h3>
          <Button
            onClick={() => setShowAddForm(true)}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Payment Method
          </Button>
        </div>
      )}

      {paymentMethods.length === 0 ? (
        <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
          <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">No payment methods added yet</p>
          <Button
            onClick={() => setShowAddForm(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            Add Payment Method
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {paymentMethods.map((method) => (
            <div
              key={method.id}
              className="flex items-center justify-between p-4 border border-gray-200 rounded-lg bg-white"
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-6 ${getCardBrandColor(method.card?.brand || '')} rounded text-white text-xs font-bold flex items-center justify-center`}>
                  {method.card?.brand?.toUpperCase() || 'CARD'}
                </div>
                <div>
                  <div className="font-medium text-gray-900">
                    {formatCardNumber(method.card?.last4 || '', method.card?.brand || '')}
                  </div>
                  <div className="text-sm text-gray-500">
                    Expires {method.card?.exp_month?.toString().padStart(2, '0')}/{method.card?.exp_year}
                  </div>
                </div>
                {method.isDefault && (
                  <div className="flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                    <Star className="w-3 h-3" />
                    Default
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                {!method.isDefault && (
                  <Button
                    onClick={() => handleSetDefault(method.id)}
                    variant="outline"
                    size="sm"
                    disabled={loading === method.id}
                    className="flex items-center gap-1"
                  >
                    {loading === method.id ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Star className="w-3 h-3" />
                    )}
                    Set Default
                  </Button>
                )}
                <Button
                  onClick={() => handleRemove(method.id)}
                  variant="outline"
                  size="sm"
                  disabled={loading === method.id || paymentMethods.length === 1}
                  className={`text-red-600 hover:text-red-700 hover:bg-red-50 ${
                    paymentMethods.length === 1 
                      ? 'opacity-50 cursor-not-allowed' 
                      : ''
                  }`}
                  title={paymentMethods.length === 1 ? 'Cannot remove the only payment method. Add another payment method first.' : 'Remove payment method'}
                >
                  {loading === method.id ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Trash2 className="w-3 h-3" />
                  )}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Payment Method Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Add Payment Method</h2>
                <Button
                  variant="outline"
                  onClick={() => setShowAddForm(false)}
                >
                  Close
                </Button>
              </div>
              <PaymentMethodSetup
                onSuccess={handleAddSuccess}
                onError={handleAddError}
                onSkip={handleAddSkip}
                onPaymentStateChange={() => {}}
                onAddPaymentMethodRef={() => {}}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PaymentMethodManager

