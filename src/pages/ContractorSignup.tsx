import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/axios';
import { validatePassword, getPasswordStrengthColor, getPasswordStrengthText } from '@/lib/passwordValidation';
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
  const [checkingInvite, setCheckingInvite] = useState(true);
  const [inviteValid, setInviteValid] = useState(false);
  const [contractorInfo, setContractorInfo] = useState<{email: string, firstName: string, lastName: string} | null>(null);
  
  const passwordValidation = validatePassword(password);

  // Check invite validity when component mounts
  React.useEffect(() => {
    const checkInviteValidity = async () => {
      if (!token) {
        setError('Invalid or missing invitation token.');
        setCheckingInvite(false);
        return;
      }

      try {
        const response = await api.get(`/contractors/check-invite/${token}`);
        if (response.data.success) {
          setInviteValid(true);
          setContractorInfo(response.data.data);
        }
      } catch (error: any) {
        console.error('Check invite error:', error);
        const errorMessage = error.response?.data?.message || 'Invalid or expired invitation token';
        setError(errorMessage);
      } finally {
        setCheckingInvite(false);
      }
    };

    checkInviteValidity();
  }, [token]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!token) {
      setError('Invalid or missing invitation token.');
      return;
    }
    
    // Validate password strength
    if (!passwordValidation.isValid) {
      setError(`Password too weak. Please ensure your password has: ${passwordValidation.errors.join(', ')}`);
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
          title: 'Success',
          description: 'Contractor account created successfully! Redirecting to login...',
          variant: 'default'
        });
        // Auto redirect to login after 2 seconds
        setTimeout(() => {
          navigate('/auth');
        }, 2000);
        return;
      }
      navigate('/auth');
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || 'Failed to accept invitation.';
      setError(errorMessage);
      if (err?.response?.status === 403 && errorMessage.includes('rejected')) {
        toast({
          title: 'Access Denied',
          description: 'Your contractor application has been rejected. You cannot access the system.',
          variant: 'destructive'
        });
        setTimeout(() => {
          navigate('/');
        }, 3000);
      }
    } finally {
      setLoading(false);
    }
  };

  // Show loading state while checking invite validity
  if (checkingInvite) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardContent className="text-center py-8">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Verifying invitation...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show error state if invite is invalid
  if (!inviteValid || error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-destructive">Invalid Invitation</CardTitle>
            <CardDescription>
              {error || 'This invitation link is invalid or has expired.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button onClick={() => navigate('/auth')} className="w-full">
              Back to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show password setup form if invite is valid
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="inline-block p-3 rounded-full bg-primary text-white mb-4">
            <Lock className="h-6 w-6" />
          </div>
          <CardTitle>Set Your Password</CardTitle>
          <CardDescription>
            Welcome {contractorInfo?.firstName}! Accept your contractor invite to activate your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                placeholder="Enter a strong password"
                className={error && !passwordValidation.isValid ? 'border-red-500' : ''}
              />
              
              {/* Password strength indicator */}
              {password && (
                <div className="flex items-center justify-between text-sm mt-2 mb-4">
                  <span className="text-gray-600">Password strength:</span>
                  <span className={`font-medium ${getPasswordStrengthColor(passwordValidation.strength)}`}>
                    {getPasswordStrengthText(passwordValidation.strength)}
                  </span>
                </div>
              )}
            </div>
            <div>
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input 
                id="confirmPassword" 
                type="password" 
                value={confirmPassword} 
                onChange={(e) => setConfirmPassword(e.target.value)} 
                placeholder="Re-enter your password" 
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button 
              type="submit" 
              className="w-full" 
              disabled={
                loading || 
                !passwordValidation.isValid || 
                password !== confirmPassword
              }
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                'Accept Invitation'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ContractorSignup;
