import React, { useState, useCallback, useMemo } from 'react';
import { Calendar, momentLocalizer, View, Views } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Calendar as CalendarIcon, Search, Filter, Plus } from 'lucide-react';
import { JobEditModal } from './JobEditModal';

const localizer = momentLocalizer(moment);

interface Job {
  id: string;
  title: string;
  start: Date;
  end: Date;
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  technician?: string;
  client: string;
  location?: string;
  description?: string;
  jobType: string;
  recurring?: {
    frequency: 'daily' | 'weekly' | 'monthly';
    interval: number;
    endDate?: Date;
  };
  priority: 'low' | 'medium' | 'high';
  estimatedDuration: number;
  totalAmount?: number;
}

interface JobCalendarProps {
  jobs: Job[];
  onJobUpdate: (job: Job) => void;
  onJobCreate: (job: Omit<Job, 'id'>) => void;
  onJobDelete: (jobId: string) => void;
}

const statusColors = {
  'scheduled': '#3b82f6', // blue
  'in-progress': '#f59e0b', // amber
  'completed': '#10b981', // emerald
  'cancelled': '#ef4444', // red
};

const technicians = [
  'John Smith',
  'Sarah Johnson', 
  'Mike Davis',
  'Lisa Wilson',
  'All Technicians'
];

const jobTypes = [
  'HVAC Repair',
  'Plumbing',
  'Electrical',
  'Carpentry',
  'Cleaning',
  'Maintenance',
  'Installation',
  'All Types'
];

export const JobCalendar: React.FC<JobCalendarProps> = ({
  jobs,
  onJobUpdate,
  onJobCreate,
  onJobDelete
}) => {
  const [view, setView] = useState<View>(Views.WEEK);
  const [date, setDate] = useState(new Date());
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [filterTechnician, setFilterTechnician] = useState('All Technicians');
  const [filterJobType, setFilterJobType] = useState('All Types');
  const [searchTerm, setSearchTerm] = useState('');

  // Filter jobs based on selected filters
  const filteredJobs = useMemo(() => {
    return jobs.filter(job => {
      const matchesTechnician = filterTechnician === 'All Technicians' || job.technician === filterTechnician;
      const matchesJobType = filterJobType === 'All Types' || job.jobType === filterJobType;
      const matchesSearch = searchTerm === '' || 
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.location?.toLowerCase().includes(searchTerm.toLowerCase());
      
      return matchesTechnician && matchesJobType && matchesSearch;
    });
  }, [jobs, filterTechnician, filterJobType, searchTerm]);

  // Transform jobs for calendar display
  const calendarEvents = useMemo(() => {
    return filteredJobs.map(job => ({
      ...job,
      resource: job,
    }));
  }, [filteredJobs]);

  const handleSelectEvent = useCallback((event: any) => {
    setSelectedJob(event.resource);
  }, []);

  const handleSelectSlot = useCallback(({ start, end }: { start: Date; end: Date }) => {
    setSelectedJob({
      id: '',
      title: '',
      start,
      end,
      status: 'scheduled',
      client: '',
      jobType: 'HVAC Repair',
      priority: 'medium',
      estimatedDuration: 60,
    } as Job);
    setIsCreateModalOpen(true);
  }, []);

  const handleEventDrop = useCallback(({ event, start, end }: any) => {
    const updatedJob = {
      ...event.resource,
      start,
      end,
    };
    onJobUpdate(updatedJob);
  }, [onJobUpdate]);

  const handleEventResize = useCallback(({ event, start, end }: any) => {
    const updatedJob = {
      ...event.resource,
      start,
      end,
    };
    onJobUpdate(updatedJob);
  }, [onJobUpdate]);

  const eventStyleGetter = useCallback((event: any) => {
    const backgroundColor = statusColors[event.resource.status];
    return {
      style: {
        backgroundColor,
        borderRadius: '4px',
        opacity: 0.8,
        color: 'white',
        border: '0px',
        display: 'block',
        fontSize: '12px',
      }
    };
  }, []);

  const handleJobSave = (job: Job) => {
    if (job.id) {
      onJobUpdate(job);
    } else {
      onJobCreate({ ...job, id: undefined } as Omit<Job, 'id'>);
    }
    setSelectedJob(null);
    setIsCreateModalOpen(false);
  };

  const handleJobDelete = (jobId: string) => {
    onJobDelete(jobId);
    setSelectedJob(null);
  };

  const CustomToolbar = () => (
    <div className="flex flex-col gap-4 mb-6">
      {/* View Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-2">
          <Button
            variant={view === Views.DAY ? 'default' : 'outline'}
            size="sm"
            onClick={() => setView(Views.DAY)}
          >
            Day
          </Button>
          <Button
            variant={view === Views.WEEK ? 'default' : 'outline'}
            size="sm"
            onClick={() => setView(Views.WEEK)}
          >
            Week
          </Button>
          <Button
            variant={view === Views.MONTH ? 'default' : 'outline'}
            size="sm"
            onClick={() => setView(Views.MONTH)}
          >
            Month
          </Button>
        </div>

        <Button onClick={() => setIsCreateModalOpen(true)} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          New Job
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex items-center gap-2 flex-1">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search jobs, clients, or locations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1"
          />
        </div>
        
        <Select value={filterTechnician} onValueChange={setFilterTechnician}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by technician" />
          </SelectTrigger>
          <SelectContent>
            {technicians.map(tech => (
              <SelectItem key={tech} value={tech}>{tech}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filterJobType} onValueChange={setFilterJobType}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by job type" />
          </SelectTrigger>
          <SelectContent>
            {jobTypes.map(type => (
              <SelectItem key={type} value={type}>{type}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Status Legend */}
      <div className="flex flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded" style={{ backgroundColor: statusColors.scheduled }}></div>
          <span className="text-sm">Scheduled</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded" style={{ backgroundColor: statusColors['in-progress'] }}></div>
          <span className="text-sm">In Progress</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded" style={{ backgroundColor: statusColors.completed }}></div>
          <span className="text-sm">Completed</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded" style={{ backgroundColor: statusColors.cancelled }}></div>
          <span className="text-sm">Cancelled</span>
        </div>
      </div>
    </div>
  );

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarIcon className="h-5 w-5" />
          Job Scheduling Calendar
        </CardTitle>
      </CardHeader>
      <CardContent>
        <CustomToolbar />
        
        <div style={{ height: '600px' }}>
          <Calendar
            localizer={localizer}
            events={calendarEvents}
            startAccessor="start"
            endAccessor="end"
            onSelectEvent={handleSelectEvent}
            onSelectSlot={handleSelectSlot}
            onEventDrop={handleEventDrop}
            onEventResize={handleEventResize}
            selectable
            resizable
            dragFromOutsideItem={() => ({})}
            eventPropGetter={eventStyleGetter}
            view={view}
            onView={setView}
            date={date}
            onNavigate={setDate}
            views={[Views.DAY, Views.WEEK, Views.MONTH]}
            step={30}
            timeslots={2}
            defaultView={Views.WEEK}
            toolbar={false}
          />
        </div>

        {selectedJob && !isCreateModalOpen && (
          <JobEditModal
            job={selectedJob}
            isOpen={true}
            onClose={() => setSelectedJob(null)}
            onSave={handleJobSave}
            onDelete={handleJobDelete}
            technicians={technicians.filter(t => t !== 'All Technicians')}
            jobTypes={jobTypes.filter(t => t !== 'All Types')}
          />
        )}

        {isCreateModalOpen && (
          <JobEditModal
            job={selectedJob}
            isOpen={isCreateModalOpen}
            onClose={() => {
              setIsCreateModalOpen(false);
              setSelectedJob(null);
            }}
            onSave={handleJobSave}
            onDelete={() => {}}
            technicians={technicians.filter(t => t !== 'All Technicians')}
            jobTypes={jobTypes.filter(t => t !== 'All Types')}
            isCreating={true}
          />
        )}
      </CardContent>
    </Card>
  );
};

export default JobCalendar;