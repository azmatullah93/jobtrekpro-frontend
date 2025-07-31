import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import SmartDispatchPanel from "./SmartDispatchPanel";
import { 
  CalendarIcon, 
  Clock, 
  User, 
  MapPin, 
  DollarSign, 
  CreditCard,
  Search,
  Plus,
  UserPlus,
  Zap,
  CheckCircle,
  AlertCircle,
  X,
  Trash2
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface Client {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
}

interface Technician {
  id: string;
  name: string;
  email: string;
  specializations?: string[];
  status?: string;
}

interface PriceBookItem {
  id: string;
  service_name: string;
  base_price?: number;
  description?: string;
  category?: string;
  labor_hours?: number;
  materials_cost?: number;
  markup_percentage?: number;
}

interface EnhancedBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBookingComplete: (booking: any) => void;
  selectedDate?: Date;
  selectedSlot?: any;
}

const EnhancedBookingModal: React.FC<EnhancedBookingModalProps> = ({
  isOpen,
  onClose,
  onBookingComplete,
  selectedDate,
  selectedSlot
}) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  // Form data
  const [clientData, setClientData] = useState({
    id: '',
    name: '',
    email: '',
    phone: '',
    address: ''
  });
  const [jobData, setJobData] = useState({
    title: '',
    description: '',
    serviceType: '',
    estimatedDuration: 60,
    priority: 'medium'
  });
  const [schedulingData, setSchedulingData] = useState({
    date: selectedDate || new Date(),
    time: selectedSlot?.start ? format(selectedSlot.start, 'HH:mm') : '09:00',
    technicianId: '',
    smartDispatch: false
  });
  const [showSmartDispatch, setShowSmartDispatch] = useState(false);
  
  // Service line items supporting multiple services
  const [serviceLineItems, setServiceLineItems] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  
  const [pricingData, setPricingData] = useState({
    servicePrice: 0,
    depositType: 'percentage', // 'percentage' or 'fixed'
    depositAmount: 20, // 20% default
    depositFixed: 0,
    totalEstimate: 0
  });

  // Data lists
  const [clients, setClients] = useState<Client[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [priceBook, setPriceBook] = useState<PriceBookItem[]>([]);
  const [filteredClients, setFilteredClients] = useState<Client[]>([]);
  
  // UI states
  const [clientSearch, setClientSearch] = useState('');
  const [showNewClientForm, setShowNewClientForm] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  

  useEffect(() => {
    if (isOpen) {
      fetchData();
    }
  }, [isOpen]);

  useEffect(() => {
    if (clientSearch) {
      const filtered = clients.filter(client => 
        client.name.toLowerCase().includes(clientSearch.toLowerCase()) ||
        client.email?.toLowerCase().includes(clientSearch.toLowerCase()) ||
        client.phone?.includes(clientSearch)
      );
      setFilteredClients(filtered);
    } else {
      setFilteredClients(clients);
    }
  }, [clientSearch, clients]);

  useEffect(() => {
    if (selectedService) {
      const basePrice = selectedService.base_price || 0;
      const materialsPrice = selectedService.materials_cost || 0;
      const markup = selectedService.markup_percentage || 0;
      const total = (basePrice + materialsPrice) * (1 + markup / 100);
      
      setPricingData(prev => ({
        ...prev,
        servicePrice: total,
        totalEstimate: total
      }));
    }
  }, [selectedService]);

  const fetchData = async () => {
    try {
      // Fetch clients
      const { data: clientsData } = await supabase
        .from('clients')
        .select('*')
        .order('name');
      
      // Fetch technicians (from contractor profiles)
      const { data: techData } = await supabase
        .from('contractor_profiles')
        .select('*')
        .eq('status', 'approved');
      
      // Fetch price book
      const { data: priceData } = await supabase
        .from('price_book')
        .select('*')
        .eq('is_active', true)
        .order('service_name');

      setClients(clientsData || []);
      setTechnicians(techData?.map(tech => ({
        id: tech.id,
        name: `${tech.first_name} ${tech.last_name}`,
        email: tech.email,
        specializations: tech.specializations || [],
        status: tech.status
      })) || []);
      setPriceBook(priceData || []);
      setFilteredClients(clientsData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to load data. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleClientSelect = (client: Client) => {
    setClientData({
      id: client.id,
      name: client.name,
      email: client.email || '',
      phone: client.phone || '',
      address: client.address || ''
    });
    setClientSearch(client.name);
    setShowNewClientForm(false);
  };

  const handleCreateNewClient = async () => {
    console.log('🔥 Create client button clicked!');
    console.log('📋 Client data:', clientData);
    console.log('📝 Client name value:', `"${clientData.name}"`);
    console.log('📝 Client name length:', clientData.name?.length);
    
    if (!clientData.name || clientData.name.trim() === '') {
      console.log('❌ No client name provided or empty string');
      toast({
        title: "Error",
        description: "Client name is required",
        variant: "destructive"
      });
      return;
    }

    console.log('✅ Client name validation passed');

    try {
      if (!user) {
        console.log('❌ No user logged in');
        toast({
          title: "Error",
          description: "You must be logged in to create clients",
          variant: "destructive"
        });
        return;
      }

      console.log('✅ User validation passed');
      console.log('💾 Inserting client to database...');
      console.log('👤 User ID:', user.id);

      const clientPayload = {
        name: clientData.name.trim(),
        email: clientData.email?.trim() || null,
        phone: clientData.phone?.trim() || null,
        address: clientData.address?.trim() || null,
        user_id: user.id
      };
      
      console.log('📦 Client payload:', clientPayload);

      const { data, error } = await supabase
        .from('clients')
        .insert([clientPayload])
        .select()
        .single();

      console.log('📊 Database response:', { data, error });

      if (error) {
        console.error('💥 Database error:', error);
        throw error;
      }

      console.log('✅ Client created successfully:', data);
      setClientData({ ...clientData, id: data.id });
      setClients([...clients, data]);
      setShowNewClientForm(false);
      
      toast({
        title: "Success",
        description: "New client created successfully"
      });
    } catch (error) {
      console.error('❌ Error creating client:', error);
      toast({
        title: "Error",
        description: `Failed to create client: ${error.message}`,
        variant: "destructive"
      });
    }
  };

  const handleServiceSelect = (service: PriceBookItem) => {
    setSelectedService(service);
    setJobData(prev => ({
      ...prev,
      title: service.service_name,
      serviceType: service.category || 'General',
      estimatedDuration: (service.labor_hours || 1) * 60
    }));
  };

  const addServiceLineItem = () => {
    if (!selectedService) return;
    
    const basePrice = selectedService.base_price || 0;
    const materialsPrice = selectedService.materials_cost || 0;
    const markup = selectedService.markup_percentage || 0;
    const totalPrice = (basePrice + materialsPrice) * (1 + markup / 100);
    
    const newItem = {
      id: Date.now().toString(),
      serviceId: selectedService.id,
      serviceName: selectedService.service_name,
      description: selectedService.description || '',
      laborHours: selectedService.labor_hours || 1,
      adjustedLaborHours: selectedService.labor_hours || 1,
      basePrice: basePrice,
      adjustedBasePrice: basePrice,
      materialsPrice: materialsPrice,
      adjustedMaterialsPrice: materialsPrice,
      markup: markup,
      totalPrice: totalPrice,
      adjustedTotalPrice: totalPrice,
      quantity: 1
    };
    
    setServiceLineItems(prev => [...prev, newItem]);
    updateTotalEstimate([...serviceLineItems, newItem]);
    setSelectedService(null);
  };

  const updateLineItem = (itemId: string, field: string, value: any) => {
    setServiceLineItems(prev => {
      const updated = prev.map(item => {
        if (item.id === itemId) {
          const updatedItem = { ...item, [field]: value };
          
          // Recalculate total when price fields change
          if (field === 'adjustedBasePrice' || field === 'adjustedMaterialsPrice' || field === 'quantity' || field === 'adjustedLaborHours') {
            const total = (updatedItem.adjustedBasePrice + updatedItem.adjustedMaterialsPrice) * updatedItem.quantity;
            updatedItem.adjustedTotalPrice = total;
          }
          
          return updatedItem;
        }
        return item;
      });
      
      updateTotalEstimate(updated);
      return updated;
    });
  };

  const removeLineItem = (itemId: string) => {
    setServiceLineItems(prev => {
      const updated = prev.filter(item => item.id !== itemId);
      updateTotalEstimate(updated);
      return updated;
    });
  };

  const updateTotalEstimate = (items: any[]) => {
    const total = items.reduce((sum, item) => sum + item.adjustedTotalPrice, 0);
    setPricingData(prev => ({
      ...prev,
      servicePrice: total,
      totalEstimate: total
    }));
  };

  const calculateDepositAmount = () => {
    if (pricingData.depositType === 'percentage') {
      return (pricingData.totalEstimate * pricingData.depositAmount) / 100;
    }
    return pricingData.depositFixed;
  };

  const handleBookingSubmit = async () => {
    if (!clientData.id || !jobData.title || !schedulingData.technicianId) {
      toast({
        title: "Error",
        description: "Please complete all required fields",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const scheduledDateTime = new Date(schedulingData.date);
      const [hours, minutes] = schedulingData.time.split(':');
      scheduledDateTime.setHours(parseInt(hours), parseInt(minutes));

      const { data, error } = await supabase
        .from('jobs')
        .insert([{
          title: jobData.title,
          description: jobData.description,
          client_id: clientData.id,
          assigned_technician_id: schedulingData.technicianId,
          scheduled_date: scheduledDateTime.toISOString(),
          duration_minutes: jobData.estimatedDuration,
          job_type: jobData.serviceType,
          status: 'scheduled',
          priority: jobData.priority,
          location_address: clientData.address,
          total_amount: pricingData.totalEstimate,
          payment_status: calculateDepositAmount() > 0 ? 'deposit_pending' : 'pending'
        }])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Booking created successfully!"
      });

      onBookingComplete(data);
      handleClose();
    } catch (error) {
      console.error('Error creating booking:', error);
      toast({
        title: "Error",
        description: "Failed to create booking",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStep(1);
    setClientData({ id: '', name: '', email: '', phone: '', address: '' });
    setJobData({ title: '', description: '', serviceType: '', estimatedDuration: 60, priority: 'medium' });
    setSchedulingData({ date: new Date(), time: '09:00', technicianId: '', smartDispatch: false });
    setPricingData({ servicePrice: 0, depositType: 'percentage', depositAmount: 20, depositFixed: 0, totalEstimate: 0 });
    setClientSearch('');
    setShowNewClientForm(false);
    setSelectedService(null);
    onClose();
  };

  const nextStep = () => setStep(prev => Math.min(prev + 1, 4));
  const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            New Booking - Step {step} of 4
          </DialogTitle>
        </DialogHeader>

        {/* Progress indicator */}
        <div className="flex gap-2 mb-6">
          {[1, 2, 3, 4].map((num) => (
            <div 
              key={num}
              className={cn(
                "flex-1 h-2 rounded-full",
                num <= step ? "bg-primary" : "bg-muted"
              )}
            />
          ))}
        </div>

        <ScrollArea className="h-[60vh]">
          {/* Step 1: Client Selection */}
          {step === 1 && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Select or Create Client
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <Label>Search Existing Clients</Label>
                      <div className="relative">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="Search by name, email, or phone..."
                          value={clientSearch}
                          onChange={(e) => setClientSearch(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      onClick={() => setShowNewClientForm(!showNewClientForm)}
                      className="mt-6"
                    >
                      <UserPlus className="h-4 w-4 mr-2" />
                      New Client
                    </Button>
                  </div>

                  {!showNewClientForm && (
                    <div className="max-h-40 overflow-y-auto space-y-2">
                      {filteredClients.map((client) => (
                        <div
                          key={client.id}
                          className={cn(
                            "p-3 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors",
                            clientData.id === client.id && "border-primary bg-primary/10"
                          )}
                          onClick={() => handleClientSelect(client)}
                        >
                          <div className="font-medium">{client.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {client.email} • {client.phone}
                          </div>
                          {client.address && (
                            <div className="text-sm text-muted-foreground flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {client.address}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {showNewClientForm && (
                    <div className="space-y-4 p-4 border rounded-lg bg-muted/20">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Client Name *</Label>
                          <Input
                            value={clientData.name}
                            onChange={(e) => setClientData(prev => ({ ...prev, name: e.target.value }))}
                            placeholder="Enter client name"
                          />
                        </div>
                        <div>
                          <Label>Phone</Label>
                          <Input
                            value={clientData.phone}
                            onChange={(e) => setClientData(prev => ({ ...prev, phone: e.target.value }))}
                            placeholder="(555) 123-4567"
                          />
                        </div>
                      </div>
                      <div>
                        <Label>Email</Label>
                        <Input
                          type="email"
                          value={clientData.email}
                          onChange={(e) => setClientData(prev => ({ ...prev, email: e.target.value }))}
                          placeholder="client@email.com"
                        />
                      </div>
                      <div>
                        <Label>Address</Label>
                        <Input
                          value={clientData.address}
                          onChange={(e) => setClientData(prev => ({ ...prev, address: e.target.value }))}
                          placeholder="123 Main St, City, State 12345"
                        />
                      </div>
                      <Button onClick={handleCreateNewClient} className="w-full">
                        Create Client
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Step 2: Service & Pricing */}
          {step === 2 && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    Service & Quote
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Service Selection */}
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <Label>Select from Price Book</Label>
                      <Select onValueChange={(value) => {
                        const service = priceBook.find(s => s.id === value);
                        if (service) handleServiceSelect(service);
                      }}>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose a service..." />
                        </SelectTrigger>
                        <SelectContent>
                          {priceBook.map((service) => (
                            <SelectItem key={service.id} value={service.id}>
                              <div className="flex justify-between items-center w-full">
                                <span>{service.service_name}</span>
                                <span className="text-muted-foreground ml-4">
                                  ${((service.base_price || 0) + (service.materials_cost || 0)) * (1 + (service.markup_percentage || 0) / 100)}
                                </span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button 
                      variant="outline"
                      onClick={addServiceLineItem}
                      disabled={!selectedService}
                      className="mt-6"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Service
                    </Button>
                  </div>

                  {/* Service Line Items */}
                  {serviceLineItems.length > 0 && (
                    <Card className="bg-muted/20">
                      <CardHeader>
                        <CardTitle className="text-base">Service Line Items</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {serviceLineItems.map((item) => (
                          <div key={item.id} className="p-3 border rounded-lg bg-background">
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-medium">{item.serviceName}</h4>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeLineItem(item.id)}
                                className="h-6 w-6 p-0"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                            
                            <div className="grid grid-cols-4 gap-2 text-sm">
                              <div>
                                <Label className="text-xs">Labor Hours</Label>
                                <Input
                                  type="number"
                                  step="0.5"
                                  value={item.adjustedLaborHours}
                                  onChange={(e) => updateLineItem(item.id, 'adjustedLaborHours', parseFloat(e.target.value) || 0)}
                                  className="h-8"
                                />
                              </div>
                              <div>
                                <Label className="text-xs">Base Price ($)</Label>
                                <Input
                                  type="number"
                                  step="0.01"
                                  value={item.adjustedBasePrice}
                                  onChange={(e) => updateLineItem(item.id, 'adjustedBasePrice', parseFloat(e.target.value) || 0)}
                                  className="h-8"
                                />
                              </div>
                              <div>
                                <Label className="text-xs">Materials ($)</Label>
                                <Input
                                  type="number"
                                  step="0.01"
                                  value={item.adjustedMaterialsPrice}
                                  onChange={(e) => updateLineItem(item.id, 'adjustedMaterialsPrice', parseFloat(e.target.value) || 0)}
                                  className="h-8"
                                />
                              </div>
                              <div>
                                <Label className="text-xs">Quantity</Label>
                                <Input
                                  type="number"
                                  min="1"
                                  value={item.quantity}
                                  onChange={(e) => updateLineItem(item.id, 'quantity', parseInt(e.target.value) || 1)}
                                  className="h-8"
                                />
                              </div>
                            </div>
                            
                            <div className="flex justify-between items-center mt-2 pt-2 border-t">
                              <span className="text-sm text-muted-foreground">
                                {item.quantity} × ${(item.adjustedBasePrice + item.adjustedMaterialsPrice).toFixed(2)}
                              </span>
                              <span className="font-medium">
                                Total: ${item.adjustedTotalPrice.toFixed(2)}
                              </span>
                            </div>
                          </div>
                        ))}
                        
                        <div className="pt-3 border-t">
                          <div className="flex justify-between items-center text-lg font-bold">
                            <span>Service Total:</span>
                            <span>${pricingData.totalEstimate.toFixed(2)}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  <Separator />

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Job Title *</Label>
                      <Input
                        value={jobData.title}
                        onChange={(e) => setJobData(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="Enter job title"
                      />
                    </div>
                    <div>
                      <Label>Service Type</Label>
                      <Input
                        value={jobData.serviceType}
                        onChange={(e) => setJobData(prev => ({ ...prev, serviceType: e.target.value }))}
                        placeholder="e.g., Plumbing, HVAC, Cleaning"
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Job Description</Label>
                    <Textarea
                      value={jobData.description}
                      onChange={(e) => setJobData(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Describe the work to be done..."
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Estimated Duration (minutes)</Label>
                      <Input
                        type="number"
                        value={jobData.estimatedDuration}
                        onChange={(e) => setJobData(prev => ({ ...prev, estimatedDuration: parseInt(e.target.value) || 60 }))}
                      />
                    </div>
                    <div>
                      <Label>Priority</Label>
                      <Select value={jobData.priority} onValueChange={(value) => setJobData(prev => ({ ...prev, priority: value }))}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="urgent">Urgent</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Step 3: Scheduling & Assignment */}
          {step === 3 && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Schedule & Assign
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Date</Label>
                      <Popover open={showDatePicker} onOpenChange={setShowDatePicker}>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-full justify-start text-left">
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {format(schedulingData.date, 'PPP')}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={schedulingData.date}
                            onSelect={(date) => {
                              if (date) {
                                setSchedulingData(prev => ({ ...prev, date }));
                                setShowDatePicker(false);
                              }
                            }}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div>
                      <Label>Time</Label>
                      <Input
                        type="time"
                        value={schedulingData.time}
                        onChange={(e) => setSchedulingData(prev => ({ ...prev, time: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Assign Technician</Label>
                    <Select value={schedulingData.technicianId} onValueChange={(value) => setSchedulingData(prev => ({ ...prev, technicianId: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select technician..." />
                      </SelectTrigger>
                      <SelectContent>
                        {technicians.map((tech) => (
                          <SelectItem key={tech.id} value={tech.id}>
                            <div className="flex justify-between items-center w-full">
                              <span>{tech.name}</span>
                              {tech.specializations && tech.specializations.length > 0 && (
                                <div className="flex gap-1 ml-4">
                                  {tech.specializations.slice(0, 2).map((spec) => (
                                    <Badge key={spec} variant="secondary" className="text-xs">
                                      {spec}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="p-4 border rounded-lg bg-blue-50/50">
                    <div className="flex items-center gap-2 mb-2">
                      <Zap className="h-4 w-4 text-blue-600" />
                      <span className="font-medium">Smart Dispatch Available</span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      Let AI recommend the best technician based on location, skills, and availability.
                    </p>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => {
                        console.log('Smart Dispatch clicked', { address: clientData.address, serviceType: jobData.serviceType });
                        setShowSmartDispatch(true);
                      }}
                      disabled={!clientData.address || !jobData.serviceType}
                    >
                      <Zap className="h-4 w-4 mr-2" />
                      Use Smart Dispatch
                    </Button>
                    {(!clientData.address || !jobData.serviceType) && (
                      <p className="text-xs text-muted-foreground mt-2">
                        Requires job location and service type
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Step 4: Deposit & Payment */}
          {step === 4 && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Deposit & Payment
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Deposit Type</Label>
                    <Select value={pricingData.depositType} onValueChange={(value: 'percentage' | 'fixed') => setPricingData(prev => ({ ...prev, depositType: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="percentage">Percentage</SelectItem>
                        <SelectItem value="fixed">Fixed Amount</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {pricingData.depositType === 'percentage' ? (
                    <div>
                      <Label>Deposit Percentage (%)</Label>
                      <Input
                        type="number"
                        value={pricingData.depositAmount}
                        onChange={(e) => setPricingData(prev => ({ ...prev, depositAmount: parseFloat(e.target.value) || 0 }))}
                        placeholder="20"
                      />
                    </div>
                  ) : (
                    <div>
                      <Label>Fixed Deposit Amount ($)</Label>
                      <Input
                        type="number"
                        value={pricingData.depositFixed}
                        onChange={(e) => setPricingData(prev => ({ ...prev, depositFixed: parseFloat(e.target.value) || 0 }))}
                        placeholder="0.00"
                      />
                    </div>
                  )}

                  <Card className="bg-muted/20">
                    <CardContent className="pt-4">
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Service Total:</span>
                          <span className="font-medium">${pricingData.totalEstimate.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Deposit Required:</span>
                          <span className="font-medium">${calculateDepositAmount().toFixed(2)}</span>
                        </div>
                        <Separator />
                        <div className="flex justify-between text-lg">
                          <span className="font-medium">Remaining Balance:</span>
                          <span className="font-bold">${(pricingData.totalEstimate - calculateDepositAmount()).toFixed(2)}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <div className="p-4 border rounded-lg bg-yellow-50/50">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertCircle className="h-4 w-4 text-yellow-600" />
                      <span className="font-medium">Payment Processing</span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      Stripe integration not yet configured. Deposit collection will be marked as pending.
                    </p>
                    <Button variant="outline" size="sm" disabled>
                      <CreditCard className="h-4 w-4 mr-2" />
                      Collect Deposit (Setup Required)
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Booking Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5" />
                    Booking Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="font-medium">Client</div>
                      <div>{clientData.name}</div>
                    </div>
                    <div>
                      <div className="font-medium">Service</div>
                      <div>{jobData.title}</div>
                    </div>
                    <div>
                      <div className="font-medium">Date & Time</div>
                      <div>{format(schedulingData.date, 'PPP')} at {schedulingData.time}</div>
                    </div>
                    <div>
                      <div className="font-medium">Technician</div>
                      <div>{technicians.find(t => t.id === schedulingData.technicianId)?.name || 'Not assigned'}</div>
                    </div>
                    <div>
                      <div className="font-medium">Duration</div>
                      <div>{jobData.estimatedDuration} minutes</div>
                    </div>
                    <div>
                      <div className="font-medium">Total Amount</div>
                      <div className="font-bold">${pricingData.totalEstimate.toFixed(2)}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </ScrollArea>

        {/* Navigation buttons */}
        <div className="flex justify-between pt-4 border-t">
          <Button variant="outline" onClick={step === 1 ? handleClose : prevStep}>
            {step === 1 ? 'Cancel' : 'Previous'}
          </Button>
          
          <div className="flex gap-2">
            {step < 4 && (
              <Button 
                onClick={nextStep}
                disabled={
                  (step === 1 && !clientData.name) ||
                  (step === 2 && !jobData.title) ||
                  (step === 3 && !schedulingData.technicianId)
                }
              >
                Next
              </Button>
            )}
            {step === 4 && (
              <Button onClick={handleBookingSubmit} disabled={loading}>
                {loading ? 'Creating...' : 'Create Booking'}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
      
      {/* Smart Dispatch Panel */}
      {showSmartDispatch && (
        <SmartDispatchPanel
          jobId="temp-job-id"
          jobLocation={clientData.address}
          jobType={jobData.serviceType}
          scheduledTime={new Date(schedulingData.date)}
          onAssignTechnician={(technicianId) => {
            setSchedulingData(prev => ({ ...prev, technicianId }));
            setShowSmartDispatch(false);
          }}
          onClose={() => setShowSmartDispatch(false)}
        />
      )}
    </Dialog>
  );
};

export default EnhancedBookingModal;