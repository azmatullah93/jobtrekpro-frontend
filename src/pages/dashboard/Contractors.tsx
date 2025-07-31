import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import {
  User,
  Plus,
  MapPin,
  Clock,
  DollarSign,
  Star,
  TrendingUp,
  Users,
  CheckCircle,
  XCircle,
  AlertCircle,
  Calendar,
  Phone,
  Mail,
  Car,
  Wrench,
  Shield,
  FileText,
  Search,
  Filter,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  MessageCircle,
  Award,
  Activity,
  Target,
  Zap,
  BarChart3,
  TrendingDown,
  Settings,
  Download
} from 'lucide-react';

interface ContractorProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
  specializations: string[];
  skillLevel: string;
  yearsExperience: number;
  hourlyRate: number;
  homeBaseAddress: string;
  serviceRadius: number;
  serviceAreas: string[];
  hasVehicle: boolean;
  vehicleType: string;
  ownsTools: boolean;
  licenseNumber: string;
  licenseState: string;
  insuranceProvider?: string;
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  onboardingCompleted: boolean;
  createdAt: string;
  lastActive: string;
}

const mockContractors: ContractorProfile[] = [
  {
    id: "1",
    firstName: "Sarah",
    lastName: "Johnson",
    email: "sarah.johnson@email.com",
    phone: "(555) 123-4567",
    specializations: ["plumbing", "electrical"],
    skillLevel: "expert",
    yearsExperience: 8,
    hourlyRate: 85,
    homeBaseAddress: "123 Main St, Downtown",
    serviceRadius: 25,
    serviceAreas: ["Downtown", "Midtown", "Suburbs"],
    hasVehicle: true,
    vehicleType: "truck",
    ownsTools: true,
    licenseNumber: "PL12345",
    licenseState: "CA",
    status: "approved",
    onboardingCompleted: true,
    createdAt: "2024-01-15",
    lastActive: "2024-01-20"
  },
];

const Contractors = () => {
  const { toast } = useToast();
  const [contractors, setContractors] = useState<ContractorProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedContractor, setSelectedContractor] = useState<ContractorProfile | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  
  const [newContractor, setNewContractor] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    specializations: ["cleaning"],
    skillLevel: "",
    yearsExperience: 0,
    hourlyRate: 0,
    homeBaseAddress: "",
    serviceRadius: 25,
    serviceAreas: [],
    hasVehicle: false,
    vehicleType: "",
    ownsTools: false,
    licenseNumber: "",
    licenseState: "",
    insuranceProvider: "",
    emergencyContactName: "",
    emergencyContactPhone: ""
  });

  const loadContractors = async () => {
    console.log('🔄 Loading contractors...');
    setLoading(true);
    
    try {
      // Check auth first
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      console.log('👤 Current user:', user?.id, authError);
      
      if (!user) {
        console.log('❌ No authenticated user');
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('contractor_profiles')
        .select('*')
        .order('created_at', { ascending: false });

      console.log('📊 Contractors database response:', { data, error });

      if (error) {
        console.error('❌ Error loading contractors:', error);
        setContractors([]);
      } else {
        console.log(`✅ Found ${data?.length || 0} contractors in database`);
        const transformedData = (data || []).map(contractor => ({
          id: contractor.id,
          firstName: contractor.first_name,
          lastName: contractor.last_name,
          email: contractor.email,
          phone: contractor.phone || '',
          dateOfBirth: contractor.date_of_birth || '',
          specializations: contractor.specializations || [],
          skillLevel: contractor.skill_level || '',
          yearsExperience: contractor.years_experience || 0,
          hourlyRate: contractor.hourly_rate || 0,
          homeBaseAddress: contractor.home_base_address || '',
          serviceRadius: contractor.service_radius || 25,
          serviceAreas: contractor.service_areas || [],
          hasVehicle: contractor.has_vehicle || false,
          vehicleType: contractor.vehicle_type || '',
          ownsTools: contractor.owns_tools || false,
          licenseNumber: contractor.license_number || '',
          licenseState: contractor.license_state || '',
          insuranceProvider: contractor.insurance_provider || '',
          status: contractor.status as 'pending' | 'approved' | 'rejected' | 'suspended',
          onboardingCompleted: true,
          createdAt: contractor.created_at?.split('T')[0] || '',
          lastActive: contractor.updated_at?.split('T')[0] || ''
        }));
        console.log('🔄 Transformed contractors:', transformedData);
        setContractors(transformedData);
      }
    } catch (error) {
      console.error('💥 Exception in loadContractors:', error);
      setContractors([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContractors();
  }, []);

  const nextStep = () => {
    if (onboardingStep < 4) {
      setOnboardingStep(onboardingStep + 1);
    }
  };

  const prevStep = () => {
    if (onboardingStep > 1) {
      setOnboardingStep(onboardingStep - 1);
    }
  };

  const handleApproveContractor = async (contractorId: string) => {
    try {
      const { error } = await supabase
        .from('contractor_profiles')
        .update({ status: 'approved' })
        .eq('id', contractorId);

      if (error) throw error;

      // Update local state
      setContractors(contractors.map(c => 
        c.id === contractorId ? { ...c, status: 'approved' } : c
      ));

      toast({
        title: "Success",
        description: "Contractor approved successfully",
        variant: "default"
      });
    } catch (error) {
      console.error('Error approving contractor:', error);
      toast({
        title: "Error",
        description: "Failed to approve contractor",
        variant: "destructive"
      });
    }
  };

  const handleRejectContractor = async (contractorId: string) => {
    try {
      const { error } = await supabase
        .from('contractor_profiles')
        .update({ status: 'rejected' })
        .eq('id', contractorId);

      if (error) throw error;

      // Update local state
      setContractors(contractors.map(c => 
        c.id === contractorId ? { ...c, status: 'rejected' } : c
      ));

      toast({
        title: "Success", 
        description: "Contractor rejected",
        variant: "default"
      });
    } catch (error) {
      console.error('Error rejecting contractor:', error);
      toast({
        title: "Error",
        description: "Failed to reject contractor",
        variant: "destructive"
      });
    }
  };

  const handleDeleteContractor = async (contractorId: string) => {
    if (!confirm('Are you sure you want to permanently delete this contractor? This action cannot be undone.')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('contractor_profiles')
        .delete()
        .eq('id', contractorId);

      if (error) throw error;

      // Update local state
      setContractors(contractors.filter(c => c.id !== contractorId));

      toast({
        title: "Success",
        description: "Contractor deleted successfully",
        variant: "default"
      });

      // Close details modal if this contractor was selected
      if (selectedContractor?.id === contractorId) {
        setIsDetailsOpen(false);
        setSelectedContractor(null);
      }
    } catch (error) {
      console.error('Error deleting contractor:', error);
      toast({
        title: "Error",
        description: "Failed to delete contractor",
        variant: "destructive"
      });
    }
  };

  const openContractorDetails = (contractor: ContractorProfile) => {
    setSelectedContractor(contractor);
    setIsDetailsOpen(true);
  };

  const handleCompleteOnboarding = async () => {
    console.log('🚀 Submit button clicked!');
    
    if (isSubmitting) {
      console.log('Already submitting, ignoring click');
      return;
    }
    
    setIsSubmitting(true);
    console.log('🔄 Setting isSubmitting to true');
    
    try {
      // Validate required fields
      console.log('🔍 Validating fields...');
      if (!newContractor.firstName || !newContractor.lastName || !newContractor.email || !newContractor.homeBaseAddress.trim()) {
        console.error('❌ Missing required fields');
        toast({
          title: "Missing Required Fields",
          description: "Please fill in all required fields (First Name, Last Name, Email, and Home Address)",
          variant: "destructive"
        });
        setIsSubmitting(false);
        return;
      }
      console.log('✅ Validation passed');
      
      // Check authentication
      console.log('🔐 Checking authentication...');
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError) {
        console.error('❌ Session error:', sessionError);
        toast({
          title: "Authentication Error",
          description: "Please refresh and try again.",
          variant: "destructive"
        });
        setIsSubmitting(false);
        return;
      }
      
      if (!session?.user) {
        console.error('❌ No authenticated user');
        toast({
          title: "Authentication Required",
          description: "You must be logged in to add contractors.",
          variant: "destructive"
        });
        setIsSubmitting(false);
        return;
      }
      
      console.log('✅ User authenticated:', session.user.id);
      
      // Prepare contractor data
      const contractorData = {
        user_id: session.user.id,
        first_name: newContractor.firstName,
        last_name: newContractor.lastName,
        email: newContractor.email,
        phone: newContractor.phone || null,
        date_of_birth: newContractor.dateOfBirth || null,
        specializations: newContractor.specializations,
        skill_level: newContractor.skillLevel || null,
        years_experience: newContractor.yearsExperience || null,
        hourly_rate: newContractor.hourlyRate || null,
        home_base_address: newContractor.homeBaseAddress,
        service_radius: newContractor.serviceRadius || null,
        service_areas: newContractor.serviceAreas || [],
        has_vehicle: newContractor.hasVehicle || false,
        vehicle_type: newContractor.vehicleType || null,
        owns_tools: newContractor.ownsTools || false,
        license_number: newContractor.licenseNumber || null,
        license_state: newContractor.licenseState || null,
        insurance_provider: newContractor.insuranceProvider || null,
        emergency_contact_name: newContractor.emergencyContactName || null,
        emergency_contact_phone: newContractor.emergencyContactPhone || null,
        status: 'pending'
      };

      console.log('💾 Inserting contractor data:', contractorData);
      
      // Insert into database
      const { data, error } = await supabase
        .from('contractor_profiles')
        .insert([contractorData])
        .select()
        .single();

      console.log('📊 Database response:', { data, error });

      if (error) {
        console.error('❌ Database error:', error);
        toast({
          title: "Database Error",
          description: error.message,
          variant: "destructive"
        });
        setIsSubmitting(false);
        return;
      }

      if (!data) {
        console.error('❌ No data returned');
        toast({
          title: "Unexpected Error",
          description: "Insert succeeded but no data returned",
          variant: "destructive"
        });
        setIsSubmitting(false);
        return;
      }

      console.log('✅ Contractor inserted successfully:', data);
      
      // Send welcome email (await to ensure it sends)
      try {
        console.log('📧 Sending welcome email...');
        const { data: emailData, error: emailError } = await supabase.functions.invoke('send-contractor-welcome', {
          body: {
            contractorEmail: newContractor.email,
            contractorName: `${newContractor.firstName} ${newContractor.lastName}`,
            specializations: newContractor.specializations
          }
        });
        
        if (emailError) {
          console.error('❌ Email error:', emailError);
          toast({
            title: "Warning",
            description: "Contractor onboarded but email failed to send",
            variant: "destructive"
          });
        } else {
          console.log('✅ Welcome email sent successfully');
        }
      } catch (emailError) {
        console.error('❌ Email sending failed:', emailError);
        toast({
          title: "Warning", 
          description: "Contractor onboarded but email failed to send",
          variant: "destructive"
        });
      }
      
      // Success! Don't wait for email
      console.log('🎉 Onboarding completed successfully');
      toast({
        title: "Success!",
        description: "Contractor onboarded successfully!",
        variant: "default"
      });
      
      // Reset form and close modal
      setIsOnboardingOpen(false);
      setOnboardingStep(1);
      setNewContractor({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        dateOfBirth: "",
        specializations: ["cleaning"],
        skillLevel: "",
        yearsExperience: 0,
        hourlyRate: 0,
        homeBaseAddress: "",
        serviceRadius: 25,
        serviceAreas: [],
        hasVehicle: false,
        vehicleType: "",
        ownsTools: false,
        licenseNumber: "",
        licenseState: "",
        insuranceProvider: "",
        emergencyContactName: "",
        emergencyContactPhone: ""
      });
      
      // Reload contractors list
      await loadContractors();
      
    } catch (error: any) {
      console.error('💥 Unexpected error:', error);
      alert(`Unexpected error: ${error.message || 'Something went wrong'}`);
    } finally {
      console.log('🏁 Setting isSubmitting to false');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-secondary/20">
      <div className="bg-white border-b border-border/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="flex-1 min-w-0">
              <h1 className="text-3xl font-bold tracking-tight text-foreground">Contractor Management</h1>
              <p className="mt-2 text-lg text-muted-foreground">
                Manage your contractor network, review applications, and track performance
              </p>
            </div>
            
            <div className="mt-4 md:mt-0 flex space-x-3">
              <Dialog open={isOnboardingOpen} onOpenChange={setIsOnboardingOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary hover:bg-primary/90">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Contractor
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Contractor Onboarding - Step {onboardingStep} of 4</DialogTitle>
                  </DialogHeader>
                  
                  {onboardingStep === 1 && (
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold">Personal Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="firstName">First Name *</Label>
                          <Input
                            id="firstName"
                            value={newContractor.firstName}
                            onChange={(e) => setNewContractor({...newContractor, firstName: e.target.value})}
                            placeholder="Enter first name"
                          />
                        </div>
                        <div>
                          <Label htmlFor="lastName">Last Name *</Label>
                          <Input
                            id="lastName"
                            value={newContractor.lastName}
                            onChange={(e) => setNewContractor({...newContractor, lastName: e.target.value})}
                            placeholder="Enter last name"
                          />
                        </div>
                        <div>
                          <Label htmlFor="email">Email *</Label>
                          <Input
                            id="email"
                            type="email"
                            value={newContractor.email}
                            onChange={(e) => setNewContractor({...newContractor, email: e.target.value})}
                            placeholder="contractor@email.com"
                          />
                        </div>
                        <div>
                          <Label htmlFor="phone">Phone Number</Label>
                          <Input
                            id="phone"
                            value={newContractor.phone}
                            onChange={(e) => setNewContractor({...newContractor, phone: e.target.value})}
                            placeholder="(555) 123-4567"
                          />
                        </div>
                        <div>
                          <Label htmlFor="dateOfBirth">Date of Birth</Label>
                          <Input
                            id="dateOfBirth"
                            type="date"
                            value={newContractor.dateOfBirth}
                            onChange={(e) => setNewContractor({...newContractor, dateOfBirth: e.target.value})}
                          />
                        </div>
                        <div>
                          <Label htmlFor="homeBaseAddress">Home Base Address *</Label>
                          <Input
                            id="homeBaseAddress"
                            value={newContractor.homeBaseAddress}
                            onChange={(e) => setNewContractor({...newContractor, homeBaseAddress: e.target.value})}
                            placeholder="123 Main St, City, State, ZIP"
                          />
                        </div>
                      </div>
                      
                      <div className="flex justify-end">
                        <Button onClick={nextStep} className="bg-blue-600 hover:bg-blue-700">
                          Next: Skills & Experience
                        </Button>
                      </div>
                    </div>
                  )}

                  {onboardingStep === 2 && (
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold">Skills & Experience</h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="specializations">Specializations</Label>
                          <Select 
                            value={newContractor.specializations[0]} 
                            onValueChange={(value) => setNewContractor({...newContractor, specializations: [value]})}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select specialization" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="cleaning">Cleaning</SelectItem>
                              <SelectItem value="plumbing">Plumbing</SelectItem>
                              <SelectItem value="electrical">Electrical</SelectItem>
                              <SelectItem value="hvac">HVAC</SelectItem>
                              <SelectItem value="landscaping">Landscaping</SelectItem>
                              <SelectItem value="painting">Painting</SelectItem>
                              <SelectItem value="carpentry">Carpentry</SelectItem>
                              <SelectItem value="roofing">Roofing</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <Label htmlFor="skillLevel">Skill Level</Label>
                          <Select 
                            value={newContractor.skillLevel} 
                            onValueChange={(value) => setNewContractor({...newContractor, skillLevel: value})}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select skill level" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="beginner">Beginner</SelectItem>
                              <SelectItem value="intermediate">Intermediate</SelectItem>
                              <SelectItem value="advanced">Advanced</SelectItem>
                              <SelectItem value="expert">Expert</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <Label htmlFor="yearsExperience">Years of Experience</Label>
                          <Input
                            id="yearsExperience"
                            type="number"
                            value={newContractor.yearsExperience}
                            onChange={(e) => setNewContractor({...newContractor, yearsExperience: parseInt(e.target.value) || 0})}
                            placeholder="0"
                            min="0"
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor="hourlyRate">Hourly Rate ($)</Label>
                          <Input
                            id="hourlyRate"
                            type="number"
                            value={newContractor.hourlyRate}
                            onChange={(e) => setNewContractor({...newContractor, hourlyRate: parseInt(e.target.value) || 0})}
                            placeholder="0"
                            min="0"
                          />
                        </div>
                      </div>

                      <div className="flex justify-between">
                        <Button onClick={prevStep} variant="outline">
                          Previous
                        </Button>
                        <Button onClick={nextStep} className="bg-blue-600 hover:bg-blue-700">
                          Next: Location & Equipment
                        </Button>
                      </div>
                    </div>
                  )}

                  {onboardingStep === 3 && (
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold">Location & Equipment</h3>
                      
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="serviceRadius">Service Radius (miles)</Label>
                          <div className="space-y-2">
                            <Input
                              type="range"
                              min="5"
                              max="100"
                              value={newContractor.serviceRadius}
                              onChange={(e) => setNewContractor({...newContractor, serviceRadius: parseInt(e.target.value)})}
                              className="w-full"
                            />
                            <div className="text-center text-sm text-muted-foreground">
                              {newContractor.serviceRadius} miles
                            </div>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="hasVehicle"
                              checked={newContractor.hasVehicle}
                              onCheckedChange={(checked) => setNewContractor({...newContractor, hasVehicle: checked === true})}
                            />
                            <Label htmlFor="hasVehicle">I have a reliable vehicle</Label>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="ownsTools"
                              checked={newContractor.ownsTools}
                              onCheckedChange={(checked) => setNewContractor({...newContractor, ownsTools: checked === true})}
                            />
                            <Label htmlFor="ownsTools">I own my tools/equipment</Label>
                          </div>
                        </div>
                        
                        {newContractor.hasVehicle && (
                          <div>
                            <Label htmlFor="vehicleType">Vehicle Type</Label>
                            <Select 
                              value={newContractor.vehicleType} 
                              onValueChange={(value) => setNewContractor({...newContractor, vehicleType: value})}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select vehicle type" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="car">Car</SelectItem>
                                <SelectItem value="truck">Truck</SelectItem>
                                <SelectItem value="van">Van</SelectItem>
                                <SelectItem value="suv">SUV</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        )}
                      </div>

                      <div className="flex justify-between">
                        <Button onClick={prevStep} variant="outline">
                          Previous
                        </Button>
                        <Button onClick={nextStep} className="bg-blue-600 hover:bg-blue-700">
                          Next: Legal Information
                        </Button>
                      </div>
                    </div>
                  )}

                  {onboardingStep === 4 && (
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold">Legal & Emergency Information</h3>
                      <p className="text-sm text-muted-foreground">All fields in this section are optional</p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="licenseNumber">License Number (Optional)</Label>
                          <Input
                            id="licenseNumber"
                            value={newContractor.licenseNumber}
                            onChange={(e) => setNewContractor({...newContractor, licenseNumber: e.target.value})}
                            placeholder="Enter license number (if applicable)"
                          />
                        </div>
                        <div>
                          <Label htmlFor="licenseState">License State (Optional)</Label>
                          <Input
                            id="licenseState"
                            value={newContractor.licenseState}
                            onChange={(e) => setNewContractor({...newContractor, licenseState: e.target.value})}
                            placeholder="State (if applicable)"
                          />
                        </div>
                        <div>
                          <Label htmlFor="insuranceProvider">Insurance Provider (Optional)</Label>
                          <Input
                            id="insuranceProvider"
                            value={newContractor.insuranceProvider}
                            onChange={(e) => setNewContractor({...newContractor, insuranceProvider: e.target.value})}
                            placeholder="Enter insurance provider (if applicable)"
                          />
                        </div>
                        <div>
                          <Label htmlFor="emergencyContactName">Emergency Contact Name (Optional)</Label>
                          <Input
                            id="emergencyContactName"
                            value={newContractor.emergencyContactName}
                            onChange={(e) => setNewContractor({...newContractor, emergencyContactName: e.target.value})}
                            placeholder="Enter contact name (if available)"
                          />
                        </div>
                        <div>
                          <Label htmlFor="emergencyContactPhone">Emergency Contact Phone (Optional)</Label>
                          <Input
                            id="emergencyContactPhone"
                            value={newContractor.emergencyContactPhone}
                            onChange={(e) => setNewContractor({...newContractor, emergencyContactPhone: e.target.value})}
                            placeholder="(555) 123-4567 (if available)"
                          />
                        </div>
                      </div>

                      <div className="flex justify-between">
                        <Button 
                          onClick={prevStep}
                          variant="outline"
                        >
                          Previous
                        </Button>
                        <div className="space-y-2">
                          <Button 
                            onClick={handleCompleteOnboarding}
                            disabled={isSubmitting}
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                            type="button"
                          >
                            {isSubmitting ? 'Submitting...' : 'Complete Onboarding'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Contractors</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{contractors.length}</div>
              <p className="text-xs text-muted-foreground">Active network</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {contractors.filter(c => c.status === 'pending').length}
              </div>
              <p className="text-xs text-muted-foreground">Needs review</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">4.8</div>
              <p className="text-xs text-muted-foreground">Across all contractors</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monthly Growth</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+12%</div>
              <p className="text-xs text-muted-foreground">New contractors</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Contractor Directory</CardTitle>
            <CardDescription>
              View and manage all contractors in your network
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">Loading contractors...</div>
            ) : contractors.length === 0 ? (
              <div className="text-center py-8">
                <Users className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-2 text-sm font-semibold text-foreground">No contractors</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Get started by adding your first contractor.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {contractors.map((contractor) => (
                  <div key={contractor.id} className="border border-border rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0">
                          <div className="h-10 w-10 rounded-full bg-gradient-primary flex items-center justify-center text-white font-semibold">
                            {contractor.firstName.charAt(0)}{contractor.lastName.charAt(0)}
                          </div>
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold">
                            {contractor.firstName} {contractor.lastName}
                          </h3>
                          <p className="text-sm text-muted-foreground">{contractor.email}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge variant={
                              contractor.status === 'approved' ? 'default' :
                              contractor.status === 'pending' ? 'secondary' :
                              'destructive'
                            }>
                              {contractor.status}
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                              {contractor.specializations.join(', ')}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline">
                          ${contractor.hourlyRate}/hr
                        </Badge>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => openContractorDetails(contractor)}
                        >
                          View Details
                        </Button>
                        {contractor.status === 'pending' && (
                          <>
                            <Button 
                              size="sm"
                              onClick={() => handleApproveContractor(contractor.id)}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              Approve
                            </Button>
                            <Button 
                              variant="destructive"
                              size="sm"
                              onClick={() => handleRejectContractor(contractor.id)}
                            >
                              Reject
                            </Button>
                          </>
                        )}
                        <Button 
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteContractor(contractor.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Contractor Details Modal */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Contractor Details</DialogTitle>
            <DialogDescription>
              View and manage contractor information
            </DialogDescription>
          </DialogHeader>
          {selectedContractor && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold">Personal Information</h4>
                  <div className="space-y-2 mt-2">
                    <p><strong>Name:</strong> {selectedContractor.firstName} {selectedContractor.lastName}</p>
                    <p><strong>Email:</strong> {selectedContractor.email}</p>
                    <p><strong>Phone:</strong> {selectedContractor.phone || 'Not provided'}</p>
                    <p><strong>Date of Birth:</strong> {selectedContractor.dateOfBirth || 'Not provided'}</p>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-semibold">Professional Details</h4>
                  <div className="space-y-2 mt-2">
                    <p><strong>Specializations:</strong> {selectedContractor.specializations.join(', ')}</p>
                    <p><strong>Skill Level:</strong> {selectedContractor.skillLevel || 'Not specified'}</p>
                    <p><strong>Experience:</strong> {selectedContractor.yearsExperience || 0} years</p>
                    <p><strong>Hourly Rate:</strong> ${selectedContractor.hourlyRate}/hr</p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold">Location & Equipment</h4>
                <div className="space-y-2 mt-2">
                  <p><strong>Home Base:</strong> {selectedContractor.homeBaseAddress}</p>
                  <p><strong>Service Radius:</strong> {selectedContractor.serviceRadius} miles</p>
                  <p><strong>Has Vehicle:</strong> {selectedContractor.hasVehicle ? 'Yes' : 'No'}</p>
                  {selectedContractor.hasVehicle && (
                    <p><strong>Vehicle Type:</strong> {selectedContractor.vehicleType}</p>
                  )}
                  <p><strong>Owns Tools:</strong> {selectedContractor.ownsTools ? 'Yes' : 'No'}</p>
                </div>
              </div>

              {(selectedContractor.licenseNumber || selectedContractor.insuranceProvider) && (
                <div>
                  <h4 className="font-semibold">Credentials</h4>
                  <div className="space-y-2 mt-2">
                    {selectedContractor.licenseNumber && (
                      <p><strong>License:</strong> {selectedContractor.licenseNumber} ({selectedContractor.licenseState})</p>
                    )}
                    {selectedContractor.insuranceProvider && (
                      <p><strong>Insurance:</strong> {selectedContractor.insuranceProvider}</p>
                    )}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t">
                <Badge variant={
                  selectedContractor.status === 'approved' ? 'default' :
                  selectedContractor.status === 'pending' ? 'secondary' :
                  'destructive'
                }>
                  {selectedContractor.status}
                </Badge>
                
                <div className="space-x-2">
                  {selectedContractor.status === 'pending' && (
                    <>
                      <Button 
                        onClick={() => {
                          handleApproveContractor(selectedContractor.id);
                          setIsDetailsOpen(false);
                        }}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        Approve
                      </Button>
                      <Button 
                        variant="destructive"
                        onClick={() => {
                          handleRejectContractor(selectedContractor.id);
                          setIsDetailsOpen(false);
                        }}
                      >
                        Reject
                      </Button>
                    </>
                  )}
                  <Button 
                    variant="destructive"
                    onClick={() => handleDeleteContractor(selectedContractor.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Contractors;
