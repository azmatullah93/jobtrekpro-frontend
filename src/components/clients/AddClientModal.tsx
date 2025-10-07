import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/hooks/use-toast'
import api from '@/lib/axios'
import { Plus, X, CreditCard, Send } from 'lucide-react'
import React, { useState } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import { Elements } from '@stripe/react-stripe-js'
import StripeCardInput from './StripeCardInput'

const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
console.log('Stripe publishable key:', stripePublishableKey ? 'Set' : 'Not set')

const stripePromise = stripePublishableKey ? loadStripe(stripePublishableKey) : null

interface AddClientModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onClientAdded: () => void
}

const AddClientModal: React.FC<AddClientModalProps> = ({ open, onOpenChange, onClientAdded }) => {
    const { user } = useAuth()
    const { toast } = useToast()
    const [loading, setLoading] = useState(false)
    const [newTagName, setNewTagName] = useState('')
    const [newTagColor, setNewTagColor] = useState('#0051FE')
    const [showColorPicker, setShowColorPicker] = useState(false)
    const [hue, setHue] = useState(220)
    const [saturation, setSaturation] = useState(100)
    const [lightness, setLightness] = useState(50)

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        notes: '',
        tags: [] as Array<{ name: string; color: string }>
    })

    // HSL to Hex conversion function
    const hslToHex = (h: number, s: number, l: number) => {
        h = h / 360
        s = s / 100
        l = l / 100
        const hue2rgb = (p: number, q: number, t: number) => {
            if (t < 0) t += 1
            if (t > 1) t -= 1
            if (t < 1 / 6) return p + (q - p) * 6 * t
            if (t < 1 / 2) return q
            if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
            return p
        }
        let r, g, b
        if (s === 0) {
            r = g = b = l
        } else {
            const q = l < 0.5 ? l * (1 + s) : l + s - l * s
            const p = 2 * l - q
            r = hue2rgb(p, q, h + 1 / 3)
            g = hue2rgb(p, q, h)
            b = hue2rgb(p, q, h - 1 / 3)
        }
        const toHex = (c: number) => {
            const hex = Math.round(c * 255).toString(16)
            return hex.length === 1 ? '0' + hex : hex
        }
        return `#${toHex(r)}${toHex(g)}${toHex(b)}`
    }


  const [sendingPaymentLink, setSendingPaymentLink] = useState(false)
  const [paymentMode, setPaymentMode] = useState<'none' | 'direct' | 'link'>('none')
  const [createdClientId, setCreatedClientId] = useState<string | null>(null)

    const resetForm = () => {
        setFormData({
            name: '',
            email: '',
            phone: '',
            address: '',
            notes: '',
            tags: []
        })
        setNewTagName('')
    setPaymentMode('none')
    setCreatedClientId(null)
        setNewTagColor('#0051FE')
        setShowColorPicker(false)
    }

    const addTag = () => {
        if (!newTagName.trim()) return
        const newTag = { name: newTagName.trim(), color: newTagColor }

        // Replace existing tag with new one (only allow one tag)
        setFormData((prev) => ({
            ...prev,
            tags: [newTag]
        }))
        setNewTagName('')
        setNewTagColor('#0051FE')
        setShowColorPicker(false)
    }

    const removeTag = (tagName: string) => {
        setFormData((prev) => ({
            ...prev,
            tags: prev.tags.filter((tag) => tag.name !== tagName)
        }))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!formData.name.trim()) {
            toast({
                title: 'Error',
                description: 'Client name is required',
                variant: 'destructive'
            })
            return
        }

        setLoading(true)
        try {
            // Convert tags to string array for backend
            const dataToSend = {
                ...formData,
                tags: formData.tags.map((tag) => tag.name)
            }

            const response = await api.post('/clients', dataToSend)
      const clientId = response.data.data.id

      setCreatedClientId(clientId)
      
            toast({
                title: 'Success',
                description: 'Client created successfully. Now choose how to add payment method.'
            })


            resetForm()
            onOpenChange(false)
            onClientAdded()

      // Don't close modal yet - let user choose payment method option
    } catch (error: any) {
      console.error('Error adding client:', error)
      const errorMessage = error.response?.data?.message || 'Failed to add client. Please try again.'
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSendPaymentLink = async () => {
    if (!createdClientId) {
      toast({
        title: 'Error',
        description: 'Please create the client first',
        variant: 'destructive'
      })
      return
    }

    if (!formData.email && !formData.phone) {
      toast({
        title: 'Error',
        description: 'Email or phone number is required to send payment link',
        variant: 'destructive'
      })
      return
    }

    setSendingPaymentLink(true)
    try {
      await api.post(`/clients/${createdClientId}/send-payment-link`, {
        method: formData.email ? 'email' : 'sms'
      })

      toast({
        title: 'Success',
        description: `Payment link sent via ${formData.email ? 'email' : 'SMS'}`
      })

      resetForm()
      onOpenChange(false)
      onClientAdded()
    } catch (error: any) {
      console.error('Error sending payment link:', error)
      const errorMessage = error.response?.data?.message || 'Failed to send payment link. Please try again.'
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive'
      })
    } finally {
      setSendingPaymentLink(false)
    }
  }

  const handleDirectPaymentSuccess = () => {
    toast({
      title: 'Success',
      description: 'Payment method added successfully'
    })
    resetForm()
    onOpenChange(false)
    onClientAdded()
  }

  const handleDirectPaymentCancel = () => {
    setPaymentMode('none')
  }



  const suggestedTags = ['VIP', 'Commercial', 'Residential', 'High Priority', 'Recurring', 'New Client']

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="w-full sm:w-[90vw] lg:w-[80vw] max-w-[100vw] max-h-[90vh] rounded-xl overflow-y-auto p-6 sm:p-10 lg:p-14 flex flex-col [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                <DialogHeader className="lg:mb-4 -mt-2">
                    <DialogTitle className="text-[22px] lg:text-[45px] font-bold leading-tight sm:leading-[44px] lg:leading-[49.95px] text-left ">
                        Add New Client
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
                    <div className="space-y-6 flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] px-0 sm:px-4">
                        {/* Basic Information */}
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 gap-4">
                                <div>
                                    <Label htmlFor="name" className="text-sm font-semibold text-[#000000]">
                                        Name
                                    </Label>
                                    <Input
                                        id="name"
                                        value={formData.name}
                                        onChange={(e) => {
                                            const value = e.target.value
                                            // Allow only alphabetic characters and spaces
                                            const filteredValue = value.replace(/[^a-zA-Z ]/g, '')
                                            setFormData({ ...formData, name: filteredValue })
                                        }}
                                        placeholder="Enter name"
                                        required
                                        className="mt-[16px] h-[40px] border-[1px] border-[#d1d5db] rounded-[8px] pt-[3.81px] pr-[15px] pl-[15px] pb-[3.81px] font-regular text-[14px] text-black placeholder:text-[#6b7280]"
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-3">
                                    <div>
                                        <Label
                                            htmlFor="email"
                                            className="text-sm sm:text-[14px] font-semibold text-[#000000]"
                                        >
                                            Email
                                        </Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            placeholder="Enter Email"
                                            className="mt-2 sm:mt-[16px] h-10 sm:h-[40px] border border-gray-300 rounded-lg sm:rounded-[8px] px-3.5 sm:px-[15px] py-2 text-sm sm:text-[14px] text-black placeholder:text-gray-500 w-full"
                                        />
                                    </div>
                                    <div>
                                        <Label
                                            htmlFor="phone"
                                            className="text-sm sm:text-[14px] font-semibold text-[#000000]"
                                        >
                                            Phone Number
                                        </Label>
                                        <Input
                                            id="phone"
                                            type="tel"
                                            value={formData.phone}
                                            onChange={(e) => {
                                                const value = e.target.value
                                                // Allow only numbers, +, -, (, ), and spaces
                                                const filteredValue = value.replace(/[^0-9+()\- ]/g, '')
                                                setFormData({ ...formData, phone: filteredValue })
                                            }}
                                            placeholder="+1 (555) 123-4567"
                                            className="mt-2 sm:mt-[16px] h-10 sm:h-[40px] border border-gray-300 rounded-lg sm:rounded-[8px] px-3.5 sm:px-[15px] py-2 text-sm sm:text-[14px] text-black placeholder:text-gray-500 w-full"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <Label
                                        htmlFor="address"
                                        className="text-sm sm:text-[14px] font-semibold text-[#000000]"
                                    >
                                        Address
                                    </Label>
                                    <Input
                                        id="address"
                                        value={formData.address}
                                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                        placeholder="Enter Address"
                                        className="mt-[16px] h-[40px] border-[1px] border-[#d1d5db] rounded-[8px] pt-[3.81px] pr-[15px] pl-[15px] pb-[3.81px] font-regular text-[14px] text-black placeholder:text-[#6b7280]"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Tags */}
                        <div className="space-y-4">
                            <h3 className="font-semibold text-sm sm:text-[14px] text-[#000000]">Quick Tags</h3>
                            <div className="space-y-3">
                                {/* Current Tags */}
                                {formData.tags.length > 0 && (
                                    <div className="flex flex-wrap gap-2">
                                        {formData.tags.map((tag, index) => (
                                            <Badge
                                                key={index}
                                                className="px-3 py-1 text-xs rounded-full flex items-center gap-1 cursor-pointer"
                                                style={{ backgroundColor: tag.color, color: 'white' }}
                                                onClick={() => removeTag(tag.name)}
                                            >
                                                {tag.name}
                                                <X className="h-3 w-3" />
                                            </Badge>
                                        ))}
                                    </div>
                                )}

                                {/* Add New Tag */}
                                <div className="w-full">
                                    <div className="flex flex-col space-y-2">
                                        <Label
                                            htmlFor="tag"
                                            className="text-sm sm:text-[14px] font-semibold text-[#000000]"
                                        >
                                            Add Tags
                                        </Label>
                                        <div className="flex flex-col sm:flex-row gap-2 w-full">
                                            <div className="flex-1">
                                                <Input
                                                    id="tag"
                                                    value={newTagName}
                                                    onChange={(e) => setNewTagName(e.target.value)}
                                                    placeholder="Enter tag name"
                                                    onKeyPress={(e) =>
                                                        e.key === 'Enter' && (e.preventDefault(), addTag())
                                                    }
                                                    className="w-full h-10 sm:h-10 text-sm sm:text-[14px]"
                                                />
                                            </div>
                                            <div className="flex gap-2">
                                                <Button
                                                    type="button"
                                                    onClick={() => setShowColorPicker(!showColorPicker)}
                                                    className="px-3 h-10 w-10 sm:w-auto"
                                                    variant="outline"
                                                >
                                                    <div
                                                        className="w-5 h-5 sm:w-6 sm:h-6 rounded border-2 border-white"
                                                        style={{ backgroundColor: newTagColor }}
                                                    />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    onClick={addTag}
                                                    disabled={!newTagName.trim()}
                                                    className="bg-[#DFE9FF] text-black font-bold text-sm sm:text-[14px] h-10 px-3 sm:px-4 border border-[#0051FE] flex-1 sm:flex-initial"
                                                >
                                                    <Plus className="h-4 w-4 mr-1" />
                                                    <span className="hidden sm:inline">Add</span>
                                                </Button>
                                            </div>
                                        </div>

                                        {/* Color Picker */}
                                        {showColorPicker && (
                                            <div className="p-4 border rounded-lg bg-white shadow-lg space-y-4">
                                                <div className="text-sm font-medium">Choose Color</div>

                                                {/* Hue Slider */}
                                                <div>
                                                    <div className="text-xs font-medium mb-2">Hue</div>
                                                    <div className="relative">
                                                        <div
                                                            className="w-full h-6 rounded border border-gray-300 cursor-pointer"
                                                            style={{
                                                                background:
                                                                    'linear-gradient(to right, #ff0000 0%, #ffff00 16.66%, #00ff00 33.33%, #00ffff 50%, #0000ff 66.66%, #ff00ff 83.33%, #ff0000 100%)'
                                                            }}
                                                            onMouseDown={(e) => {
                                                                const rect = e.currentTarget.getBoundingClientRect()
                                                                const x = e.clientX - rect.left
                                                                const newHue = Math.round((x / rect.width) * 360)
                                                                setHue(Math.max(0, Math.min(360, newHue)))
                                                                setNewTagColor(hslToHex(newHue, saturation, lightness))
                                                            }}
                                                        >
                                                            <div
                                                                className="absolute top-0 w-1 h-full bg-white border border-gray-400 rounded pointer-events-none"
                                                                style={{ left: `${(hue / 360) * 100}%` }}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Saturation Slider */}
                                                <div>
                                                    <div className="text-xs font-medium mb-2">Saturation</div>
                                                    <div className="relative">
                                                        <div
                                                            className="w-full h-6 rounded border border-gray-300 cursor-pointer"
                                                            style={{
                                                                background: `linear-gradient(to right, hsl(${hue}, 0%, ${lightness}%), hsl(${hue}, 100%, ${lightness}%))`
                                                            }}
                                                            onMouseDown={(e) => {
                                                                const rect = e.currentTarget.getBoundingClientRect()
                                                                const x = e.clientX - rect.left
                                                                const newSaturation = Math.round((x / rect.width) * 100)
                                                                setSaturation(Math.max(0, Math.min(100, newSaturation)))
                                                                setNewTagColor(hslToHex(hue, newSaturation, lightness))
                                                            }}
                                                        >
                                                            <div
                                                                className="absolute top-0 w-1 h-full bg-white border border-gray-400 rounded pointer-events-none"
                                                                style={{ left: `${saturation}%` }}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Lightness Slider */}
                                                <div>
                                                    <div className="text-xs font-medium mb-2">Lightness</div>
                                                    <div className="relative">
                                                        <div
                                                            className="w-full h-6 rounded border border-gray-300 cursor-pointer"
                                                            style={{
                                                                background: `linear-gradient(to right, hsl(${hue}, ${saturation}%, 0%), hsl(${hue}, ${saturation}%, 50%), hsl(${hue}, ${saturation}%, 100%))`
                                                            }}
                                                            onMouseDown={(e) => {
                                                                const rect = e.currentTarget.getBoundingClientRect()
                                                                const x = e.clientX - rect.left
                                                                const newLightness = Math.round((x / rect.width) * 100)
                                                                setLightness(Math.max(0, Math.min(100, newLightness)))
                                                                setNewTagColor(hslToHex(hue, saturation, newLightness))
                                                            }}
                                                        >
                                                            <div
                                                                className="absolute top-0 w-1 h-full bg-white border border-gray-400 rounded pointer-events-none"
                                                                style={{ left: `${lightness}%` }}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Color Preview */}
                                                <div className="flex items-center gap-2">
                                                    <div className="text-xs font-medium">Preview:</div>
                                                    <div
                                                        className="w-8 h-8 rounded border border-gray-300"
                                                        style={{ backgroundColor: newTagColor }}
                                                    />
                                                    <div className="text-xs text-gray-600">{newTagColor}</div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

            {/* Notes */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="notes" className="font-semibold text-[14px] text-[#000000">
                  Job Description
                </Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Describe the work to be done..."
                  rows={3}
                  className="mt-[16px] h-[40px] border-[1px] border-[#d1d5db] rounded-[8px] pt-[3.81px] pr-[15px] pl-[15px] pb-[3.81px] font-regular text-[14px] text-black placeholder:text-[#6b7280]"
                />
              </div>
            </div>

            <Separator />

            {/* Payment Method Section */}
            {createdClientId && (
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <CreditCard className="h-5 w-5" />
                      Payment Method Setup
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {paymentMode === 'none' && (
                      <>
                        <div className="p-4 border rounded-lg bg-green-50 border-green-200">
                          <div className="flex items-center gap-2 text-green-600 mb-2">
                            <span className="text-green-600 text-sm">✅</span>
                            <span className="font-medium text-green-900">Client Created Successfully!</span>
                          </div>
                          <p className="text-sm text-green-700">
                            Now choose how to securely collect the payment method:
                          </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setPaymentMode('direct')}
                            className="h-auto p-4 flex flex-col items-start gap-2"
                          >
                            <div className="flex items-center gap-2">
                              <CreditCard className="h-5 w-5 text-blue-600" />
                              <span className="font-medium">Direct Entry</span>
                            </div>
                            <p className="text-sm text-muted-foreground text-left">
                              Use Stripe's secure form to enter card details directly
                            </p>
                          </Button>

                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setPaymentMode('link')}
                            disabled={!formData.email && !formData.phone}
                            className="h-auto p-4 flex flex-col items-start gap-2"
                          >
                            <div className="flex items-center gap-2">
                              <Send className="h-5 w-5 text-green-600" />
                              <span className="font-medium">Send Link</span>
                            </div>
                            <p className="text-sm text-muted-foreground text-left">
                              Email/SMS secure link for self-service entry
                            </p>
                          </Button>
                        </div>

                        {(!formData.email && !formData.phone) && (
                          <p className="text-sm text-amber-600">
                            ⚠️ Email or phone number required to send payment link
                          </p>
                        )}

                        <div className="text-xs text-muted-foreground space-y-1">
                          <p>✅ PCI DSS Compliant - All methods use Stripe's secure infrastructure</p>
                          <p>✅ No card data stored on your servers</p>
                        </div>
                      </>
                    )}

                    {paymentMode === 'direct' && (
                      <>
                        {!stripePromise ? (
                          <div className="p-4 border rounded-lg bg-red-50 border-red-200">
                            <div className="flex items-center gap-2 text-red-600 mb-2">
                              <span className="text-red-600 text-sm">❌</span>
                              <span className="font-medium text-red-900">Stripe Not Configured</span>
                            </div>
                            <p className="text-sm text-red-700 mb-3">
                              The Stripe publishable key is not configured. Please add VITE_STRIPE_PUBLISHABLE_KEY to your .env file.
                            </p>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setPaymentMode('none')}
                            >
                              Back
                            </Button>
                          </div>
                        ) : (
                          <Elements stripe={stripePromise}>
                            <StripeCardInput
                              clientId={createdClientId}
                              clientName={formData.name}
                              onSuccess={handleDirectPaymentSuccess}
                              onCancel={handleDirectPaymentCancel}
                            />
                          </Elements>
                        )}
                      </>
                    )}

                    {paymentMode === 'link' && (
                      <div className="space-y-4">
                        <div className="p-4 border rounded-lg bg-blue-50 border-blue-200">
                          <div className="flex items-center gap-2 text-blue-600 mb-2">
                            <Send className="h-5 w-5" />
                            <span className="font-medium text-blue-900">Send Secure Payment Link</span>
                          </div>
                          <p className="text-sm text-blue-700 mb-3">
                            A secure Stripe link will be sent to {formData.email ? formData.email : formData.phone} 
                            for the client to enter their payment method safely.
                          </p>
                          
                          <div className="flex gap-3">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setPaymentMode('none')}
                              disabled={sendingPaymentLink}
                            >
                              Back
                            </Button>
                            <Button
                              type="button"
                              onClick={handleSendPaymentLink}
                              disabled={sendingPaymentLink}
                              className="flex-1"
                            >
                              <Send className="h-4 w-4 mr-2" />
                              {sendingPaymentLink ? 'Sending...' : `Send via ${formData.email ? 'Email' : 'SMS'}`}
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
          {/* Actions */}
          <div className="flex gap-3 pb-10 mt-2 items-center justify-center border-gray-200">
            <Button
              type="button"
              variant="outline"
              className="w-[139px] h-[41px] rounded-[8px] border-[1px] bg-[#F6F7F9] border-[#9CA3AF] font-bold text-[14px] text-black"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="w-[139px] h-[41px] rounded-[8px] bg-[#0051FE] font-bold text-[14px] text-white hover:bg-[#0046e0]"
            >
              Add User
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default AddClientModal
