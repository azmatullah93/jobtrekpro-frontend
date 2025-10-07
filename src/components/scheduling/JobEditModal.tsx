import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { CalendarIcon, Clock, MapPin, User, Repeat, DollarSign, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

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

interface JobEditModalProps {
  job: Job | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (job: Job) => void;
  onDelete: (jobId: string) => void;
  technicians: string[];
  jobTypes: string[];
  isCreating?: boolean;
  isJobAccepted?: boolean;
}

export const JobEditModal: React.FC<JobEditModalProps> = ({
  job,
  isOpen,
  onClose,
  onSave,
  onDelete,
  technicians,
  jobTypes,
  isCreating = false,
  isJobAccepted = false
}) => {
  const [formData, setFormData] = useState<Job>({
    id: '',
    title: '',
    start: new Date(),
    end: new Date(),
    status: 'scheduled',
    client: '',
    jobType: 'HVAC Repair',
    priority: 'medium',
    estimatedDuration: 60,
  });

  const [isRecurring, setIsRecurring] = useState(false);
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');

  useEffect(() => {
    if (job) {
      setFormData(job);
      setIsRecurring(!!job.recurring);
      setStartDate(job.start);
      setEndDate(job.end);
      setStartTime(format(job.start, 'HH:mm'));
      setEndTime(format(job.end, 'HH:mm'));
    }
  }, [job]);

  const handleSave = () => {
    if (!startDate || !endDate) return;

    const [startHour, startMinute] = startTime.split(':').map(Number);
    const [endHour, endMinute] = endTime.split(':').map(Number);

    const start = new Date(startDate);
    start.setHours(startHour, startMinute);

    const end = new Date(endDate);
    end.setHours(endHour, endMinute);

    const updatedJob: Job = {
      ...formData,
      start,
      end,
      recurring: isRecurring ? formData.recurring : undefined,
    };

    onSave(updatedJob);
  };

  const handleDelete = () => {
    if (formData.id && window.confirm('Are you sure you want to delete this job?')) {
      onDelete(formData.id);
    }
  };

  const priorityColors = {
    low: 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-red-100 text-red-800',
  };

  const statusOptions = [
    { value: 'scheduled', label: 'Scheduled' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isCreating ? 'Create New Job' : 'Edit Job'}
          </DialogTitle>
          {isJobAccepted && !isCreating && (
            <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                <span className="text-sm text-yellow-800 font-medium">
                  This job has been accepted by a contractor and cannot be edited or deleted.
                </span>
              </div>
            </div>
          )}
        </DialogHeader>

        <div className="grid gap-6 py-4">
          {/* Basic Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="title">Job Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter job title"
                disabled={isJobAccepted}
              />
            </div>
            <div>
              <Label htmlFor="client">Client *</Label>
              <Input
                id="client"
                value={formData.client}
                onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                placeholder="Enter client name"
                disabled={isJobAccepted}
              />
            </div>
          </div>

          {/* Job Type and Technician */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Job Type</Label>
              <Select
                value={formData.jobType}
                onValueChange={(value) => setFormData({ ...formData, jobType: value })}
                disabled={isJobAccepted}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {jobTypes.map(type => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Assigned Technician</Label>
              <Select
                value={formData.technician || ''}
                onValueChange={(value) => setFormData({ ...formData, technician: value })}
                disabled={isJobAccepted}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select technician" />
                </SelectTrigger>
                <SelectContent>
                  {technicians.map(tech => (
                    <SelectItem key={tech} value={tech}>{tech}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Start Date & Time</Label>
              <div className="flex gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "justify-start text-left font-normal flex-1",
                        !startDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {startDate ? format(startDate, "MMM dd") : "Pick date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={setStartDate}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
                <Input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-24"
                  disabled={isJobAccepted}
                />
              </div>
            </div>
            <div>
              <Label>End Date & Time</Label>
              <div className="flex gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "justify-start text-left font-normal flex-1",
                        !endDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {endDate ? format(endDate, "MMM dd") : "Pick date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={endDate}
                      onSelect={setEndDate}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
                <Input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-24"
                  disabled={isJobAccepted}
                />
              </div>
            </div>
          </div>

          {/* Status and Priority */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value: any) => setFormData({ ...formData, status: value })}
                disabled={isJobAccepted}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Priority</Label>
              <Select
                value={formData.priority}
                onValueChange={(value: any) => setFormData({ ...formData, priority: value })}
                disabled={isJobAccepted}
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
            <div>
              <Label>Duration (minutes)</Label>
              <Input
                type="number"
                value={formData.estimatedDuration}
                onChange={(e) => setFormData({ ...formData, estimatedDuration: parseInt(e.target.value) || 60 })}
                disabled={isJobAccepted}
              />
            </div>
          </div>

          {/* Location and Amount */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={formData.location || ''}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="Enter job location"
                disabled={isJobAccepted}
              />
            </div>
            <div>
              <Label htmlFor="amount">Total Amount ($)</Label>
              <Input
                id="amount"
                type="number"
                value={formData.totalAmount || ''}
                onChange={(e) => setFormData({ ...formData, totalAmount: parseFloat(e.target.value) || undefined })}
                placeholder="0.00"
                disabled={isJobAccepted}
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Enter job description"
              rows={3}
              disabled={isJobAccepted}
            />
          </div>

          {/* Recurring Jobs */}
          <div className="border rounded p-4">
            <div className="flex items-center space-x-2 mb-4">
              <Switch
                id="recurring"
                checked={isRecurring}
                onCheckedChange={setIsRecurring}
                disabled={isJobAccepted}
              />
              <Label htmlFor="recurring" className="flex items-center gap-2">
                <Repeat className="h-4 w-4" />
                Recurring Job
              </Label>
            </div>

            {isRecurring && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Frequency</Label>
                  <Select
                    value={formData.recurring?.frequency || 'weekly'}
                    onValueChange={(value: any) => 
                      setFormData({
                        ...formData,
                        recurring: {
                          ...formData.recurring,
                          frequency: value,
                          interval: formData.recurring?.interval || 1
                        }
                      })
                    }
                    disabled={isJobAccepted}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Repeat every</Label>
                  <Input
                    type="number"
                    min="1"
                    value={formData.recurring?.interval || 1}
                    onChange={(e) => 
                      setFormData({
                        ...formData,
                        recurring: {
                          ...formData.recurring,
                          frequency: formData.recurring?.frequency || 'weekly',
                          interval: parseInt(e.target.value) || 1
                        }
                      })
                    }
                    disabled={isJobAccepted}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="flex justify-between">
          <div>
            {!isCreating && formData.id && (
              <Button 
                variant="destructive" 
                onClick={handleDelete}
                disabled={isJobAccepted}
              >
                Delete Job
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleSave}
              disabled={isJobAccepted}
            >
              {isCreating ? 'Create Job' : 'Save Changes'}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};