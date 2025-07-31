import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Calendar, momentLocalizer, Views, View } from 'react-big-calendar';
import moment from 'moment';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { 
  Calendar as CalendarIcon, 
  List, 
  Filter, 
  Plus, 
  MapPin, 
  Clock, 
  User, 
  Phone,
  Mail,
  Navigation,
  AlertCircle,
  Zap,
  Eye,
  Edit
} from 'lucide-react';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { supabase } from '@/integrations/supabase/client';
import SmartDispatchPanel from './SmartDispatchPanel';
import JobDetailPanel from './JobDetailPanel';
import JobBookingModal from './JobBookingModal';
import EnhancedBookingModal from './EnhancedBookingModal';

const localizer = momentLocalizer(moment);

// Sample job data - will be replaced with Supabase data
const sampleJobs = [
  {
    id: 1,
    title: 'Plumbing Repair - Kitchen Sink',
    start: new Date(2024, 11, 15, 9, 0),
    end: new Date(2024, 11, 15, 11, 0),
    resource: {
      clientName: 'Sarah Johnson',
      clientPhone: '(555) 123-4567',
      clientEmail: 'sarah.johnson@email.com',
      address: '123 Main St, San Diego, CA 92101',
      technicianId: 'tech-1',
      technicianName: 'Mike Rodriguez',
      jobType: 'Plumbing',
      status: 'scheduled',
      priority: 'high',
      description: 'Kitchen sink is leaking from the faucet. Customer reported water pooling under the sink.',
      estimatedCost: 150,
      propertyImage: '/api/placeholder/300/200'
    }
  },
  {
    id: 2,
    title: 'HVAC Maintenance - Annual Service',
    start: new Date(2024, 11, 15, 14, 0),
    end: new Date(2024, 11, 15, 16, 0),
    resource: {
      clientName: 'Robert Chen',
      clientPhone: '(555) 987-6543',
      clientEmail: 'robert.chen@email.com',
      address: '456 Oak Ave, San Diego, CA 92102',
      technicianId: 'tech-2',
      technicianName: 'Anna Lopez',
      jobType: 'HVAC',
      status: 'in_progress',
      priority: 'medium',
      description: 'Annual HVAC system maintenance and filter replacement.',
      estimatedCost: 200,
      propertyImage: '/api/placeholder/300/200'
    }
  },
  {
    id: 3,
    title: 'Electrical - Light Fixture Installation',
    start: new Date(2024, 11, 16, 10, 0),
    end: new Date(2024, 11, 16, 12, 0),
    resource: {
      clientName: 'Emily Davis',
      clientPhone: '(555) 456-7890',
      clientEmail: 'emily.davis@email.com',
      address: '789 Pine St, San Diego, CA 92103',
      technicianId: 'tech-3',
      technicianName: 'David Wilson',
      jobType: 'Electrical',
      status: 'scheduled',
      priority: 'low',
      description: 'Install new chandelier in dining room.',
      estimatedCost: 300,
      propertyImage: '/api/placeholder/300/200'
    }
  }
];

const technicians = [
  { id: 'tech-1', name: 'Mike Rodriguez', specialty: 'Plumbing' },
  { id: 'tech-2', name: 'Anna Lopez', specialty: 'HVAC' },
  { id: 'tech-3', name: 'David Wilson', specialty: 'Electrical' }
];

const jobTypes = ['All', 'Plumbing', 'HVAC', 'Electrical', 'Cleaning'];
const jobStatuses = ['All', 'scheduled', 'in_progress', 'completed', 'cancelled'];

const SmartCalendar = () => {
  const [currentView, setCurrentView] = useState<View>(Views.WEEK);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [showDispatchPanel, setShowDispatchPanel] = useState(false);
  const [showEnhancedBookingModal, setShowEnhancedBookingModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<any>(null);
  const [dispatchJob, setDispatchJob] = useState<any>(null);
  const [jobs, setJobs] = useState<any[]>([]);
  const [technicians, setTechnicians] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    technician: 'All',
    jobType: 'All',
    status: 'All',
    searchTerm: ''
  });
  const { toast } = useToast();

  // Load data on component mount
  useEffect(() => {
    fetchJobs();
    fetchTechnicians();
  }, []);

  const fetchJobs = async () => {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        console.error('Authentication error:', authError);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('jobs')
        .select(`
          *,
          clients (
            name,
            phone,
            email
          )
        `)
        .eq('user_id', user.id)
        .order('scheduled_date', { ascending: true });

      if (error) throw error;

      const formattedJobs = (data || []).map(job => ({
        id: job.id,
        title: job.title,
        start: new Date(job.scheduled_date),
        end: new Date(new Date(job.scheduled_date).getTime() + (job.duration_minutes || 60) * 60000),
        resource: {
          ...job,
          client: job.clients,
          clientName: job.clients?.name || 'Unknown Client',
          clientPhone: job.clients?.phone || 'No phone',
          clientEmail: job.clients?.email || 'No email'
        }
      }));

      setJobs(formattedJobs);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      toast({
        title: "Error",
        description: "Failed to load jobs. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchTechnicians = async () => {
    try {
      const { data, error } = await supabase
        .from('contractor_profiles')
        .select('id, first_name, last_name, specializations')
        .eq('status', 'approved');

      if (error) throw error;

      const formattedTechnicians = data.map(tech => ({
        id: tech.id,
        name: `${tech.first_name} ${tech.last_name}`,
        specialty: tech.specializations?.[0] || 'General'
      }));

      setTechnicians(formattedTechnicians);
    } catch (error) {
      console.error('Error fetching technicians:', error);
    }
  };

  // Filter jobs based on current filters
  const filteredJobs = useMemo(() => {
    return jobs.filter(job => {
      const matchesTechnician = filters.technician === 'All' || job.resource.assigned_technician_id === filters.technician;
      const matchesJobType = filters.jobType === 'All' || job.resource.job_type === filters.jobType;
      const matchesStatus = filters.status === 'All' || job.resource.status === filters.status;
      const matchesSearch = !filters.searchTerm || 
        job.title.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        job.resource.clientName.toLowerCase().includes(filters.searchTerm.toLowerCase());
      
      return matchesTechnician && matchesJobType && matchesStatus && matchesSearch;
    });
  }, [jobs, filters]);

  const handleSelectEvent = useCallback((event: any) => {
    setSelectedJob(event);
  }, []);

  const handleSelectSlot = useCallback((slotInfo: any) => {
    setSelectedSlot(slotInfo);
    setShowEnhancedBookingModal(true);
  }, []);

  const handleSmartDispatch = (job: any) => {
    setDispatchJob(job);
    setShowDispatchPanel(true);
  };

  const handleAssignTechnician = async (technicianId: string) => {
    try {
      const { error } = await supabase
        .from('jobs')
        .update({ assigned_technician_id: technicianId })
        .eq('id', dispatchJob.id);

      if (error) throw error;

      toast({
        title: "Technician Assigned",
        description: "Job has been successfully assigned to the technician.",
      });

      // Refresh jobs
      fetchJobs();
      setShowDispatchPanel(false);
      setDispatchJob(null);
    } catch (error) {
      console.error('Error assigning technician:', error);
      toast({
        title: "Error",
        description: "Failed to assign technician. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleJobUpdate = (jobId: string, updates: any) => {
    setJobs(prevJobs => 
      prevJobs.map(job => 
        job.id === jobId 
          ? { ...job, resource: { ...job.resource, ...updates } }
          : job
      )
    );
  };

  const handleNavigate = useCallback((newDate: Date) => {
    setCurrentDate(newDate);
  }, []);

  const handleViewChange = useCallback((newView: View) => {
    setCurrentView(newView);
  }, []);

  const eventStyleGetter = (event: any) => {
    const job = event.resource;
    let backgroundColor = job.color_code || '#3174ad';
    
    switch (job.status) {
      case 'scheduled':
        backgroundColor = '#3b82f6';
        break;
      case 'in_progress':
        backgroundColor = '#f59e0b';
        break;
      case 'completed':
        backgroundColor = '#10b981';
        break;
      case 'cancelled':
        backgroundColor = '#ef4444';
        break;
    }

    return {
      style: {
        backgroundColor,
        borderRadius: '6px',
        opacity: 0.9,
        color: 'white',
        border: '0px',
        display: 'block',
        fontSize: '13px',
        fontWeight: 'bold'
      }
    };
  };

  const CustomToolbar = () => (
    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6 p-4 bg-card border rounded-lg">
      <div className="flex items-center gap-2">
        <CalendarIcon className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-semibold">Smart Calendar & Dispatch</h2>
      </div>
      
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant={currentView === Views.DAY ? "default" : "outline"}
          size="sm"
          onClick={() => setCurrentView(Views.DAY)}
        >
          Day
        </Button>
        <Button
          variant={currentView === Views.WEEK ? "default" : "outline"}
          size="sm"
          onClick={() => setCurrentView(Views.WEEK)}
        >
          Week
        </Button>
        <Button
          variant={currentView === Views.MONTH ? "default" : "outline"}
          size="sm"
          onClick={() => setCurrentView(Views.MONTH)}
        >
          Month
        </Button>
        <Button
          variant={currentView === Views.AGENDA ? "default" : "outline"}
          size="sm"
          onClick={() => setCurrentView(Views.AGENDA)}
        >
          <List className="h-4 w-4 mr-1" />
          List
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => fetchJobs()}
        >
          Refresh
        </Button>
        <Button
          variant="default"
          size="sm"
          onClick={() => setShowEnhancedBookingModal(true)}
          className="flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          New Booking
        </Button>
      </div>
    </div>
  );

  const FilterPanel = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6 p-4 bg-card border rounded-lg">
      <div className="flex items-center gap-2">
        <Filter className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium">Filters:</span>
      </div>
      
      <Select value={filters.technician} onValueChange={(value) => setFilters({...filters, technician: value})}>
        <SelectTrigger>
          <SelectValue placeholder="All Technicians" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="All">All Technicians</SelectItem>
          {technicians.map(tech => (
            <SelectItem key={tech.id} value={tech.id}>{tech.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={filters.jobType} onValueChange={(value) => setFilters({...filters, jobType: value})}>
        <SelectTrigger>
          <SelectValue placeholder="All Job Types" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="All">All Job Types</SelectItem>
          <SelectItem value="hvac">HVAC</SelectItem>
          <SelectItem value="plumbing">Plumbing</SelectItem>
          <SelectItem value="electrical">Electrical</SelectItem>
          <SelectItem value="landscaping">Landscaping</SelectItem>
          <SelectItem value="cleaning">Cleaning</SelectItem>
          <SelectItem value="maintenance">Maintenance</SelectItem>
        </SelectContent>
      </Select>

      <Select value={filters.status} onValueChange={(value) => setFilters({...filters, status: value})}>
        <SelectTrigger>
          <SelectValue placeholder="All Statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="All">All Statuses</SelectItem>
          <SelectItem value="scheduled">Scheduled</SelectItem>
          <SelectItem value="in_progress">In Progress</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
          <SelectItem value="cancelled">Cancelled</SelectItem>
        </SelectContent>
      </Select>

      <Input
        placeholder="Search jobs or clients..."
        value={filters.searchTerm}
        onChange={(e) => setFilters({...filters, searchTerm: e.target.value})}
        className="w-full"
      />
    </div>
  );

  const JobContextMenu = () => (
    selectedJob && (
      <div className="fixed inset-y-0 right-0 w-80 bg-background border-l shadow-lg z-40 overflow-y-auto">
        <div className="p-4 border-b">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold">Quick Actions</h3>
            <Button variant="ghost" size="sm" onClick={() => setSelectedJob(null)}>
              ×
            </Button>
          </div>
          <p className="text-sm text-muted-foreground truncate">{selectedJob.title}</p>
        </div>
        
        <div className="p-4 space-y-2">
          <Button 
            className="w-full justify-start" 
            variant="outline"
            onClick={() => setSelectedJob(selectedJob)}
          >
            <Eye className="h-4 w-4 mr-2" />
            View Full Details
          </Button>
          
          <Button 
            className="w-full justify-start" 
            variant="outline"
            onClick={() => handleSmartDispatch(selectedJob)}
          >
            <Zap className="h-4 w-4 mr-2" />
            Smart Dispatch
          </Button>
          
          <Button 
            className="w-full justify-start" 
            variant="outline"
            disabled
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit Job
          </Button>
        </div>
      </div>
    )
  );

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading calendar...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background">
      <CustomToolbar />
      <FilterPanel />
      
      <div className="flex-1 relative">
        <div className={`transition-all duration-300 ${selectedJob ? 'mr-80' : 'mr-0'}`}>
          <div className="h-full p-4">
            <Calendar
              localizer={localizer}
              events={filteredJobs}
              startAccessor="start"
              endAccessor="end"
              style={{ height: '100%' }}
              onSelectEvent={handleSelectEvent}
              onSelectSlot={handleSelectSlot}
              onNavigate={handleNavigate}
              onView={handleViewChange}
              view={currentView}
              date={currentDate}
              eventPropGetter={eventStyleGetter}
              selectable
              popup
              className="bg-background border rounded-lg"
            />
          </div>
        </div>
        
        {selectedJob && (
          <JobDetailPanel 
            job={selectedJob.resource} 
            onClose={() => setSelectedJob(null)}
            onJobUpdate={handleJobUpdate}
          />
        )}
      </div>

      {showDispatchPanel && dispatchJob && (
        <SmartDispatchPanel
          jobId={dispatchJob.id}
          jobLocation={dispatchJob.resource.location_address || 'Location not specified'}
          jobType={dispatchJob.resource.job_type || 'General'}
          scheduledTime={dispatchJob.start}
          onAssignTechnician={handleAssignTechnician}
          onClose={() => setShowDispatchPanel(false)}
        />
      )}

      <EnhancedBookingModal
        isOpen={showEnhancedBookingModal}
        onClose={() => {
          setShowEnhancedBookingModal(false);
          setSelectedSlot(null);
        }}
        selectedDate={selectedSlot?.start}
        selectedSlot={selectedSlot}
        onBookingComplete={() => {
          fetchJobs();
          setShowEnhancedBookingModal(false);
          setSelectedSlot(null);
        }}
      />
    </div>
  );
};

export default SmartCalendar;