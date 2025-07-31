import React, { useState, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { 
  MapPin, 
  Clock, 
  User, 
  Phone, 
  Mail, 
  Navigation,
  DollarSign,
  FileText,
  CreditCard,
  MessageCircle,
  CheckCircle,
  Play,
  Flag,
  AlertCircle,
  Receipt,
  Send
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface JobAction {
  id: string;
  action_type: string;
  timestamp: string;
  notes?: string;
  technician_id: string;
  job_id: string;
  created_at: string;
}

interface JobDetailPanelProps {
  job: any;
  onClose: () => void;
  onJobUpdate: (jobId: string, updates: any) => void;
}

const JobDetailPanel: React.FC<JobDetailPanelProps> = ({ job, onClose, onJobUpdate }) => {
  const [actions, setActions] = useState<JobAction[]>([]);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [isGeneratingInvoice, setIsGeneratingInvoice] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchJobActions();
  }, [job.id]);

  const fetchJobActions = async () => {
    try {
      const { data, error } = await supabase
        .from('job_actions')
        .select('*')
        .eq('job_id', job.id)
        .order('timestamp', { ascending: false });

      if (error) throw error;
      setActions(data || []);
    } catch (error) {
      console.error('Error fetching job actions:', error);
    }
  };

  const handleJobAction = async (actionType: 'on_my_way' | 'start_job' | 'finish_job') => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase
        .from('job_actions')
        .insert({
          job_id: job.id,
          technician_id: user.id,
          action_type: actionType,
          timestamp: new Date().toISOString(),
        });

      if (error) throw error;

      // Update job status based on action
      let newStatus = job.status;
      if (actionType === 'start_job') newStatus = 'in_progress';
      if (actionType === 'finish_job') newStatus = 'completed';

      await supabase
        .from('jobs')
        .update({ status: newStatus })
        .eq('id', job.id);

      // Refresh actions
      fetchJobActions();
      onJobUpdate(job.id, { status: newStatus });

      // Show success message
      const actionMessages = {
        on_my_way: 'Customer has been notified that you are on your way',
        start_job: 'Job has been started and logged',
        finish_job: 'Job has been completed successfully'
      };

      toast({
        title: "Action Completed",
        description: actionMessages[actionType],
      });

    } catch (error) {
      console.error('Error processing job action:', error);
      toast({
        title: "Error",
        description: "Failed to process action. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handlePayment = async () => {
    setIsProcessingPayment(true);
    try {
      // Mock payment processing - replace with actual Stripe integration
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      await supabase
        .from('jobs')
        .update({ 
          payment_status: 'paid',
          paid_amount: job.total_cost 
        })
        .eq('id', job.id);

      onJobUpdate(job.id, { payment_status: 'paid', paid_amount: job.total_cost });
      
      toast({
        title: "Payment Processed",
        description: `$${job.total_cost} has been charged successfully`,
      });
    } catch (error) {
      toast({
        title: "Payment Failed",
        description: "Unable to process payment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handleInvoiceGeneration = async () => {
    setIsGeneratingInvoice(true);
    try {
      // Mock invoice generation - replace with actual invoice service
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      await supabase
        .from('jobs')
        .update({ invoice_sent: true })
        .eq('id', job.id);

      onJobUpdate(job.id, { invoice_sent: true });
      
      toast({
        title: "Invoice Generated",
        description: "Invoice has been sent to customer via email and text",
      });
    } catch (error) {
      toast({
        title: "Invoice Failed",
        description: "Unable to generate invoice. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingInvoice(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'completed': return 'bg-green-100 text-green-800 border-green-300';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-red-500';
      case 'medium': return 'border-l-yellow-500';
      case 'low': return 'border-l-green-500';
      default: return 'border-l-gray-500';
    }
  };

  const getActionIcon = (actionType: string) => {
    switch (actionType) {
      case 'on_my_way': return <Navigation className="h-4 w-4" />;
      case 'start_job': return <Play className="h-4 w-4" />;
      case 'finish_job': return <CheckCircle className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  const formatActionType = (actionType: string) => {
    switch (actionType) {
      case 'on_my_way': return 'On My Way';
      case 'start_job': return 'Started Job';
      case 'finish_job': return 'Finished Job';
      default: return actionType;
    }
  };

  const canPerformAction = (actionType: 'on_my_way' | 'start_job' | 'finish_job') => {
    const hasAction = actions.some(action => action.action_type === actionType);
    if (hasAction) return false;

    switch (actionType) {
      case 'on_my_way':
        return job.status === 'scheduled';
      case 'start_job':
        return job.status === 'scheduled' || job.status === 'in_progress';
      case 'finish_job':
        return job.status === 'in_progress';
      default:
        return false;
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 w-96 bg-background border-l shadow-lg z-50 overflow-y-auto">
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Job Details</h3>
          <Button variant="ghost" size="sm" onClick={onClose}>
            ×
          </Button>
        </div>

        {/* Property Image */}
        <div className="aspect-video bg-muted rounded-lg overflow-hidden">
          <img 
            src={job.property_image_url || '/api/placeholder/400/250'} 
            alt="Property" 
            className="w-full h-full object-cover"
          />
        </div>

        {/* Job Status & Priority */}
        <div className="flex items-center gap-2">
          <Badge className={getStatusColor(job.status)}>
            {job.status.replace('_', ' ')}
          </Badge>
          <Badge variant="outline" className={getPriorityColor(job.priority)}>
            {job.priority} priority
          </Badge>
        </div>

        {/* Job Title & Type */}
        <div>
          <h4 className="font-medium text-lg">{job.title}</h4>
          <p className="text-sm text-muted-foreground">{job.job_type}</p>
        </div>

        {/* Client Information */}
        <Card>
          <CardContent className="p-4">
            <h5 className="font-medium flex items-center gap-2 mb-3">
              <User className="h-4 w-4" />
              Client Information
            </h5>
            <div className="space-y-2 text-sm">
              <p className="font-medium">{job.client?.name || 'Unknown Client'}</p>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="h-3 w-3" />
                <span>{job.client?.phone || 'No phone'}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="h-3 w-3" />
                <span>{job.client?.email || 'No email'}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Address */}
        <Card>
          <CardContent className="p-4">
            <h5 className="font-medium flex items-center gap-2 mb-3">
              <MapPin className="h-4 w-4" />
              Address
            </h5>
            <p className="text-sm mb-3">{job.location_address || 'No address specified'}</p>
            <Button variant="outline" size="sm" className="w-full">
              <Navigation className="h-4 w-4 mr-2" />
              Get Directions
            </Button>
          </CardContent>
        </Card>

        {/* Schedule & Assignment */}
        <Card>
          <CardContent className="p-4">
            <h5 className="font-medium flex items-center gap-2 mb-3">
              <Clock className="h-4 w-4" />
              Schedule
            </h5>
            <div className="space-y-2 text-sm">
              <p>{new Date(job.scheduled_date).toLocaleDateString()}</p>
              <p className="text-muted-foreground">
                {new Date(job.scheduled_date).toLocaleTimeString()} 
                {job.duration_minutes && ` (${job.duration_minutes} min)`}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <Avatar className="h-6 w-6">
                  <AvatarFallback className="text-xs">
                    {job.assigned_technician?.name?.split(' ').map((n: string) => n[0]).join('') || 'UN'}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm">
                  {job.assigned_technician?.name || 'Unassigned'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Description */}
        <Card>
          <CardContent className="p-4">
            <h5 className="font-medium mb-3">Description</h5>
            <p className="text-sm text-muted-foreground">
              {job.description || 'No description provided'}
            </p>
          </CardContent>
        </Card>

        {/* Cost & Payment */}
        <Card>
          <CardContent className="p-4">
            <h5 className="font-medium flex items-center gap-2 mb-3">
              <DollarSign className="h-4 w-4" />
              Cost & Payment
            </h5>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Total Cost:</span>
                <span className="font-medium">${job.total_cost || 0}</span>
              </div>
              <div className="flex justify-between">
                <span>Paid Amount:</span>
                <span className="font-medium">${job.paid_amount || 0}</span>
              </div>
              <div className="flex justify-between">
                <span>Remaining:</span>
                <span className="font-medium">
                  ${(job.total_cost || 0) - (job.paid_amount || 0)}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span>Payment Status:</span>
                <Badge variant={job.payment_status === 'paid' ? 'default' : 'secondary'}>
                  {job.payment_status || 'pending'}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span>Invoice Sent:</span>
                <span className={job.invoice_sent ? 'text-green-600' : 'text-muted-foreground'}>
                  {job.invoice_sent ? 'Yes' : 'No'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Live Job Actions */}
        <Card>
          <CardContent className="p-4">
            <h5 className="font-medium mb-3">Technician Actions</h5>
            <div className="space-y-2">
              <Button 
                className="w-full justify-start" 
                variant={canPerformAction('on_my_way') ? 'default' : 'secondary'}
                disabled={!canPerformAction('on_my_way')}
                onClick={() => handleJobAction('on_my_way')}
              >
                <Navigation className="h-4 w-4 mr-2" />
                🕒 On My Way
              </Button>
              <Button 
                className="w-full justify-start" 
                variant={canPerformAction('start_job') ? 'default' : 'secondary'}
                disabled={!canPerformAction('start_job')}
                onClick={() => handleJobAction('start_job')}
              >
                <Play className="h-4 w-4 mr-2" />
                ✅ Start Job
              </Button>
              <Button 
                className="w-full justify-start" 
                variant={canPerformAction('finish_job') ? 'default' : 'secondary'}
                disabled={!canPerformAction('finish_job')}
                onClick={() => handleJobAction('finish_job')}
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                🏁 Finish Job
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Action History */}
        {actions.length > 0 && (
          <Card>
            <CardContent className="p-4">
              <h5 className="font-medium mb-3">Action History</h5>
              <div className="space-y-2">
                {actions.map((action) => (
                  <div key={action.id} className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
                    {getActionIcon(action.action_type)}
                    <div className="flex-1">
                      <p className="text-sm font-medium">{formatActionType(action.action_type)}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(action.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Payment & Invoice Actions */}
        <Card>
          <CardContent className="p-4">
            <h5 className="font-medium mb-3">Payment & Invoicing</h5>
            <div className="space-y-2">
              <Button 
                className="w-full justify-start" 
                variant="secondary"
                disabled={isProcessingPayment || job.payment_status === 'paid'}
                onClick={handlePayment}
              >
                <CreditCard className="h-4 w-4 mr-2" />
                {isProcessingPayment ? 'Processing...' : '💳 Process Payment'}
              </Button>
              <Button 
                className="w-full justify-start" 
                variant="outline"
                disabled={isGeneratingInvoice || job.invoice_sent}
                onClick={handleInvoiceGeneration}
              >
                <FileText className="h-4 w-4 mr-2" />
                {isGeneratingInvoice ? 'Generating...' : '📄 Generate Invoice'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default JobDetailPanel;