import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'
import api from '@/lib/axios'
import {
    AlertCircle,
    CheckCircle,
    Clock,
    Edit,
    FileText,
    Loader2,
    Mail,
    MapPin,
    Phone,
    Plus,
    Save,
    Tag,
    Trash2,
    User,
    X
} from 'lucide-react'
import React, { useEffect, useState } from 'react'

interface Client {
    id: string
    name: string
    email: string
    phone: string
    address: string
    notes: string
    tags: string[]
    createdAt: string
    updated_at: string
}

interface Job {
    id: string
    title: string
    description: string
    status: string
    total_amount: number
    scheduled_date: string
    createdAt: string
}

interface ClientProfileProps {
    clientId: string
    onClose: () => void
}

const ClientProfile: React.FC<ClientProfileProps> = ({ clientId, onClose }) => {
    const [client, setClient] = useState<Client | null>(null)
    const [jobs, setJobs] = useState<Job[]>([])
    const [loading, setLoading] = useState(true)
    const [editing, setEditing] = useState(false)
    const [editForm, setEditForm] = useState<Partial<Client>>({})
    const [newNote, setNewNote] = useState('')
    const [newTagName, setNewTagName] = useState('')
    const [newTagColor, setNewTagColor] = useState('#0051FE')
    const [showColorPicker, setShowColorPicker] = useState(false)
    const [hue, setHue] = useState(220)
    const [saturation, setSaturation] = useState(100)
    const [lightness, setLightness] = useState(50)
    const [deleting, setDeleting] = useState(false)
    const [showDeleteDialog, setShowDeleteDialog] = useState(false)
    const { toast } = useToast()

    useEffect(() => {
        fetchClientData()
    }, [clientId])

    const fetchClientData = async () => {
        try {
            setLoading(true)

            // Fetch client details
            const clientResponse = await api.get(`/clients/${clientId}`)
            const clientData = clientResponse.data.data
            console.log('Client data received:', clientData)
            console.log('createdAt value:', clientData.createdAt, 'type:', typeof clientData.createdAt)

            // Convert string tags to objects with default color
            if (clientData.tags && Array.isArray(clientData.tags)) {
                clientData.tags = clientData.tags.map((tag: any) =>
                    typeof tag === 'string' ? { name: tag, color: '#0051FE' } : tag
                )
            }

            setClient(clientData)
            setEditForm(clientData)
        } catch (error) {
            console.error('Error fetching client data:', error)
            toast({
                title: 'Error',
                description: 'Failed to load client data',
                variant: 'destructive'
            })
        } finally {
            setLoading(false)
        }
    }

    const handleSaveClient = async () => {
        try {
            // Convert tags to string array for backend
            const dataToSend = {
                ...editForm,
                tags: editForm.tags
                    ? (editForm.tags as any[]).map((tag: any) => (typeof tag === 'string' ? tag : tag.name))
                    : []
            }

            const response = await api.put(`/clients/${clientId}`, dataToSend)

            setClient({ ...client!, ...editForm })
            setEditing(false)
            toast({
                title: 'Success',
                description: 'Client information updated successfully'
            })
        } catch (error: any) {
            console.error('Error updating client:', error)
            const errorMessage = error.response?.data?.message || 'Failed to update client information'
            toast({
                title: 'Error',
                description: errorMessage,
                variant: 'destructive'
            })
        }
    }

    const handleDeleteClient = async () => {
        if (!client) return
        try {
            setDeleting(true)
            await api.delete(`/clients/${clientId}`)
            toast({ title: 'Client deleted', description: `${client.name} was removed.` })
            setShowDeleteDialog(false)
            onClose()
            // Trigger a refetch without page reload
            window.dispatchEvent(new Event('clientDeleted'))
        } catch (error: any) {
            console.error('Error deleting client:', error)
            const errorMessage = error.response?.data?.message || 'Failed to delete client'
            toast({ title: 'Error', description: errorMessage, variant: 'destructive' })
        } finally {
            setDeleting(false)
        }
    }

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

    const addTag = () => {
        if (!newTagName.trim() || !client) return

        const newTag = { name: newTagName.trim(), color: newTagColor }

        // Replace existing tag with new one (only allow one tag)
        setEditForm({ ...editForm, tags: [newTag] as any })
        setNewTagName('')
        setNewTagColor('#0051FE')
        setShowColorPicker(false)
    }

    const removeTag = (tagToRemove: string) => {
        if (!client) return

        const currentTags = (editForm.tags || client.tags || []) as any[]
        const updatedTags = currentTags.filter((tag: any) => (typeof tag === 'string' ? tag : tag.name) !== tagToRemove)
        setEditForm({ ...editForm, tags: updatedTags as any })
    }

    const getJobStatusBadge = (status: string) => {
        const statusConfig = {
            completed: { variant: 'default' as const, color: 'bg-green-100 text-green-800', icon: CheckCircle },
            scheduled: { variant: 'secondary' as const, color: 'bg-blue-100 text-blue-800', icon: Clock },
            in_progress: { variant: 'outline' as const, color: 'bg-yellow-100 text-yellow-800', icon: AlertCircle },
            cancelled: { variant: 'destructive' as const, color: 'bg-red-100 text-red-800', icon: X }
        }

        const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.scheduled
        const IconComponent = config.icon

        return (
            <Badge variant={config.variant} className={`${config.color} border-0`}>
                <IconComponent className="h-3 w-3 mr-1" />
                {status.replace('_', ' ')}
            </Badge>
        )
    }

    const totalRevenue = jobs.reduce((sum, job) => sum + (job.total_amount || 0), 0)
    const completedJobs = jobs.filter((job) => job.status === 'completed').length
    const isRecurringClient = jobs.length > 1

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Loading client profile...</p>
                </div>
            </div>
        )
    }

    if (!client) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">Client not found</p>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <Card className="glass-card border-border/50">
                <CardHeader className="p-4 sm:p-6">
                    <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                        <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto">
                            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-primary rounded-2xl flex items-center justify-center shadow-glow">
                                <User className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
                            </div>
                            <div className="flex-1 sm:flex-initial">
                                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-2">
                                    <h1 className="text-xl sm:text-2xl font-bold">{client.name}</h1>
                                    {isRecurringClient && (
                                        <Badge className="bg-primary/10 text-primary border-primary/20 text-xs sm:text-sm w-fit">
                                            Recurring Client
                                        </Badge>
                                    )}
                                </div>
                                <p className="text-sm sm:text-base text-muted-foreground">
                                    Customer since{' '}
                                    {(() => {
                                        if (!client.createdAt) {
                                            return 'Unknown date'
                                        }
                                        try {
                                            let date
                                            const dateStr = client.createdAt

                                            // Try different date parsing approaches
                                            if (typeof dateStr === 'string') {
                                                // First try direct parsing
                                                date = new Date(dateStr)

                                                // If that fails, try parsing as ISO string
                                                if (isNaN(date.getTime())) {
                                                    // Try adding timezone if it's missing
                                                    const isoStr = dateStr.includes('T')
                                                        ? dateStr
                                                        : `${dateStr}T00:00:00.000Z`
                                                    date = new Date(isoStr)
                                                }

                                                // If still fails, try parsing as timestamp
                                                if (isNaN(date.getTime())) {
                                                    const timestamp = parseInt(dateStr)
                                                    if (!isNaN(timestamp)) {
                                                        date = new Date(timestamp)
                                                    }
                                                }
                                            } else if (dateStr instanceof Date) {
                                                date = dateStr
                                            } else {
                                                date = new Date(dateStr)
                                            }

                                            if (isNaN(date.getTime())) {
                                                console.error('Invalid date:', client.createdAt)
                                                return 'Unknown date'
                                            }

                                            return date.toLocaleDateString('en-US', {
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            })
                                        } catch (error) {
                                            console.error('Date parsing error:', error, 'createdAt:', client.createdAt)
                                            return 'Unknown date'
                                        }
                                    })()}
                                </p>
                            </div>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                            {editing ? (
                                <>
                                    <Button
                                        onClick={handleSaveClient}
                                        size="sm"
                                        className="bg-green-600 hover:bg-green-700 w-full sm:w-auto"
                                    >
                                        <Save className="h-4 w-4 mr-2" />
                                        <span className="hidden sm:inline">Save</span>
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={() => setEditing(false)}
                                        size="sm"
                                        className="w-full sm:w-auto"
                                    >
                                        <X className="h-4 w-4 mr-2" />
                                        <span className="hidden sm:inline">Cancel</span>
                                    </Button>
                                </>
                            ) : (
                                <div className="flex gap-2 w-full sm:w-auto">
                                    <Button
                                        onClick={() => setEditing(true)}
                                        size="sm"
                                        variant="outline"
                                        className="flex-1 sm:flex-initial"
                                    >
                                        <Edit className="h-4 w-4 sm:mr-0" />
                                        <span className="ml-2 sm:hidden">Edit</span>
                                    </Button>
                                    <Button
                                        onClick={() => setShowDeleteDialog(true)}
                                        size="sm"
                                        variant="destructive"
                                        className="flex-1 sm:flex-initial"
                                    >
                                        <Trash2 className="h-4 w-4 sm:mr-0" />
                                        <span className="ml-2 sm:hidden">Delete</span>
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                </CardHeader>
            </Card>

            {/* Edit Form - Similar to AddClientModal */}
            {editing ? (
                <Card className="glass-card border-border/50">
                    <CardContent className="p-4 sm:p-6">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault()
                                handleSaveClient()
                            }}
                            className="space-y-4 sm:space-y-6"
                        >
                            {/* Basic Information */}
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 gap-4">
                                    <div>
                                        <Label
                                            htmlFor="name"
                                            className="text-sm sm:text-[14px] font-semibold text-[#000000]"
                                        >
                                            Name
                                        </Label>
                                        <Input
                                            id="name"
                                            value={editForm.name || ''}
                                            onChange={(e) => {
                                                const value = e.target.value
                                                // Allow only letters, spaces, hyphens, and apostrophes
                                                const filteredValue = value.replace(/[^a-zA-Z\s'-]/g, '')
                                                setEditForm({ ...editForm, name: filteredValue })
                                            }}
                                            placeholder="Enter name"
                                            required
                                            className="mt-2 sm:mt-[16px] h-10 sm:h-[40px] border border-gray-300 rounded-lg sm:rounded-[8px] px-3.5 sm:px-[15px] py-2 text-sm sm:text-[14px] text-black placeholder:text-gray-500 w-full"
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
                                                value={editForm.email || ''}
                                                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                                                placeholder="Enter Email"
                                                className="mt-2 sm:mt-[16px] h-10 sm:h-[40px] border border-gray-300 rounded-lg sm:rounded-[8px] px-3.5 sm:px-[15px] py-2 text-sm sm:text-[14px] text-black placeholder:text-gray-500 w-full"
                                            />
                                        </div>
                                        <div>
                                            <Label
                                                htmlFor="phone"
                                                className="text-sm sm:text-[14px] font-semibold text-[#000000]"
                                            >
                                                Business Phone Number
                                            </Label>
                                            <Input
                                                id="phone"
                                                type="tel"
                                                value={editForm.phone || ''}
                                                onChange={(e) => {
                                                    const value = e.target.value
                                                    // Allow only numbers, +, -, (, ), and spaces
                                                    const filteredValue = value.replace(/[^0-9+()\- ]/g, '')
                                                    setEditForm({ ...editForm, phone: filteredValue })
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
                                            value={editForm.address || ''}
                                            onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                                            placeholder="Enter Address"
                                            className="mt-2 sm:mt-[16px] h-10 sm:h-[40px] border border-gray-300 rounded-lg sm:rounded-[8px] px-3.5 sm:px-[15px] py-2 text-sm sm:text-[14px] text-black placeholder:text-gray-500 w-full"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Tags */}
                            <div className="space-y-4">
                                <h3 className="font-semibold text-sm sm:text-[14px] text-[#000000]">Quick Tags</h3>
                                <div className="space-y-3">
                                    {/* Current Tags */}
                                    {(editForm.tags || client.tags || []).length > 0 && (
                                        <div className="flex flex-wrap gap-2">
                                            {(editForm.tags || client.tags || []).map((tag: any, index: number) => {
                                                const tagName = typeof tag === 'string' ? tag : tag.name
                                                const tagColor = typeof tag === 'string' ? '#0051FE' : tag.color
                                                return (
                                                    <Badge
                                                        key={index}
                                                        className="px-3 py-1 text-xs rounded-full flex items-center gap-1 cursor-pointer"
                                                        style={{ backgroundColor: tagColor, color: 'white' }}
                                                        onClick={() => removeTag(tagName)}
                                                    >
                                                        {tagName}
                                                        <X className="h-3 w-3" />
                                                    </Badge>
                                                )
                                            })}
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
                                                                    setNewTagColor(
                                                                        hslToHex(newHue, saturation, lightness)
                                                                    )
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
                                                                    const newSaturation = Math.round(
                                                                        (x / rect.width) * 100
                                                                    )
                                                                    setSaturation(
                                                                        Math.max(0, Math.min(100, newSaturation))
                                                                    )
                                                                    setNewTagColor(
                                                                        hslToHex(hue, newSaturation, lightness)
                                                                    )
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
                                                                    const newLightness = Math.round(
                                                                        (x / rect.width) * 100
                                                                    )
                                                                    setLightness(
                                                                        Math.max(0, Math.min(100, newLightness))
                                                                    )
                                                                    setNewTagColor(
                                                                        hslToHex(hue, saturation, newLightness)
                                                                    )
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
                                    <Label
                                        htmlFor="notes"
                                        className="font-semibold text-sm sm:text-[14px] text-[#000000]"
                                    >
                                        Job Description
                                    </Label>
                                    <Textarea
                                        id="notes"
                                        value={editForm.notes || ''}
                                        onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                                        placeholder="Describe the work to be done..."
                                        rows={3}
                                        className="mt-2 sm:mt-[16px] border border-gray-300 rounded-lg sm:rounded-[8px] px-3.5 sm:px-[15px] py-2 text-sm sm:text-[14px] text-black placeholder:text-gray-500 w-full"
                                    />
                                </div>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            ) : (
                /* View Mode - Show current information */
                <Card className="glass-card border-border/50">
                    <CardContent className="p-4 sm:p-6">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
                            {/* Contact Info */}
                            <div className="space-y-4">
                                <h3 className="font-semibold text-base sm:text-lg flex items-center gap-2">
                                    <Phone className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                                    Contact Information
                                </h3>
                                <div className="space-y-3">
                                    {client.email && (
                                        <div className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-gradient-subtle rounded-lg">
                                            <Mail className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                                            <span className="text-sm sm:text-base break-all">{client.email}</span>
                                        </div>
                                    )}
                                    {client.phone && (
                                        <div className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-gradient-subtle rounded-lg">
                                            <Phone className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                                            <span className="text-sm sm:text-base">{client.phone}</span>
                                        </div>
                                    )}
                                    {client.address && (
                                        <div className="flex items-start gap-2 sm:gap-3 p-2 sm:p-3 bg-gradient-subtle rounded-lg">
                                            <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                                            <span className="text-sm break-words">{client.address}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h3 className="font-semibold text-base sm:text-lg flex items-center gap-2">
                                    <Tag className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                                    Tags
                                </h3>
                                <div className="space-y-3">
                                    <div className="flex flex-wrap gap-2">
                                        {client.tags?.map((tag: any, index: number) => {
                                            const tagName = typeof tag === 'string' ? tag : tag.name
                                            const tagColor = typeof tag === 'string' ? '#0051FE' : tag.color
                                            return (
                                                <Badge
                                                    key={index}
                                                    className="px-3 py-1 text-xs rounded-full"
                                                    style={{ backgroundColor: tagColor, color: 'white' }}
                                                >
                                                    {tagName}
                                                </Badge>
                                            )
                                        })}
                                    </div>
                                </div>
                            </div>

                            {/* Notes Section */}
                            <div className="space-y-4">
                                <h3 className="font-semibold text-base sm:text-lg flex items-center gap-2">
                                    <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                                    Notes
                                </h3>
                                <div className="space-y-3">
                                    <div className="p-3 sm:p-4 bg-gradient-subtle rounded-lg border-l-4 border-primary min-h-[80px] sm:min-h-[100px]">
                                        {client.notes ? (
                                            <p className="whitespace-pre-wrap text-sm break-words">{client.notes}</p>
                                        ) : (
                                            <p className="text-muted-foreground italic text-sm">No notes added yet</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Tabs */}
            {/* <Tabs defaultValue="jobs" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 bg-card/50 backdrop-blur-sm border border-border/50">
          <TabsTrigger value="jobs">Job History</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="actions">Quick Actions</TabsTrigger>
        </TabsList>

        <TabsContent value="jobs" className="space-y-4">
          <Card className="glass-card border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                Job History ({jobs.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {jobs.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No jobs found for this client</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {jobs.map((job) => (
                    <div key={job.id} className="p-4 border border-border/50 rounded-lg hover:bg-muted/30 transition-colors">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h4 className="font-semibold">{job.title}</h4>
                            {getJobStatusBadge(job.status)}
                          </div>
                          {job.description && (
                            <p className="text-sm text-muted-foreground mb-2">{job.description}</p>
                          )}
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span>
                              Created: {new Date(job.createdAt).toLocaleDateString()}
                            </span>
                            {job.scheduled_date && (
                              <span>
                                Scheduled: {new Date(job.scheduled_date).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-semibold text-primary">
                            ${job.total_amount?.toFixed(2) || '0.00'}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notes" className="space-y-4">
          <Card className="glass-card border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Internal Notes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {editing ? (
                  <Textarea
                    value={editForm.notes || ''}
                    onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                    placeholder="Add internal notes about this client..."
                    rows={4}
                  />
                ) : (
                  <div className="p-4 bg-gradient-subtle rounded-lg border-l-4 border-primary">
                    {client.notes ? (
                      <p className="whitespace-pre-wrap">{client.notes}</p>
                    ) : (
                      <p className="text-muted-foreground italic">No notes added yet</p>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments" className="space-y-4">
          <Card className="glass-card border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Payment History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <CreditCard className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Payment history feature coming soon</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="actions" className="space-y-4">
          <Card className="glass-card border-border/50">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <Button className="h-20 flex flex-col gap-2 bg-gradient-primary hover:opacity-90">
                  <Calendar className="h-6 w-6" />
                  Book New Job
                </Button>
                <Button variant="outline" className="h-20 flex flex-col gap-2">
                  <FileText className="h-6 w-6" />
                  Create Invoice
                </Button>
                <Button variant="outline" className="h-20 flex flex-col gap-2">
                  <MessageSquare className="h-6 w-6" />
                  Send Message
                </Button>
                <Button variant="outline" className="h-20 flex flex-col gap-2">
                  <Phone className="h-6 w-6" />
                  Call Client
                </Button>
                <Button variant="outline" className="h-20 flex flex-col gap-2">
                  <Mail className="h-6 w-6" />
                  Send Email
                </Button>
                <Button variant="outline" className="h-20 flex flex-col gap-2">
                  <Plus className="h-6 w-6" />
                  Add Note
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs> */}

            {/* Delete Confirmation Dialog */}
            <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Delete Client</DialogTitle>
                        <DialogDescription>Delete client "{client?.name}"? This cannot be undone.</DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setShowDeleteDialog(false)}
                            disabled={deleting}
                            className="w-full sm:w-auto"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={handleDeleteClient}
                            disabled={deleting}
                            className="w-full sm:w-auto"
                        >
                            {deleting ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                    Deleting...
                                </>
                            ) : (
                                <>
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Delete
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default ClientProfile
