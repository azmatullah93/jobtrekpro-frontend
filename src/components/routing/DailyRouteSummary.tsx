import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Clock, 
  MapPin, 
  Route, 
  Navigation, 
  CheckCircle, 
  AlertCircle,
  Printer,
  Download,
  Eye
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

interface DailyRouteSummaryProps {
  routes: RouteData[];
  selectedDate: string;
  onJobClick: (job: Job) => void;
  onDirectionsClick: (route: RouteData) => void;
  onPrintRoute: (route: RouteData) => void;
  onExportRoute: (route: RouteData) => void;
}

export const DailyRouteSummary = ({ 
  routes, 
  selectedDate, 
  onJobClick,
  onDirectionsClick,
  onPrintRoute,
  onExportRoute
}: DailyRouteSummaryProps) => {
  const formatTime = (timeString: string) => {
    try {
      const date = new Date(timeString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return timeString;
    }
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800';
      case 'scheduled':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const calculateETA = (startTime: string, jobIndex: number, jobs: Job[], estimatedTravelTime: number) => {
    const start = new Date(`${selectedDate} ${startTime}`);
    let currentTime = start.getTime();
    
    // Add travel time for jobs before this one
    for (let i = 0; i < jobIndex; i++) {
      currentTime += jobs[i].estimated_duration * 60000; // Convert to milliseconds
      currentTime += (estimatedTravelTime / jobs.length) * 60000; // Distribute travel time
    }
    
    return new Date(currentTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (routes.length === 0) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            <Route className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No routes scheduled for {selectedDate}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Daily Route Summary</h2>
        <div className="text-sm text-muted-foreground">
          {selectedDate}
        </div>
      </div>

      {routes.map((route) => (
        <Card key={route.technicianId} className="w-full">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">{route.technicianName}</CardTitle>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onDirectionsClick(route)}
                  className="flex items-center gap-1"
                >
                  <Navigation className="h-4 w-4" />
                  Directions
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onPrintRoute(route)}
                  className="flex items-center gap-1"
                >
                  <Printer className="h-4 w-4" />
                  Print
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onExportRoute(route)}
                  className="flex items-center gap-1"
                >
                  <Download className="h-4 w-4" />
                  Export
                </Button>
              </div>
            </div>
            
            {/* Route Statistics */}
            <div className="grid grid-cols-4 gap-4 mt-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{route.jobs.length}</div>
                <div className="text-sm text-muted-foreground">Jobs</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {route.totalDistance.toFixed(1)} mi
                </div>
                <div className="text-sm text-muted-foreground">Total Distance</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {formatDuration(route.totalDuration)}
                </div>
                <div className="text-sm text-muted-foreground">Work Time</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {formatDuration(route.estimatedTravelTime)}
                </div>
                <div className="text-sm text-muted-foreground">Travel Time</div>
              </div>
            </div>
          </CardHeader>
          
          <CardContent>
            {/* Route Timeline */}
            <div className="space-y-4">
              {/* Starting Point */}
              <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <MapPin className="h-4 w-4 text-white" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Start: {route.homeBase}</div>
                  <div className="text-sm text-muted-foreground">
                    {formatTime(route.startTime)}
                  </div>
                </div>
              </div>

              {/* Jobs */}
              {route.jobs.map((job, index) => (
                <div key={job.id} className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium">
                    {index + 1}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{job.title}</h4>
                      <Badge className={`text-xs ${getStatusColor(job.status)}`}>
                        {job.status === 'in-progress' ? 'In Progress' : job.status}
                      </Badge>
                      <Badge className={`text-xs ${getPriorityColor(job.priority)}`}>
                        {job.priority}
                      </Badge>
                    </div>
                    
                    <div className="text-sm text-muted-foreground mt-1">
                      <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {job.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          ETA: {calculateETA(route.startTime, index, route.jobs, route.estimatedTravelTime)}
                        </span>
                        <span className="flex items-center gap-1">
                          Duration: {formatDuration(job.estimated_duration)}
                        </span>
                      </div>
                      {job.client_name && (
                        <div className="mt-1">Client: {job.client_name}</div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {job.status === 'completed' && (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    )}
                    {job.status === 'in-progress' && (
                      <AlertCircle className="h-5 w-5 text-blue-500" />
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onJobClick(job)}
                      className="flex items-center gap-1"
                    >
                      <Eye className="h-4 w-4" />
                      View
                    </Button>
                  </div>
                </div>
              ))}

              {/* End Point */}
              <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-4 w-4 text-white" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">End: {route.homeBase}</div>
                  <div className="text-sm text-muted-foreground">
                    Expected: {formatTime(route.endTime)}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};