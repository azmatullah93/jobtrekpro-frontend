import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { 
  Calendar, 
  Clock, 
  MapPin, 
  User, 
  DollarSign, 
  Briefcase,
  X,
  Plus,
  Upload
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import PriceBookSearch from './PriceBookSearch';

interface PriceBookItem {
  id: string;
  service_name: string;
  description: string;
  category: string;
  base_price: number;
  unit: string;
  keywords: string[];
  labor_hours: number;
  materials_cost: number;
  markup_percentage: number;
}

interface JobBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate?: Date;
  selectedTimeSlot?: { start: Date; end: Date };
  onJobCreated: () => void;
}

const JobBookingModal: React.FC<JobBookingModalProps> = ({ 
  isOpen, 
  onClose, 
  selectedDate, 
  selectedTimeSlot,
  onJobCreated 
}) => {
  const [clients, setClients] = useState<any[]>([]);
  const [contractors, setContractors] = useState<any[]>([]);
  const [selectedServices, setSelectedServices] = useState<PriceBookItem[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    client_id: '',
    scheduled_date: selectedDate ? selectedDate.toISOString().slice(0, 16) : '',
    duration_minutes: 60,
    job_type: 'maintenance',
    priority: 'medium',
    location_address: '',
    total_cost: '',
    assigned_technician_id: '',
    status: 'scheduled'
  });

  useEffect(() => {
    if (isOpen) {
      console.log('Modal opened, fetching data...');
      fetchClients();
      fetchContractors();
      if (selectedTimeSlot) {
        setFormData(prev => ({
          ...prev,
          scheduled_date: selectedTimeSlot.start.toISOString().slice(0, 16),
          duration_minutes: Math.round((selectedTimeSlot.end.getTime() - selectedTimeSlot.start.getTime()) / 60000)
        }));
      }
    }
  }, [isOpen, selectedTimeSlot]);

  const fetchClients = async () => {
    try {
      const { data, error } = await supabase
        .from('clients')
        .select('id, name, address')
        .order('name');

      if (error) throw error;
      setClients(data || []);
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };

  const fetchContractors = async () => {
    try {
      const { data, error } = await supabase
        .from('contractor_profiles')
        .select('id, first_name, last_name, specializations')
        .eq('status', 'approved')
        .order('first_name');

      if (error) throw error;
      console.log('Contractors loaded:', data);
      setContractors(data || []);
    } catch (error) {
      console.error('Error fetching contractors:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Calculate total cost from selected services
      const totalServiceCost = selectedServices.reduce((total, service) => {
        const markup = service.base_price * (service.markup_percentage / 100);
        return total + service.base_price + markup;
      }, 0);

      // Get client address if selected
      const selectedClient = clients.find(c => c.id === formData.client_id);

      const jobData = {
        title: formData.title,
        description: formData.description || generateJobDescription(),
        client_id: formData.client_id || null,
        scheduled_date: formData.scheduled_date,
        duration_minutes: formData.duration_minutes,
        job_type: formData.job_type,
        priority: formData.priority,
        location_address: formData.location_address || selectedClient?.address || '',
        total_cost: totalServiceCost > 0 ? totalServiceCost : (formData.total_cost ? parseFloat(formData.total_cost) : null),
        assigned_technician_id: formData.assigned_technician_id || null,
        status: formData.status,
        user_id: user.id
      };

      const { error } = await supabase
        .from('jobs')
        .insert(jobData);

      if (error) throw error;

      toast({
        title: "Job Created",
        description: "New job has been successfully scheduled.",
      });

      onJobCreated();
      onClose();
      resetForm();
    } catch (error) {
      console.error('Error creating job:', error);
      toast({
        title: "Error",
        description: "Failed to create job. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const generateJobDescription = () => {
    if (selectedServices.length === 0) return '';
    
    const serviceNames = selectedServices.map(s => s.service_name).join(', ');
    const totalHours = selectedServices.reduce((total, service) => total + service.labor_hours, 0);
    
    return `Services: ${serviceNames}. Estimated duration: ${totalHours} hours.`;
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      client_id: '',
      scheduled_date: selectedDate ? selectedDate.toISOString().slice(0, 16) : '',
      duration_minutes: 60,
      job_type: 'maintenance',
      priority: 'medium',
      location_address: '',
      total_cost: '',
      assigned_technician_id: '',
      status: 'scheduled'
    });
    setSelectedServices([]);
  };

  const handleServiceSelect = (service: PriceBookItem) => {
    setSelectedServices(prev => [...prev, service]);
    
    // Auto-update job details based on selected service
    if (!formData.title) {
      setFormData(prev => ({ ...prev, title: service.service_name }));
    }
    
    // Update estimated duration based on selected services
    const totalHours = [...selectedServices, service].reduce((total, s) => total + s.labor_hours, 0);
    setFormData(prev => ({ 
      ...prev, 
      duration_minutes: Math.round(totalHours * 60),
      job_type: service.category.toLowerCase()
    }));
  };

  const handleRemoveService = (serviceId: string) => {
    setSelectedServices(prev => prev.filter(s => s.id !== serviceId));
    
    // Recalculate duration
    const remainingServices = selectedServices.filter(s => s.id !== serviceId);
    const totalHours = remainingServices.reduce((total, s) => total + s.labor_hours, 0);
    setFormData(prev => ({ 
      ...prev, 
      duration_minutes: Math.max(totalHours * 60, 60) // minimum 1 hour
    }));
  };

  const handleClientSelect = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    setFormData(prev => ({
      ...prev,
      client_id: clientId,
      location_address: client?.address || prev.location_address
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Book New Job
              </CardTitle>
              <CardDescription>
                Schedule a new service job for your team
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Price Book Search - First Priority */}
            <Card className="border-primary/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Services & Pricing
                </CardTitle>
                <CardDescription>
                  Search and select services from your price book
                </CardDescription>
              </CardHeader>
              <CardContent>
                <PriceBookSearch
                  onServiceSelect={handleServiceSelect}
                  selectedServices={selectedServices}
                  onRemoveService={handleRemoveService}
                />
              </CardContent>
            </Card>

            <Separator />

            {/* Job Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Job Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="e.g., HVAC Maintenance, Plumbing Repair"
                required
              />
            </div>

            {/* Job Type and Priority */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="job_type">Job Type</Label>
                <Select 
                  value={formData.job_type} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, job_type: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hvac">HVAC</SelectItem>
                    <SelectItem value="plumbing">Plumbing</SelectItem>
                    <SelectItem value="electrical">Electrical</SelectItem>
                    <SelectItem value="landscaping">Landscaping</SelectItem>
                    <SelectItem value="cleaning">Cleaning</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                    <SelectItem value="installation">Installation</SelectItem>
                    <SelectItem value="inspection">Inspection</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select 
                  value={formData.priority} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, priority: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Client Selection */}
            <div className="space-y-2">
              <Label htmlFor="client">Client</Label>
              <Select value={formData.client_id} onValueChange={handleClientSelect}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a client (optional)" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map(client => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label htmlFor="location">Location Address</Label>
              <Input
                id="location"
                value={formData.location_address}
                onChange={(e) => setFormData(prev => ({ ...prev, location_address: e.target.value }))}
                placeholder="Job location address"
              />
            </div>

            {/* Date and Duration */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="scheduled_date">Scheduled Date & Time *</Label>
                <Input
                  id="scheduled_date"
                  type="datetime-local"
                  value={formData.scheduled_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, scheduled_date: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">Duration (minutes)</Label>
                <Input
                  id="duration"
                  type="number"
                  value={formData.duration_minutes}
                  onChange={(e) => setFormData(prev => ({ ...prev, duration_minutes: parseInt(e.target.value) || 60 }))}
                  min="15"
                  step="15"
                />
              </div>
            </div>

            {/* Technician Assignment */}
            <div className="space-y-2">
              <Label htmlFor="technician">Assign Technician</Label>
              <Select 
                value={formData.assigned_technician_id} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, assigned_technician_id: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select technician (optional)" />
                </SelectTrigger>
                <SelectContent className="z-50 bg-popover border border-border shadow-lg">
                  {contractors.length === 0 ? (
                    <SelectItem value="no-contractors" disabled>
                      No contractors available
                    </SelectItem>
                  ) : (
                    contractors.map(contractor => (
                      <SelectItem key={contractor.id} value={contractor.id}>
                        {contractor.first_name} {contractor.last_name}
                        {contractor.specializations && contractor.specializations.length > 0 && (
                          <Badge variant="secondary" className="ml-2">
                            {contractor.specializations[0]}
                          </Badge>
                        )}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Cost - Show calculated or manual */}
            <div className="space-y-2">
              <Label htmlFor="cost">
                {selectedServices.length > 0 ? 'Additional Cost ($)' : 'Estimated Cost ($)'}
              </Label>
              {selectedServices.length > 0 && (
                <div className="text-sm text-muted-foreground mb-2">
                  Services total: ${selectedServices.reduce((total, service) => {
                    const markup = service.base_price * (service.markup_percentage / 100);
                    return total + service.base_price + markup;
                  }, 0).toFixed(2)}
                </div>
              )}
              <Input
                id="cost"
                type="number"
                step="0.01"
                value={formData.total_cost}
                onChange={(e) => setFormData(prev => ({ ...prev, total_cost: e.target.value }))}
                placeholder={selectedServices.length > 0 ? "Additional cost beyond services" : "0.00"}
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description || generateJobDescription()}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Job details, special instructions, etc."
                rows={3}
              />
              {selectedServices.length > 0 && !formData.description && (
                <div className="text-xs text-muted-foreground">
                  Auto-generated from selected services
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Creating...' : 'Create Job'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default JobBookingModal;