import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import ClientProfile from '@/components/clients/ClientProfile';
import AddClientModal from '@/components/clients/AddClientModal';
import { 
  Plus, 
  Search, 
  Filter, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar,
  DollarSign,
  Eye,
  Users,
  Repeat,
  UserCheck,
  TrendingUp,
  Clock,
  Tag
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
  client_id: string;
  title: string;
  status: string;
  total_amount: number;
  scheduled_date: string;
  created_at: string;
}

interface ClientWithJobs extends Client {
  jobs: Job[];
  lastJobDate: string | null;
  totalRevenue: number;
  jobCount: number;
  isRecurring: boolean;
}

const Clients = () => {
  const { user } = useAuth();
  const [clients, setClients] = useState<ClientWithJobs[]>([]);
  const [filteredClients, setFilteredClients] = useState<ClientWithJobs[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    if (user) {
      fetchClients();
    }
  }, [user]);

  useEffect(() => {
    filterClients();
  }, [clients, searchTerm, statusFilter, typeFilter, activeTab]);

  const fetchClients = async () => {
    setLoading(true);
    
    try {
      const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();
      if (authError || !authUser) {
        console.error('Authentication error:', authError);
        setLoading(false);
        return;
      }
      
      // Fetch clients
      const { data: clientsData, error: clientsError } = await supabase
        .from('clients')
        .select('*')
        .eq('user_id', authUser.id)
        .order('created_at', { ascending: false });

      if (clientsError) throw clientsError;

      // Fetch all jobs for these clients
      const { data: jobsData, error: jobsError } = await supabase
        .from('jobs')
        .select('*')
        .eq('user_id', authUser.id)
        .order('created_at', { ascending: false });

      if (jobsError) throw jobsError;

      // Combine client and job data
      const clientsWithJobs = (clientsData || []).map(client => {
        const clientJobs = (jobsData || []).filter(job => job.client_id === client.id);
        const totalRevenue = clientJobs.reduce((sum, job) => sum + (job.total_amount || 0), 0);
        const completedJobs = clientJobs.filter(job => job.status === 'completed');
        const lastJob = clientJobs.length > 0 ? clientJobs[0] : null;
        
        return {
          ...client,
          jobs: clientJobs,
          lastJobDate: lastJob?.scheduled_date || lastJob?.created_at || null,
          totalRevenue,
          jobCount: clientJobs.length,
          isRecurring: completedJobs.length > 1
        };
      });

      setClients(clientsWithJobs);
    } catch (error) {
      console.error('Error fetching clients:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterClients = () => {
    let filtered = clients;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(client =>
        client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.address?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Type filter
    if (typeFilter === 'recurring') {
      filtered = filtered.filter(client => client.isRecurring);
    } else if (typeFilter === 'one-time') {
      filtered = filtered.filter(client => !client.isRecurring);
    }

    // Tab filter
    if (activeTab === 'recurring') {
      filtered = filtered.filter(client => client.isRecurring);
    } else if (activeTab === 'one-time') {
      filtered = filtered.filter(client => !client.isRecurring);
    }

    setFilteredClients(filtered);
  };

  const getStatusBadge = (client: ClientWithJobs) => {
    const now = new Date();
    const lastJobDate = client.lastJobDate ? new Date(client.lastJobDate) : null;
    const daysSinceLastJob = lastJobDate ? Math.floor((now.getTime() - lastJobDate.getTime()) / (1000 * 60 * 60 * 24)) : null;

    if (client.jobCount === 0) {
      return <Badge variant="outline" className="bg-gray-100 text-gray-800">New</Badge>;
    } else if (client.isRecurring) {
      return <Badge className="bg-green-100 text-green-800 border-green-200">Recurring</Badge>;
    } else if (daysSinceLastJob && daysSinceLastJob > 90) {
      return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-200">Inactive</Badge>;
    } else {
      return <Badge className="bg-blue-100 text-blue-800 border-blue-200">Active</Badge>;
    }
  };

  const recurringClients = clients.filter(client => client.isRecurring);
  const oneTimeClients = clients.filter(client => !client.isRecurring);
  const totalRevenue = clients.reduce((sum, client) => sum + client.totalRevenue, 0);
  const avgJobValue = clients.length > 0 ? totalRevenue / clients.reduce((sum, client) => sum + client.jobCount, 0) : 0;

  return (
    <div className="min-h-screen bg-gradient-secondary/20">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-hero rounded-3xl mx-6 mb-8 shadow-hero">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-transparent to-secondary/20" />
        <div className="relative p-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-primary rounded-2xl flex items-center justify-center shadow-glow">
                <Users className="h-7 w-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-card-foreground">Client Management</h1>
                <p className="text-muted-foreground mt-1">Build and manage your customer relationships</p>
              </div>
            </div>
            
            <Button 
              onClick={() => setShowAddModal(true)}
              className="bg-gradient-primary hover:opacity-90 transition-all hover-scale shadow-glow text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Client
            </Button>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-card/60 backdrop-blur-sm rounded-xl p-4 border border-border/50 hover-scale">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                  <Users className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Clients</p>
                  <p className="text-2xl font-bold text-blue-600">{clients.length}</p>
                </div>
              </div>
            </div>
            <div className="bg-card/60 backdrop-blur-sm rounded-xl p-4 border border-border/50 hover-scale">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                  <Repeat className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Recurring</p>
                  <p className="text-2xl font-bold text-green-600">{recurringClients.length}</p>
                </div>
              </div>
            </div>
            <div className="bg-card/60 backdrop-blur-sm rounded-xl p-4 border border-border/50 hover-scale">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                  <DollarSign className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                  <p className="text-2xl font-bold text-purple-600">${totalRevenue.toFixed(0)}</p>
                </div>
              </div>
            </div>
            <div className="bg-card/60 backdrop-blur-sm rounded-xl p-4 border border-border/50 hover-scale">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Avg Job Value</p>
                  <p className="text-2xl font-bold text-orange-600">${avgJobValue.toFixed(0)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="animate-fade-in space-y-6 px-6">
        {/* Filters */}
        <Card className="glass-card border-border/50">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search clients by name, email, phone, or address..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-background/50 border-border/50"
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-40 bg-background/50 border-border/50">
                    <SelectValue placeholder="Client Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="recurring">Recurring</SelectItem>
                    <SelectItem value="one-time">One-time</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm" className="border-border/50">
                  <Filter className="h-4 w-4 mr-2" />
                  More Filters
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-card/50 backdrop-blur-sm border border-border/50">
            <TabsTrigger value="all" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              All Clients ({clients.length})
            </TabsTrigger>
            <TabsTrigger value="recurring" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              Recurring ({recurringClients.length})
            </TabsTrigger>
            <TabsTrigger value="one-time" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              One-time ({oneTimeClients.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="space-y-6">
            {loading ? (
              <Card className="glass-card border-border/50">
                <CardContent className="p-8">
                  <div className="flex items-center justify-center">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                      <p className="text-muted-foreground">Loading clients...</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : filteredClients.length === 0 ? (
              <Card className="glass-card border-border/50">
                <CardContent className="p-16 text-center">
                  <div className="w-24 h-24 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-6 animate-float">
                    <User className="h-12 w-12 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold mb-3">
                    {clients.length === 0 ? 'No clients yet' : 'No clients found'}
                  </h3>
                  <p className="text-muted-foreground mb-6 text-lg">
                    {clients.length === 0 
                      ? 'Start building your customer base by adding your first client'
                      : 'Try adjusting your search or filter criteria'
                    }
                  </p>
                  {clients.length === 0 && (
                    <Button 
                      onClick={() => setShowAddModal(true)}
                      size="lg"
                      className="bg-gradient-primary hover:shadow-glow transition-all duration-300 hover-scale"
                    >
                      <Plus className="mr-2 h-5 w-5" />
                      Add Your First Client
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card className="glass-card border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center">
                      <Users className="h-4 w-4 text-primary" />
                    </div>
                    Client Directory ({filteredClients.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg border border-border/50 overflow-hidden">
                    <Table>
                      <TableHeader className="bg-muted/50">
                        <TableRow className="border-border/50">
                          <TableHead className="font-semibold">Client</TableHead>
                          <TableHead className="font-semibold">Contact</TableHead>
                          <TableHead className="font-semibold">Jobs</TableHead>
                          <TableHead className="font-semibold">Revenue</TableHead>
                          <TableHead className="font-semibold">Last Job</TableHead>
                          <TableHead className="font-semibold">Status</TableHead>
                          <TableHead className="font-semibold">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredClients.map((client) => (
                          <TableRow key={client.id} className="border-border/50 hover:bg-muted/30">
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
                                  <User className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                  <div className="font-semibold">{client.name}</div>
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {client.tags?.slice(0, 2).map((tag) => (
                                      <Badge key={tag} variant="secondary" className="text-xs bg-primary/10 text-primary border-primary/20">
                                        {tag}
                                      </Badge>
                                    ))}
                                    {client.tags?.length > 2 && (
                                      <Badge variant="outline" className="text-xs">
                                        +{client.tags.length - 2}
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="space-y-1 text-sm">
                                {client.email && (
                                  <div className="flex items-center gap-2">
                                    <Mail className="h-3 w-3 text-muted-foreground" />
                                    <span className="truncate max-w-40">{client.email}</span>
                                  </div>
                                )}
                                {client.phone && (
                                  <div className="flex items-center gap-2">
                                    <Phone className="h-3 w-3 text-muted-foreground" />
                                    <span>{client.phone}</span>
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="text-center">
                                <div className="font-semibold text-primary">{client.jobCount}</div>
                                <div className="text-xs text-muted-foreground">total</div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="font-semibold text-green-600">
                                ${client.totalRevenue.toFixed(2)}
                              </div>
                            </TableCell>
                            <TableCell>
                              {client.lastJobDate ? (
                                <div className="text-sm">
                                  {new Date(client.lastJobDate).toLocaleDateString()}
                                </div>
                              ) : (
                                <span className="text-muted-foreground text-sm">Never</span>
                              )}
                            </TableCell>
                            <TableCell>
                              {getStatusBadge(client)}
                            </TableCell>
                            <TableCell>
                              <Button
                                onClick={() => setSelectedClientId(client.id)}
                                size="sm"
                                variant="outline"
                                className="hover:bg-primary/10"
                              >
                                <Eye className="h-4 w-4 mr-2" />
                                View
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Add Client Modal */}
      <AddClientModal
        open={showAddModal}
        onOpenChange={setShowAddModal}
        onClientAdded={fetchClients}
      />

      {/* Client Profile Modal */}
      <Dialog open={!!selectedClientId} onOpenChange={() => setSelectedClientId(null)}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto p-0">
          <div className="p-6">
            {selectedClientId && (
              <ClientProfile
                clientId={selectedClientId}
                onClose={() => setSelectedClientId(null)}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Clients;