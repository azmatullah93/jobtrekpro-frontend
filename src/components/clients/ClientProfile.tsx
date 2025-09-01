import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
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
  const [newTag, setNewTag] = useState('')
  const [deleting, setDeleting] = useState(false)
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
      const response = await api.put(`/clients/${clientId}`, editForm)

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
    if (!confirm(`Delete client "${client.name}"? This cannot be undone.`)) return
    try {
      setDeleting(true)
      await api.delete(`/clients/${clientId}`)
      toast({ title: 'Client deleted', description: `${client.name} was removed.` })
      if (typeof window !== 'undefined') {
        window.location.reload()
      } else {
        onClose()
      }
    } catch (error: any) {
      console.error('Error deleting client:', error)
      const errorMessage = error.response?.data?.message || 'Failed to delete client'
      toast({ title: 'Error', description: errorMessage, variant: 'destructive' })
    } finally {
      setDeleting(false)
    }
  }

  const addTag = () => {
    if (!newTag.trim() || !client) return

    // Only update editForm, not the client state or database
    const updatedTags = [...(editForm.tags || client.tags || []), newTag.trim()]
    setEditForm({ ...editForm, tags: updatedTags })
    setNewTag('')
  }

  const removeTag = (tagToRemove: string) => {
    if (!client) return

    // Only update editForm, not the client state or database
    const currentTags = editForm.tags || client.tags || []
    const updatedTags = currentTags.filter((tag) => tag !== tagToRemove)
    setEditForm({ ...editForm, tags: updatedTags })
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
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-glow">
                <User className="h-8 w-8 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-2xl font-bold">{client.name}</h1>
                  {isRecurringClient && (
                    <Badge className="bg-primary/10 text-primary border-primary/20">Recurring Client</Badge>
                  )}
                </div>
                <p className="text-muted-foreground">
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
                          const isoStr = dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00.000Z`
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
            <div className="flex gap-2">
              {editing ? (
                <>
                  <Button onClick={handleSaveClient} size="sm" className="bg-green-600 hover:bg-green-700">
                    <Save className="h-4 w-4 mr-2" />
                    Save
                  </Button>
                  <Button variant="outline" onClick={() => setEditing(false)} size="sm">
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                </>
              ) : (
                <div className="flex gap-2">
                  <Button onClick={() => setEditing(true)} size="sm" variant="outline">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button onClick={handleDeleteClient} size="sm" variant="destructive" disabled={deleting}>
                    {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                    {deleting ? 'Deleting...' : ''}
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
          <CardContent className="p-6">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleSaveClient()
              }}
              className="space-y-6"
            >
              {/* Basic Information */}
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <Label htmlFor="name" className="text-[14px] font-semibold text-[#000000]">
                      Name
                    </Label>
                    <Input
                      id="name"
                      value={editForm.name || ''}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      placeholder="Enter name"
                      required
                      className="mt-[16px] h-[40px] border-[1px] border-[#d1d5db] rounded-[8px] pt-[3.81px] pr-[15px] pl-[15px] pb-[3.81px] font-regular text-[14px] text-black placeholder:text-[#6b7280]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="email" className="text-[14px] font-semibold text-[#000000]">
                        Email
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        value={editForm.email || ''}
                        onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                        placeholder="Enter Email"
                        className="mt-[16px] h-[40px] border-[1px] border-[#d1d5db] rounded-[8px] pt-[3.81px] pr-[15px] pl-[15px] pb-[3.81px] font-regular text-[14px] text-black placeholder:text-[#6b7280]"
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone" className="text-[14px] font-semibold text-[#000000]">
                        Business Phone Number
                      </Label>
                      <Input
                        id="phone"
                        value={editForm.phone || ''}
                        onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                        placeholder="+34"
                        className="mt-[16px] h-[40px] border-[1px] border-[#d1d5db] rounded-[8px] pt-[3.81px] pr-[15px] pl-[15px] pb-[3.81px] font-regular text-[14px] text-black placeholder:text-[#6b7280]"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="address" className="text-[14px] font-semibold text-[#000000]">
                      Address
                    </Label>
                    <Input
                      id="address"
                      value={editForm.address || ''}
                      onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                      placeholder="Enter Address"
                      className="mt-[16px] h-[40px] border-[1px] border-[#d1d5db] rounded-[8px] pt-[3.81px] pr-[15px] pl-[15px] pb-[3.81px] font-regular text-[14px] text-black placeholder:text-[#6b7280]"
                    />
                  </div>
                </div>
              </div>

              {/* Tags */}
              <div className="space-y-4">
                <h3 className="font-semibold text-[14px] text-[#000000]">Quick Tags</h3>
                <div className="space-y-3">
                  {/* Current Tags */}
                  {(editForm.tags || client.tags || []).length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {(editForm.tags || client.tags || []).map((tag) => (
                        <Badge
                          key={tag}
                          variant="secondary"
                          className="text-[#0051fe] font-medium text-[12px] cursor-pointer"
                          onClick={() => removeTag(tag)}
                        >
                          {tag}
                          <X className="h-3 w-3 ml-1" />
                        </Badge>
                      ))}
                    </div>
                  )}

                  {/* Add New Tag */}
                  <div className="w-full mt-4 mb-4">
                    <div className="flex flex-col space-y-2">
                      <Label htmlFor="tag" className="text-[14px] font-semibold text-[#000000]">
                        Add Tags
                      </Label>
                      <div className="flex gap-2">
                        <Input
                          id="tag"
                          value={newTag}
                          onChange={(e) => setNewTag(e.target.value)}
                          placeholder="Add a tag"
                          onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                          className="flex-1 h-10"
                        />
                        <Button
                          type="button"
                          onClick={addTag}
                          className="bg-[#DFE9FF] text-black font-bold text-[14px] h-[41px] w-[139px] borde-[1px] border-[#0051FE]"
                        >
                          <Plus className="h-4 w-4" />
                          Add Tag
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="notes" className="font-semibold text-[14px] text-[#000000]">
                    Job Description
                  </Label>
                  <Textarea
                    id="notes"
                    value={editForm.notes || ''}
                    onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                    placeholder="Describe the work to be done..."
                    rows={3}
                    className="mt-[16px] border-[1px] border-[#d1d5db] rounded-[8px] pt-[3.81px] pr-[15px] pl-[15px] pb-[3.81px] font-regular text-[14px] text-black placeholder:text-[#6b7280]"
                  />
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : (
        /* View Mode - Show current information */
        <Card className="glass-card border-border/50">
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Contact Info */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  <Phone className="h-5 w-5 text-primary" />
                  Contact Information
                </h3>
                <div className="space-y-3">
                  {client.email && (
                    <div className="flex items-center gap-3 p-3 bg-gradient-subtle rounded-lg">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span>{client.email}</span>
                    </div>
                  )}
                  {client.phone && (
                    <div className="flex items-center gap-3 p-3 bg-gradient-subtle rounded-lg">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span>{client.phone}</span>
                    </div>
                  )}
                  {client.address && (
                    <div className="flex items-start gap-3 p-3 bg-gradient-subtle rounded-lg">
                      <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <span className="text-sm">{client.address}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  <Tag className="h-5 w-5 text-primary" />
                  Tags
                </h3>
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {client.tags?.map((tag) => (
                      <Badge key={tag} variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              {/* Notes Section */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  Notes
                </h3>
                <div className="space-y-3">
                  <div className="p-4 bg-gradient-subtle rounded-lg border-l-4 border-primary min-h-[100px]">
                    {client.notes ? (
                      <p className="whitespace-pre-wrap text-sm">{client.notes}</p>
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
    </div>
  )
}

export default ClientProfile
