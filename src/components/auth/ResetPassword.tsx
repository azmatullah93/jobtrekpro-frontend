import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2, ArrowLeft, Lock, CheckCircle } from 'lucide-react';
import axios from '@/lib/axios';

type ResetPasswordForm = {
  newPassword: string;
  confirmPassword: string;
};

const ResetPassword: React.FC = () => {
  const { toast } = useToast();
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [passwordReset, setPasswordReset] = useState(false);
  const [userEmail, setUserEmail] = useState<string>('');

  const token = searchParams.get('token');

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch
  } = useForm<ResetPasswordForm>({
    defaultValues: { newPassword: '', confirmPassword: '' }
  });

  const newPassword = watch('newPassword');

  const onSubmit = async (data: ResetPasswordForm) => {
    if (!token) {
      toast({
        title: "Invalid reset link",
        description: "The reset link is missing the required token.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    const { newPassword } = data;

    try {
      // First, reset the password
      const response = await axios.post('/auth/reset-password', { 
        token, 
        newPassword 
      });
      
      // Get the user email from the response
      const userEmail = response.data.data?.email || '';
      setUserEmail(userEmail);
      
      if (!userEmail) {
        toast({
          title: "Auto-login failed",
          description: "Password reset successful, but could not retrieve user email. Please sign in manually.",
          variant: "destructive",
        });
        setPasswordReset(true);
        return;
      }
      
      toast({
        title: "Password reset successful",
        description: "Your password has been reset successfully. Logging you in...",
      });
      
      // Automatically sign in the user with their new password
      const { error } = await signIn(userEmail, newPassword);
      
      if (error) {
        toast({
          title: "Auto-login failed",
          description: "Password reset successful, but auto-login failed. Please sign in manually.",
          variant: "destructive",
        });
        setPasswordReset(true);
      } else {
        toast({
          title: "Welcome back!",
          description: "You have been successfully logged in with your new password.",
        });
        // Redirect based on role
        const stored = localStorage.getItem('user');
        const u = stored ? JSON.parse(stored) : null;
        const isContractor = u?.role === 'contractor';
        const isVA = u?.role === 'va_admin';
        navigate(isContractor ? '/contractor' : isVA ? '/va' : '/dashboard');
      }
    } catch (error: any) {
      toast({
        title: "Reset failed",
        description: error.response?.data?.message || "Failed to reset password. The link may be expired or invalid.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center gradient-hero p-4">
        <Card className="w-full max-w-lg glass border-0 shadow-lg-custom">
          <CardHeader className="text-center">
            <div className="inline-block p-3 rounded-full bg-destructive shadow-glow mb-4 mx-auto">
              <Lock className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold text-destructive">
              Invalid Reset Link
            </CardTitle>
            <CardDescription className="text-lg">
              This password reset link is invalid or has expired
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-muted-foreground">
              Please request a new password reset link from the sign in page.
            </p>
            <Button 
              onClick={() => navigate('/auth')} 
              className="w-full gradient-primary border-0 hover-lift shadow-glow"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (passwordReset) {
    return (
      <div className="min-h-screen flex items-center justify-center gradient-hero p-4">
        <Card className="w-full max-w-lg glass border-0 shadow-lg-custom">
          <CardHeader className="text-center">
            <div className="inline-block p-3 rounded-full bg-green-500 shadow-glow mb-4 mx-auto">
              <CheckCircle className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold text-green-600">
              Password Reset Successful
            </CardTitle>
            <CardDescription className="text-lg">
              Your password has been reset successfully
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-muted-foreground">
              You can now sign in with your new password.
            </p>
            <Button 
              onClick={() => navigate('/auth')} 
              className="w-full gradient-primary border-0 hover-lift shadow-glow"
            >
              Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center gradient-hero p-4">
      <Card className="w-full max-w-lg glass border-0 shadow-lg-custom">
        <CardHeader className="text-center">
          <div className="inline-block p-3 rounded-full gradient-primary shadow-glow mb-4 mx-auto">
            <Lock className="h-8 w-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold gradient-primary bg-clip-text text-transparent">
            Reset Your Password
          </CardTitle>
          <CardDescription className="text-lg">
            Enter your new password below
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="newPassword" className="text-sm font-medium">New Password</Label>
              <Input
                id="newPassword"
                {...register('newPassword', {
                  required: 'New password is required',
                  minLength: { value: 8, message: 'Password must be at least 8 characters' }
                })}
                type="password"
                placeholder="Enter your new password"
                aria-invalid={!!errors.newPassword}
              />
              {errors.newPassword && (
                <p className="text-xs text-destructive mt-1">{errors.newPassword.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-sm font-medium">Confirm New Password</Label>
              <Input
                id="confirmPassword"
                {...register('confirmPassword', {
                  required: 'Please confirm your password',
                  validate: value => value === newPassword || 'Passwords do not match'
                })}
                type="password"
                placeholder="Confirm your new password"
                aria-invalid={!!errors.confirmPassword}
              />
              {errors.confirmPassword && (
                <p className="text-xs text-destructive mt-1">{errors.confirmPassword.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full gradient-primary border-0 hover-lift shadow-glow" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Reset Password
            </Button>

            <Button 
              type="button"
              onClick={() => navigate('/auth')} 
              variant="outline" 
              className="w-full"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Sign In
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ResetPassword; 