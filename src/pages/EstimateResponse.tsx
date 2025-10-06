import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CheckCircle, XCircle, Clock, Loader2, FileText, User, MapPin, Calendar, DollarSign } from 'lucide-react'
import api from '@/lib/axios'

interface Estimate {
    id: string
    estimateNumber: string
    title: string
    description?: string
    locationAddress?: string
    validUntil?: string
    subtotal: number
    taxRate: number
    taxAmount: number
    totalAmount: number
    notes?: string
    terms?: string
    status: string
    client?: {
        name: string
        email: string
    }
    estimateItems?: {
        id: string
        description: string
        quantity: number
        rate: number
        amount: number
    }[]
}

const EstimateResponse = () => {
    const { id, action } = useParams<{ id: string; action?: string }>()
    const navigate = useNavigate()
    const [estimate, setEstimate] = useState<Estimate | null>(null)
    const [loading, setLoading] = useState(true)
    const [processing, setProcessing] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)
    const [showDetails, setShowDetails] = useState(true)

    useEffect(() => {
        if (id) {
            fetchEstimate()
        }
    }, [id])

    const fetchEstimate = async () => {
        try {
            setLoading(true)
            setError(null)
            
            // First, mark as viewed
            await api.post(`/estimates/${id}/view`)
            
            // Then fetch estimate details using public endpoint
            const response = await api.get(`/estimates/${id}/public`)
            if (response.data?.success) {
                setEstimate(response.data.data)
            } else {
                setError('Failed to load estimate')
            }
        } catch (err: any) {
            console.error('Error fetching estimate:', err)
            setError(err.response?.data?.message || 'Failed to load estimate')
        } finally {
            setLoading(false)
        }
    }

    const handleEstimateAction = async (actionType: 'accept' | 'decline') => {
        try {
            setProcessing(true)
            setError(null)

            if (actionType === 'accept') {
                await api.post(`/estimates/${id}/accept`)
            } else {
                await api.post(`/estimates/${id}/decline`)
            }
            
            setSuccess(true)
            setShowDetails(false)
        } catch (err: any) {
            console.error('Error processing estimate action:', err)
            setError(err.response?.data?.message || 'Something went wrong')
        } finally {
            setProcessing(false)
        }
    }

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount)
    }

    const formatDate = (dateString?: string) => {
        if (!dateString) return 'Not specified'
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        })
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
                    <p>Loading estimate...</p>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Card className="w-full max-w-md">
                    <CardContent className="pt-6">
                        <div className="text-center">
                            <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                            <h2 className="text-xl font-semibold mb-2">Error</h2>
                            <p className="text-gray-600 mb-4">{error}</p>
                            <Button onClick={() => window.close()}>Close</Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        )
    }

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Card className="w-full max-w-md">
                    <CardContent className="pt-6">
                        <div className="text-center">
                            <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                            <h2 className="text-xl font-semibold mb-2">
                                Estimate {action === 'accept' ? 'Accepted' : action === 'decline' ? 'Declined' : 'Response Processed'}
                            </h2>
                            <p className="text-gray-600 mb-4">
                                Thank you for your response. You can close this window.
                            </p>
                            <Button onClick={() => window.close()}>Close</Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        )
    }

    if (processing) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Card className="w-full max-w-md">
                    <CardContent className="pt-6">
                        <div className="text-center">
                            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
                            <h2 className="text-xl font-semibold mb-2">
                                Processing Response...
                            </h2>
                            <p className="text-gray-600">Please wait while we process your response.</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        )
    }

    if (showDetails && estimate) {
        return (
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="max-w-4xl mx-auto px-4">
                    <Card className="mb-6">
                        <CardHeader className="bg-blue-600 text-white rounded-t-lg">
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="h-6 w-6" />
                                Estimate #{estimate.estimateNumber}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                <div>
                                    <h3 className="text-lg font-semibold mb-2">{estimate.title}</h3>
                                    {estimate.description && (
                                        <p className="text-gray-600 mb-4">{estimate.description}</p>
                                    )}
                                    
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2">
                                            <User className="h-4 w-4 text-gray-500" />
                                            <span className="text-sm text-gray-600">
                                                Client: {estimate.client?.name || 'N/A'}
                                            </span>
                                        </div>
                                        
                                        {estimate.locationAddress && (
                                            <div className="flex items-center gap-2">
                                                <MapPin className="h-4 w-4 text-gray-500" />
                                                <span className="text-sm text-gray-600">
                                                    {estimate.locationAddress}
                                                </span>
                                            </div>
                                        )}
                                        
                                        {estimate.validUntil && (
                                            <div className="flex items-center gap-2">
                                                <Calendar className="h-4 w-4 text-gray-500" />
                                                <span className="text-sm text-gray-600">
                                                    Valid until: {formatDate(estimate.validUntil)}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                
                                <div className="text-right">
                                    <div className="text-3xl font-bold text-blue-600 mb-2">
                                        {formatCurrency(estimate.totalAmount)}
                                    </div>
                                    <p className="text-sm text-gray-500">Total Amount</p>
                                </div>
                            </div>

                            {/* Estimate Items */}
                            {estimate.estimateItems && estimate.estimateItems.length > 0 && (
                                <div className="mb-6">
                                    <h4 className="text-lg font-semibold mb-4">Service Items</h4>
                                    <div className="overflow-x-auto">
                                        <table className="w-full border-collapse border border-gray-300">
                                            <thead>
                                                <tr className="bg-gray-50">
                                                    <th className="border border-gray-300 px-4 py-2 text-left">Description</th>
                                                    <th className="border border-gray-300 px-4 py-2 text-center">Quantity</th>
                                                    <th className="border border-gray-300 px-4 py-2 text-right">Rate</th>
                                                    <th className="border border-gray-300 px-4 py-2 text-right">Amount</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {estimate.estimateItems.map((item) => (
                                                    <tr key={item.id}>
                                                        <td className="border border-gray-300 px-4 py-2">{item.description}</td>
                                                        <td className="border border-gray-300 px-4 py-2 text-center">{item.quantity}</td>
                                                        <td className="border border-gray-300 px-4 py-2 text-right">{formatCurrency(item.rate)}</td>
                                                        <td className="border border-gray-300 px-4 py-2 text-right">{formatCurrency(item.amount)}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                    
                                    {/* Totals */}
                                    <div className="mt-4 space-y-2">
                                        <div className="flex justify-between">
                                            <span>Subtotal:</span>
                                            <span>{formatCurrency(estimate.subtotal)}</span>
                                        </div>
                                        {estimate.taxRate > 0 && (
                                            <div className="flex justify-between">
                                                <span>Tax ({estimate.taxRate}%):</span>
                                                <span>{formatCurrency(estimate.taxAmount)}</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between font-bold text-lg border-t pt-2">
                                            <span>Total:</span>
                                            <span>{formatCurrency(estimate.totalAmount)}</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Notes and Terms */}
                            {estimate.notes && (
                                <div className="mb-4">
                                    <h4 className="text-lg font-semibold mb-2">Notes</h4>
                                    <p className="text-gray-600">{estimate.notes}</p>
                                </div>
                            )}

                            {estimate.terms && (
                                <div className="mb-6">
                                    <h4 className="text-lg font-semibold mb-2">Terms & Conditions</h4>
                                    <p className="text-gray-600">{estimate.terms}</p>
                                </div>
                            )}

                            {/* Action Buttons */}
                            <div className="flex gap-4 justify-center pt-6 border-t">
                                <Button
                                    onClick={() => handleEstimateAction('accept')}
                                    disabled={processing}
                                    className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 text-lg"
                                >
                                    <CheckCircle className="h-5 w-5 mr-2" />
                                    Accept Estimate
                                </Button>
                                <Button
                                    onClick={() => handleEstimateAction('decline')}
                                    disabled={processing}
                                    variant="destructive"
                                    className="px-8 py-3 text-lg"
                                >
                                    <XCircle className="h-5 w-5 mr-2" />
                                    Decline Estimate
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <Card className="w-full max-w-md">
                <CardContent className="pt-6">
                    <div className="text-center">
                        <Clock className="h-12 w-12 text-blue-500 mx-auto mb-4" />
                        <h2 className="text-xl font-semibold mb-2">Loading...</h2>
                        <p className="text-gray-600">Please wait while we load the estimate.</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export default EstimateResponse
