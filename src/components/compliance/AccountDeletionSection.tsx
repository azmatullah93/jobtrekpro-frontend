import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Trash2, AlertTriangle, Loader2 } from 'lucide-react';

const AccountDeletionSection = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleAccountDeletion = async () => {
    if (!user) return;

    setSubmitting(true);
    try {
      // Schedule deletion 30 days from now (grace period)
      const scheduledDate = new Date();
      scheduledDate.setDate(scheduledDate.getDate() + 30);

      const { error } = await supabase
        .from('account_deletion_requests')
        .insert({
          user_id: user.id,
          reason: reason || null,
          status: 'pending',
          scheduled_deletion_date: scheduledDate.toISOString()
        });

      if (error) throw error;

      toast({
        title: "Account deletion scheduled",
        description: "Your account will be deleted in 30 days. You can cancel this request anytime before then.",
      });

      // Sign out the user
      await signOut();
    } catch (error) {
      console.error('Error scheduling account deletion:', error);
      toast({
        title: "Error",
        description: "Failed to schedule account deletion. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="glass-card border-red-200/50 bg-red-50/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-red-800">
          <div className="w-8 h-8 bg-red-500/20 rounded-lg flex items-center justify-center">
            <Trash2 className="h-4 w-4 text-red-600" />
          </div>
          Delete Account
        </CardTitle>
        <CardDescription className="text-red-700">
          Permanently delete your account and all associated data. This action cannot be undone.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 bg-red-100/50 rounded-lg border border-red-200">
            <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
            <div className="space-y-2">
              <h4 className="font-medium text-red-800">What happens when you delete your account:</h4>
              <ul className="text-sm text-red-700 space-y-1">
                <li>• All your business and personal information will be permanently deleted</li>
                <li>• Your jobs, clients, and service history will be removed</li>
                <li>• Any uploaded files and documents will be deleted</li>
                <li>• You'll lose access to all data and cannot recover it</li>
                <li>• Your account will be scheduled for deletion in 30 days (grace period)</li>
              </ul>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="deletion-reason">Reason for deletion (optional)</Label>
            <Textarea
              id="deletion-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Help us improve by telling us why you're leaving..."
              rows={3}
              className="bg-background/50 border-border/50"
            />
          </div>
        </div>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button 
              variant="destructive" 
              className="w-full"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete My Account
                </>
              )}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2 text-red-800">
                <AlertTriangle className="h-5 w-5" />
                Are you absolutely sure?
              </AlertDialogTitle>
              <AlertDialogDescription className="space-y-2">
                <p>This action cannot be undone. This will permanently delete your account and remove all your data from our servers.</p>
                <p className="font-medium">Your account will be scheduled for deletion in 30 days. You can cancel this request anytime before the deletion date.</p>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleAccountDeletion}
                className="bg-red-600 hover:bg-red-700"
              >
                Yes, delete my account
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
};

export default AccountDeletionSection;