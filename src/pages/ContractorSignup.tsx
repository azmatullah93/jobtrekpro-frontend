import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/axios';
import { Loader2, Lock } from 'lucide-react';
import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const ContractorSignup: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const navigate = useNavigate();
  const { toast } = useToast();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!token) {
      setError('Invalid or missing invitation token.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/contractors/accept-invite', { token, password });

      const data = res?.data?.data;
      const accessToken: string | undefined = data?.token;
      const acceptedUser = data?.user;
      const profile = data?.profile;

      if (accessToken && acceptedUser) {
        // Store token and a minimal user profile with role for routing
        localStorage.setItem('token', accessToken);
        const userWithProfile = {
          id: acceptedUser.id,
          email: acceptedUser.email,
          emailVerified: true,
          firstName: profile?.firstName || '',
          lastName: profile?.lastName || '',
          phone: '',
          companySize: '',
          industry: '',
          businessName: '',
          website: '',
          role: profile?.role || 'contractor',
        };
        localStorage.setItem('user', JSON.stringify(userWithProfile));

        toast({
          title: 'Welcome!',
          description: 'Your account is ready. Redirecting to your dashboard...',
        });

        // Redirect based on role (contractors -> contractor portal)
        const isContractor = (profile?.role === 'contractor');
        window.location.href = isContractor ? '/contractor' : '/dashboard';
        return;
      }

      // Fallback: if response didn't include token, go to login
      navigate('/auth');
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || 'Failed to accept invitation.';
      setError(errorMessage);
      
      // If contractor is rejected, show specific message and redirect
      if (err?.response?.status === 403 && errorMessage.includes('rejected')) {
        toast({
          title: 'Access Denied',
          description: 'Your contractor application has been rejected. You cannot access the system.',
          variant: 'destructive'
        });
        // Redirect to home page after a delay
        setTimeout(() => {
          navigate('/');
        }, 3000);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="inline-block p-3 rounded-full bg-primary text-white mb-4">
            <Lock className="h-6 w-6" />
          </div>
          <CardTitle>Set Your Password</CardTitle>
          <CardDescription>Accept your contractor invite to activate your account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter a strong password" />
            </div>
            <div>
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input id="confirmPassword" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Re-enter your password" />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Accept Invitation
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ContractorSignup;


