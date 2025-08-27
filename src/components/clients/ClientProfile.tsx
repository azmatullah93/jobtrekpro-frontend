import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/axios';
import {
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  DollarSign,
  FileText,
  MessageSquare,
  Edit,
  Save,
  Trash2,
  Loader2,
  X,
  Plus,
  History,
  CreditCard,
  Tag,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  notes: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

interface Job {
  id: string;
  title: string;
  description: string;
  status: string;
  total_amount: number;
  scheduled_date: string;
  created_at: string;
}

interface ClientProfileProps {
  clientId: string;
  onClose: () => void;
}

const ClientProfile: React.FC<ClientProfileProps> = ({ clientId, onClose }) => {
  const [client, setClient] = useState<Client | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Client>>({});
  const [newNote, setNewNote] = useState('');
  const [newTag, setNewTag] = useState('');
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchClientData();
  }, [clientId]);

  const fetchClientData = async () => {
    try {
      setLoading(true);
      
      // Fetch client details
      const clientResponse = await api.get(`/clients/${clientId}`);
      const clientData = clientResponse.data.data;
      setClient(clientData);
      setEditForm(clientData);

      // Fetch client jobs
      const jobsResponse = await api.get(`/jobs?clientId=${clientId}`);
      const jobsData = jobsResponse.data.data;
      setJobs(jobsData || []);

    } catch (error) {
      console.error('Error fetching client data:', error);
      toast({
        title: "Error",
        description: "Failed to load client data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveClient = async () => {
    try {
      const response = await api.put(`/clients/${clientId}`, editForm);

      setClient({ ...client!, ...editForm });
      setEditing(false);
      toast({
        title: "Success",
        description: "Client information updated successfully",
      });
    } catch (error: any) {
      console.error('Error updating client:', error);
      const errorMessage = error.response?.data?.message || 'Failed to update client information';
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const handleDeleteClient = async () => {
    if (!client) return;
    if (!confirm(`Delete client "${client.name}"? This cannot be undone.`)) return;
    try {
      setDeleting(true);
      await api.delete(`/clients/${clientId}`);
      toast({ title: "Client deleted", description: `${client.name} was removed.` });
      if (typeof window !== 'undefined') {
        window.location.reload();
      } else {
        onClose();
      }
    } catch (error: any) {
      console.error('Error deleting client:', error);
      const errorMessage = error.response?.data?.message || 'Failed to delete client';
      toast({ title: "Error", description: errorMessage, variant: "destructive" });
    } finally { setDeleting(false); }
  };

  const addTag = async () => {
    if (!newTag.trim() || !client) return;
    
    try {
      const updatedTags = [...(client.tags || []), newTag.trim()];
      const response = await api.put(`/clients/${clientId}`, { tags: updatedTags });

      setClient({ ...client, tags: updatedTags });
      setNewTag('');
      toast({
        title: "Success",
        description: "Tag added successfully",
      });
    } catch (error: any) {
      console.error('Error adding tag:', error);
      const errorMessage = error.response?.data?.message || 'Failed to add tag';
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const removeTag = async (tagToRemove: string) => {
    if (!client) return;
    
    try {
      const updatedTags = client.tags.filter(tag => tag !== tagToRemove);
      const response = await api.put(`/clients/${clientId}`, { tags: updatedTags });

      setClient({ ...client, tags: updatedTags });
      toast({
        title: "Success",
        description: "Tag removed successfully",
      });
    } catch (error: any) {
      console.error('Error removing tag:', error);
      const errorMessage = error.response?.data?.message || 'Failed to remove tag';
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const getJobStatusBadge = (status: string) => {
    const statusConfig = {
      completed: { variant: 'default' as const, color: 'bg-green-100 text-green-800', icon: CheckCircle },
      scheduled: { variant: 'secondary' as const, color: 'bg-blue-100 text-blue-800', icon: Clock },
      in_progress: { variant: 'outline' as const, color: 'bg-yellow-100 text-yellow-800', icon: AlertCircle },
      cancelled: { variant: 'destructive' as const, color: 'bg-red-100 text-red-800', icon: X }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.scheduled;
    const IconComponent = config.icon;
    
    return (
      <Badge variant={config.variant} className={`${config.color} border-0`}>
        <IconComponent className="h-3 w-3 mr-1" />
        {status.replace('_', ' ')}
      </Badge>
    );
  };

  const totalRevenue = jobs.reduce((sum, job) => sum + (job.total_amount || 0), 0);
  const completedJobs = jobs.filter(job => job.status === 'completed').length;
  const isRecurringClient = jobs.length > 1;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading client profile...</p>
        </div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Client not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="glass-card border-border/50">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center shadow-glow">
                <User className="h-8 w-8 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-2xl font-bold">{client.name}</h1>
                  {isRecurringClient && (
                    <Badge className="bg-primary/10 text-primary border-primary/20">
                      Recurring Client
                    </Badge>
                  )}
                </div>
                <p className="text-muted-foreground">
                  Customer since {new Date(client.created_at).toLocaleDateString()}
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
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </Button>
                  <Button onClick={handleDeleteClient} size="sm" variant="destructive" disabled={deleting}>
                    {deleting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Trash2 className="h-4 w-4 mr-2" />}
                    {deleting ? 'Deleting...' : 'Delete'}
                  </Button>
                </div>
              )}
              <Button onClick={onClose} size="sm" variant="outline">
                <X className="h-4 w-4" />
                Close
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Contact Info */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <Phone className="h-5 w-5 text-primary" />
                Contact Information
              </h3>
              <div className="space-y-3">
                {editing ? (
                  <>
                    <div>
                      <Label>Email</Label>
                      <Input
                        value={editForm.email || ''}
                        onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                        placeholder="Email address"
                      />
                    </div>
                    <div>
                      <Label>Phone</Label>
                      <Input
                        value={editForm.phone || ''}
                        onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                        placeholder="Phone number"
                      />
                    </div>
                    <div>
                      <Label>Address</Label>
                      <Textarea
                        value={editForm.address || ''}
                        onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                        placeholder="Address"
                        rows={2}
                      />
                    </div>
                  </>
                ) : (
                  <>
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
                  </>
                )}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-primary" />
                Quick Stats
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-gradient-subtle rounded-lg text-center">
                  <div className="text-2xl font-bold text-primary">{jobs.length}</div>
                  <div className="text-xs text-muted-foreground">Total Jobs</div>
                </div>
                <div className="p-3 bg-gradient-subtle rounded-lg text-center">
                  <div className="text-2xl font-bold text-green-600">{completedJobs}</div>
                  <div className="text-xs text-muted-foreground">Completed</div>
                </div>
                <div className="p-3 bg-gradient-subtle rounded-lg text-center col-span-2">
                  <div className="text-2xl font-bold text-blue-600">${totalRevenue.toFixed(2)}</div>
                  <div className="text-xs text-muted-foreground">Total Revenue</div>
                </div>
              </div>
            </div>

            {/* Tags */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <Tag className="h-5 w-5 text-primary" />
                Tags
              </h3>
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {client.tags?.map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="bg-primary/10 text-primary border-primary/20 cursor-pointer hover:bg-primary/20"
                      onClick={() => removeTag(tag)}
                    >
                      {tag}
                      <X className="h-3 w-3 ml-1" />
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="Add tag"
                    onKeyPress={(e) => e.key === 'Enter' && addTag()}
                    className="text-sm"
                  />
                  <Button onClick={addTag} size="sm" variant="outline">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="jobs" className="space-y-6">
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
                              Created: {new Date(job.created_at).toLocaleDateString()}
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
      </Tabs>
    </div>
  );
};

export default ClientProfile;