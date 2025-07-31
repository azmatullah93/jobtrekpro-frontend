import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { RouteOptimizationEngine } from './RouteOptimizationEngine';
import { RouteMapView } from './RouteMapView';
import { DailyRouteSummary } from './DailyRouteSummary';
import { 
  Route, 
  Calendar, 
  RefreshCw, 
  Settings, 
  Users, 
  MapPin,
  Clock,
  TrendingUp,
  AlertCircle
} from 'lucide-react';

interface Job {
  id: string;
  title: string;
  location: string;
  latitude?: number;
  longitude?: number;
  scheduled_date: string;
  estimated_duration: number;
  status: string;
  priority: string;
  client_name?: string;
  technician_id?: string;
}

interface Technician {
  id: string;
  name: string;
  availability_start: string;
  availability_end: string;
  home_base_lat: number;
  home_base_lng: number;
  current_lat?: number;
  current_lng?: number;
}

interface RouteData {
  technicianId: string;
  technicianName: string;
  jobs: Job[];
  totalDistance: number;
  totalDuration: number;
  startTime: string;
  endTime: string;
  estimatedTravelTime: number;
  homeBase: string;
}

export const SmartRoutingDashboard = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [routes, setRoutes] = useState<RouteData[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedTechnician, setSelectedTechnician] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [activeTab, setActiveTab] = useState('summary');
  const { toast } = useToast();

  // Fetch jobs and technicians
  useEffect(() => {
    fetchData();
  }, [selectedDate]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // Fetch jobs for selected date
      const { data: jobsData, error: jobsError } = await supabase
        .from('jobs')
        .select('*')
        .gte('scheduled_date', selectedDate)
        .lt('scheduled_date', new Date(new Date(selectedDate).getTime() + 24 * 60 * 60 * 1000).toISOString());

      if (jobsError) throw jobsError;

      // Transform jobs data to match interface
      const transformedJobs: Job[] = (jobsData || []).map(job => ({
        id: job.id,
        title: job.title,
        location: job.description || 'Location not specified',
        latitude: undefined,
        longitude: undefined,
        scheduled_date: job.scheduled_date,
        estimated_duration: job.estimated_duration || 60,
        status: job.status,
        priority: job.priority,
        technician_id: undefined
      }));

      // Fetch technicians (mock data for now)
      const mockTechnicians = [
        {
          id: 'tech-1',
          name: 'Mike Johnson',
          availability_start: '08:00',
          availability_end: '17:00',
          home_base_lat: 40.7128,
          home_base_lng: -74.0060,
          current_lat: 40.7128,
          current_lng: -74.0060
        },
        {
          id: 'tech-2',
          name: 'Sarah Davis',
          availability_start: '07:00',
          availability_end: '16:00',
          home_base_lat: 40.7589,
          home_base_lng: -73.9851,
          current_lat: 40.7589,
          current_lng: -73.9851
        },
        {
          id: 'tech-3',
          name: 'Carlos Martinez',
          availability_start: '09:00',
          availability_end: '18:00',
          home_base_lat: 40.6782,
          home_base_lng: -73.9442,
          current_lat: 40.6782,
          current_lng: -73.9442
        }
      ];

      setJobs(transformedJobs);
      setTechnicians(mockTechnicians);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to fetch routing data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Handle route optimization
  const handleRoutesOptimized = (optimizedRoutes: any[]) => {
    const routeData: RouteData[] = optimizedRoutes.map(route => {
      const technician = technicians.find(t => t.id === route.technicianId);
      return {
        ...route,
        technicianName: technician?.name || 'Unknown',
        homeBase: 'Home Base', // This would come from technician data
      };
    });
    setRoutes(routeData);
    setIsOptimizing(false);
  };

  // Manual route optimization
  const handleOptimizeRoutes = () => {
    setIsOptimizing(true);
    toast({
      title: "Optimizing Routes",
      description: "Calculating optimal routes for all technicians...",
    });
  };

  // Handle job click
  const handleJobClick = (job: Job) => {
    toast({
      title: "Job Details",
      description: `${job.title} - ${job.location}`,
    });
  };

  // Handle directions click
  const handleDirectionsClick = (route: RouteData) => {
    toast({
      title: "Directions",
      description: `Opening directions for ${route.technicianName}`,
    });
  };

  // Handle print route
  const handlePrintRoute = (route: RouteData) => {
    window.print();
  };

  // Handle export route
  const handleExportRoute = (route: RouteData) => {
    const exportData = {
      technician: route.technicianName,
      date: selectedDate,
      jobs: route.jobs,
      summary: {
        totalJobs: route.jobs.length,
        totalDistance: route.totalDistance,
        totalDuration: route.totalDuration,
        travelTime: route.estimatedTravelTime
      }
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `route_${route.technicianName}_${selectedDate}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  // Calculate dashboard statistics
  const totalJobs = jobs.length;
  const assignedJobs = jobs.filter(job => job.technician_id).length;
  const completedJobs = jobs.filter(job => job.status === 'completed').length;
  const totalTechnicians = technicians.length;
  const activeTechnicians = routes.filter(route => route.jobs.length > 0).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Smart Routing System</h1>
          <p className="text-muted-foreground">
            Optimize routes and manage technician schedules
          </p>
        </div>
        <div className="flex items-center gap-4">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 border rounded-md"
          />
          <Button
            onClick={handleOptimizeRoutes}
            disabled={isOptimizing}
            className="flex items-center gap-2"
          >
            {isOptimizing ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Route className="h-4 w-4" />
            )}
            Optimize Routes
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-500" />
              <div>
                <div className="text-2xl font-bold">{totalJobs}</div>
                <div className="text-sm text-muted-foreground">Total Jobs</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-green-500" />
              <div>
                <div className="text-2xl font-bold">{activeTechnicians}/{totalTechnicians}</div>
                <div className="text-sm text-muted-foreground">Active Technicians</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-purple-500" />
              <div>
                <div className="text-2xl font-bold">{assignedJobs}</div>
                <div className="text-sm text-muted-foreground">Assigned Jobs</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-orange-500" />
              <div>
                <div className="text-2xl font-bold">{completedJobs}</div>
                <div className="text-sm text-muted-foreground">Completed Jobs</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Route Optimization Engine - Hidden component */}
      <div style={{ display: 'none' }}>
        {React.createElement(() => {
          const engine = RouteOptimizationEngine({ jobs, technicians, onRoutesOptimized: handleRoutesOptimized });
          return null;
        })}
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="summary">Route Summary</TabsTrigger>
          <TabsTrigger value="map">Map View</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>
        
        <TabsContent value="summary" className="space-y-4">
          <DailyRouteSummary
            routes={routes}
            selectedDate={selectedDate}
            onJobClick={handleJobClick}
            onDirectionsClick={handleDirectionsClick}
            onPrintRoute={handlePrintRoute}
            onExportRoute={handleExportRoute}
          />
        </TabsContent>
        
        <TabsContent value="map" className="space-y-4">
          <RouteMapView
            jobs={jobs}
            technicians={technicians}
            selectedTechnician={selectedTechnician}
            onTechnicianSelect={setSelectedTechnician}
            onJobClick={handleJobClick}
          />
        </TabsContent>
        
        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Routing Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Default Travel Speed (mph)
                </label>
                <input
                  type="number"
                  defaultValue={25}
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">
                  Route Optimization Method
                </label>
                <Select defaultValue="nearest-neighbor">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="nearest-neighbor">Nearest Neighbor</SelectItem>
                    <SelectItem value="time-windows">Time Windows</SelectItem>
                    <SelectItem value="priority-based">Priority Based</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">
                  Auto-Reoptimize
                </label>
                <Select defaultValue="on-changes">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="disabled">Disabled</SelectItem>
                    <SelectItem value="on-changes">On Job Changes</SelectItem>
                    <SelectItem value="hourly">Hourly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <Button className="w-full">Save Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};