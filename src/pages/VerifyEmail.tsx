import React, { useEffect, useState } from 'react';
import { Navigate, useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Mail, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import axios from '@/lib/axios';
import { useToast } from '@/hooks/use-toast';


const VerifyEmail = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [verifying, setVerifying] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<'pending' | 'success' | 'error'>('pending');

  const token = searchParams.get('token');

  useEffect(() => {
    if (token) {
      verifyEmail(token);
    }
  }, [token]);

  const verifyEmail = async (verificationToken: string) => {
    setVerifying(true);
    try {
      const response = await axios.post('/auth/verify-email', {
        token: verificationToken
      });

      console.log(response.data);

      if (response.data.success) {
        console.log("Verification successful");
        
        // Update user data from verification response
        if (response.data.data && response.data.data.user) {
          const verifiedUser = response.data.data.user;
          localStorage.setItem("user", JSON.stringify(verifiedUser));
          console.log("User data updated:", verifiedUser);
          
          // Store the token from the response
          if (response.data.data.token) {
            localStorage.setItem("token", response.data.data.token);
            console.log("Token stored from verification response");
          }
        } else if (user) {
          // Fallback: update existing user state
          const updatedUser = { ...user, emailVerified: true };
          localStorage.setItem("user", JSON.stringify(updatedUser));
          console.log("Updated existing user:", updatedUser);
        }
        
        // Add a small delay to ensure state updates are applied
        setTimeout(() => {
          console.log("Navigating to dashboard...");
          navigate('/dashboard', { replace: true });
          
          // Fallback: if navigation doesn't work, use window.location
          setTimeout(() => {
            if (window.location.pathname !== '/dashboard') {
              console.log("Navigation failed, using window.location...");
              window.location.href = '/dashboard';
            }
          }, 500);
        }, 100);
      }
    } catch (error: any) {
      setVerificationStatus('error');
      const errorMessage = error.response?.data?.message || 'Verification failed';
      toast({
        title: "Verification failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setVerifying(false);
    }
  };

  // If user is not logged in but has a token, show minimal loading and redirect
  if (!user && token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Verifying your email...</p>
        </div>
      </div>
    );
  }

  // If user is not logged in and no token, redirect to auth page
  if (!user && !token) {
    return <Navigate to="/verify-email" replace />;
  }

  // If user is already verified and no token, redirect to dashboard
  if (user && user.emailVerified && !token) {
    return <Navigate to="/dashboard" replace />;
  }

    // Show verification status for users with session
  if (token && user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Verifying your email...</p>
        </div>
      </div>
    );
  }

  // Show waiting for verification page
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center justify-center gap-2">
            <Mail className="h-6 w-6" />
            Verify Your Email
          </CardTitle>
          <CardDescription className='text-center'>
            Please verify your email address to access the dashboard
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center space-y-4">
            <p className="text-muted-foreground">
              We've sent a verification link to:
              <br />
              <span className="font-medium text-foreground">{user.email}</span>
            </p>
            <p className="text-sm text-muted-foreground">
              Click the link in the email to verify your account. If you don't see the email, check your spam folder.
            </p>
            <Button 
          
            onClick={() => navigate('/auth')} variant="default">
              Back to Login
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default VerifyEmail;