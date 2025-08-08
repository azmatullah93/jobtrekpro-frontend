import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { GoogleLogin } from "@react-oauth/google";
import axios from 'axios';
import { Briefcase, Loader2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useNavigate } from 'react-router-dom';

type SignInForm = {
  email: string;
  password: string;
};

type SignUpForm = {
  // firstName: string;
  // lastName: string;
  email: string;
  password: string;
  // phone: string;
  // businessName?: string;
  // website?: string;
  // industry: string;
  // companySize: string;
};

const Auth: React.FC = () => {
  const { user, loading, signIn, signUp } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);

    // Handle redirect when user state changes
  useEffect(() => {
    if (user && !loading && user.emailVerified) {
      const token = localStorage.getItem("token");
      
      if (token) {
        // Check if onboarding is required using profile API
        const checkOnboardingStatus = async () => {
          try {
            const response = await axios.get("/profile", {
              headers: { Authorization: `Bearer ${token}` }
            });
            const profile = response.data.data.profile;
            
            // Check if profile exists and has required fields
            if (profile && profile.first_name && profile.last_name && profile.business_name && 
                profile.phone && profile.company_size && profile.industry) {
              navigate('/dashboard', { replace: true });
            } else {
              navigate('/onboarding', { replace: true });
            }
          } catch (error) {
            console.error("Error checking profile status:", error);
            navigate('/onboarding', { replace: true });
          }
        };
        checkOnboardingStatus();
      } else {
        // No token but verified - redirect to onboarding
        navigate('/onboarding', { replace: true });
      }
    }
  }, [user, loading, navigate]);

  // Don't show auth page if user is verified - let the useEffect handle redirect
  if (user && !loading && user.emailVerified) {
    return (
      <div className="min-h-screen flex items-center justify-center gradient-hero">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  /* ---------------- Sign In Form (react-hook-form) ---------------- */
  const {
    register: registerSignIn,
    handleSubmit: handleSubmitSignIn,
    formState: { errors: signInErrors },
    reset: resetSignIn
  } = useForm<SignInForm>({
    defaultValues: { email: '', password: '' }
  });

  const onSignIn = async (data: SignInForm) => {
    setIsLoading(true);
    const { email, password } = data;

    try {
      const { error } = await signIn(email, password);

      if (error) {
        if (typeof error === 'string' && error.toLowerCase().includes('verify your email')) {
          toast({
            title: "Email verification required",
            description: "Please check your email and click the verification link before signing in.",
            variant: "destructive",
          });
        } else {
          toast({
            title: "Sign in failed",
            description: typeof error === 'string' ? error : error.message || 'Sign in failed',
            variant: "destructive",
          });
        }
      } else {
        toast({
          title: "Sign in successful",
          description: "Welcome back!",
        });
        resetSignIn();
                 // Check if onboarding is required and redirect accordingly
         const token = localStorage.getItem("token");
         if (token) {
           try {
             const response = await axios.get("/profile", {
               headers: { Authorization: `Bearer ${token}` }
             });
             const profile = response.data.data.profile;
             
             // Check if profile exists and has required fields
             if (profile && profile.first_name && profile.last_name && profile.business_name && 
                 profile.phone && profile.company_size && profile.industry) {
               navigate('/dashboard', { replace: true });
             } else {
               navigate('/onboarding', { replace: true });
             }
           } catch (error) {
             console.error("Error checking profile status:", error);
             navigate('/onboarding', { replace: true });
           }
         }
      }
    } catch (err) {
      console.error("Unexpected error during sign in:", err);
      toast({
        title: "Sign in failed",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  /* ---------------- Sign Up Form (react-hook-form + Controller for Selects) ---------------- */
  const {
    register: registerSignUp,
    handleSubmit: handleSubmitSignUp,
    control,
    formState: { errors: signUpErrors },
    reset: resetSignUp
  } = useForm<SignUpForm>({
    defaultValues: {
      // firstName: '',
      // lastName: '',
      email: '',
      password: '',
      // phone: '',
      // businessName: '',
      // website: '',
      // industry: '',
      // companySize: ''
    }
  });

  const onSignUp = async (data: SignUpForm) => {
    setIsLoading(true);

    try {
      const {
        email,
        password,
        // firstName,
        // lastName,
        // phone,
        // companySize,
        // industry,
        // businessName,
        // website
      } = data;

      const { error } = await signUp(
        email,
        password,
        // firstName,
        // lastName,
        // phone,
        // companySize,
        // industry,
        // businessName || '',
        // website || ''
      );

      if (error) {
        toast({
          title: "Sign up failed",
          description: typeof error === 'string' ? error : error.message || 'Sign up failed',
          variant: "destructive",
        });
      } else {
        toast({
          title: "Account created successfully",
          description: "Please check your email and verify your account to continue.",
        });
        resetSignUp();
        navigate('/verify-email', { replace: true });
      }
    } catch (err) {
      console.error("Unexpected error during sign up:", err);
      toast({
        title: "Sign up failed",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center gradient-hero">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Show verification message if user exists but is not verified
  const showVerificationMessage = user && !user.emailVerified;

  return (
    <div className="min-h-screen flex items-center justify-center gradient-hero p-4">
      <Card className="w-full max-w-lg glass border-0 shadow-lg-custom">
        <CardHeader className="text-center">
          <div className="inline-block p-3 rounded-full gradient-primary shadow-glow mb-4 mx-auto">
            <Briefcase className="h-8 w-8 text-white" />
          </div>
          <CardTitle className="text-3xl font-bold gradient-primary bg-clip-text text-transparent">
            FieldTrek Pro
          </CardTitle>
          <CardDescription className="text-lg">
            Professional field service management platform
          </CardDescription>
        </CardHeader>

        <CardContent>
          {showVerificationMessage && (
            <div className="mb-6 p-4 border border-yellow-200 bg-yellow-50 rounded-lg">
              <h3 className="font-semibold text-yellow-800">Email Verification Required</h3>
              <p className="text-sm text-yellow-700 mt-1">
                We've sent a verification email to <strong>{user.email}</strong>.
                Please check your email and click the verification link to activate your account.
              </p>
            </div>
          )}
          <GoogleLogin
            onSuccess={async (credentialResponse) => {
              if (credentialResponse.credential) {
                setIsLoading(true);

                try {
                  const { data } = await axios.post(
                    "http://localhost:3000/api/auth/google",
                    { token: credentialResponse.credential },
                    { headers: { "Content-Type": "application/json" } }
                  );

                  if (data.success) {
                    // Store both token and user data like regular login
                    localStorage.setItem("token", data.data.token);
                    localStorage.setItem("user", JSON.stringify(data.data.user));

                    toast({
                      title: "Sign in successful",
                      description: "Welcome back!",
                    });

                    // Force page reload to update AuthContext
                    window.location.href = "/dashboard";
                  } else {
                    toast({
                      title: "Sign in failed",
                      description:
                        data.message || "Failed to sign in with Google",
                      variant: "destructive",
                    });
                  }
                } catch (error) {
                  console.error("Google auth error:", error);
                  toast({
                    title: "Sign in failed",
                    description: "An unexpected error occurred",
                    variant: "destructive",
                  });
                } finally {
                  setIsLoading(false);
                }
              }
            }}
            onError={() => {
              toast({
                title: "Sign in failed",
                description: "Google sign in failed",
                variant: "destructive",
              });
            }}
          />

          <Tabs defaultValue="signin" className="w-full">
            <TabsList className="grid w-full grid-cols-2 glass">
              <TabsTrigger value="signin" className="transition-smooth">Sign In</TabsTrigger>
              <TabsTrigger value="signup" className="transition-smooth">Sign Up</TabsTrigger>
            </TabsList>

            {/* ---------------- Sign In Tab ---------------- */}
            <TabsContent value="signin">
              <form onSubmit={handleSubmitSignIn(onSignIn)} className="space-y-6 mt-6">
                <div className="space-y-2">
                  <Label htmlFor="signin-email" className="text-sm font-medium">Email</Label>
                  <Input
                    id="signin-email"
                    {...registerSignIn('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: 'Enter a valid email'
                      }
                    })}
                    type="email"
                    placeholder="you@company.com"
                    aria-invalid={!!signInErrors.email}
                    defaultValue={user?.email || ''} // Pre-populate with user email if exists
                  />
                  {signInErrors.email && (
                    <p className="text-xs text-destructive mt-1">{signInErrors.email.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signin-password" className="text-sm font-medium">Password</Label>
                  <Input
                    id="signin-password"
                    {...registerSignIn('password', {
                      required: 'Password is required'
                    })}
                    type="password"
                    placeholder="Enter your password"
                    aria-invalid={!!signInErrors.password}
                  />
                  {signInErrors.password && (
                    <p className="text-xs text-destructive mt-1">{signInErrors.password.message}</p>
                  )}
                </div>

                <div className="text-right">
                  <Button
                    type="button"
                    variant="link"
                    className="text-sm text-primary hover:underline p-0 h-auto"
                    onClick={() => navigate('/forgot-password')}
                  >
                    Forgot Password?
                  </Button>
                </div>

                <Button
                  type="submit"
                  className="w-full gradient-primary border-0 hover-lift shadow-glow"
                  disabled={isLoading}
                >
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Sign In
                </Button>
              </form>
            </TabsContent>

            {/* ---------------- Sign Up Tab ---------------- */}
            <TabsContent value="signup">
              <form onSubmit={handleSubmitSignUp(onSignUp)} className="space-y-4 mt-6">
                {/* <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-firstname" className="text-sm font-medium">First Name</Label>
                    <Input
                      id="signup-firstname"
                      {...registerSignUp('firstName', { required: 'First name is required' })}
                      placeholder="John"
                      aria-invalid={!!signUpErrors.firstName}
                    />
                    {signUpErrors.firstName && <p className="text-xs text-destructive mt-1">{signUpErrors.firstName.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-lastname" className="text-sm font-medium">Last Name</Label>
                    <Input
                      id="signup-lastname"
                      {...registerSignUp('lastName', { required: 'Last name is required' })}
                      placeholder="Doe"
                      aria-invalid={!!signUpErrors.lastName}
                    />
                    {signUpErrors.lastName && <p className="text-xs text-destructive mt-1">{signUpErrors.lastName.message}</p>}
                  </div>
                </div> */}

                <div className="space-y-2">
                  <Label htmlFor="signup-email" className="text-sm font-medium">Email</Label>
                  <Input
                    id="signup-email"
                    {...registerSignUp('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: 'Enter a valid email'
                      }
                    })}
                    placeholder="you@company.com"
                    aria-invalid={!!signUpErrors.email}
                  />
                  {signUpErrors.email && <p className="text-xs text-destructive mt-1">{signUpErrors.email.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-password" className="text-sm font-medium">Password</Label>
                  <Input
                    id="signup-password"
                    {...registerSignUp('password', {
                      required: 'Password is required',
                      minLength: { value: 6, message: 'Password must be at least 6 characters' }
                    })}
                    type="password"
                    placeholder="Create a password (min 6 characters)"
                    aria-invalid={!!signUpErrors.password}
                  />
                  {signUpErrors.password && <p className="text-xs text-destructive mt-1">{signUpErrors.password.message}</p>}
                </div>

                {/* <div className="space-y-2">
                  <Label htmlFor="signup-mobile" className="text-sm font-medium">
                    Mobile Number
                  </Label>
                  <Input
                    id="signup-mobile"
                    {...registerSignUp('phone', {
                      required: 'Mobile number is required',
                      pattern: {
                        value: /^[0-9]{6,20}$/,
                        message: 'Enter a valid phone number (digits only)'
                      }
                    })}
                    type="tel"
                    placeholder="Enter your phone number"
                    aria-invalid={!!signUpErrors.phone}
                    onInput={(e) => {
                      const target = e.target as HTMLInputElement;
                      target.value = target.value.replace(/\D/g, ''); // remove anything not 0-9
                    }}
                  />
                  {signUpErrors.phone && (
                    <p className="text-xs text-destructive mt-1">
                      {signUpErrors.phone.message}
                    </p>
                  )}
                </div>


                <div className="space-y-2">
                  <Label htmlFor="signup-company" className="text-sm font-medium">
                    Company Name
                  </Label>
                  <Input
                    id="signup-company"
                    placeholder="Enter your company name"
                    {...registerSignUp("businessName", {
                      required: "Company Name is required"
                    })}
                  />
                  {signUpErrors.businessName && (
                    <p className="text-xs text-destructive mt-1">{signUpErrors.businessName.message}</p>
                  )}
                </div> */}


                {/* <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-industry" className="text-sm font-medium">Industry</Label>
                    <Controller
                      control={control}
                      name="industry"
                      rules={{ required: 'Industry is required' }}
                      render={({ field }) => (
                        <Select onValueChange={field.onChange} value={field.value}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select industry" />
                          </SelectTrigger>
                          <SelectContent className="bg-white border-primary/20">
                            <SelectItem value="air-duct-cleaning" className="focus:bg-primary">Air Duct Cleaning</SelectItem>
                            <SelectItem value="appliances" className="focus:bg-primary">Appliances</SelectItem>
                            <SelectItem value="automotive" className="focus:bg-primary">Automotive</SelectItem>
                            <SelectItem value="carpet-cleaning" className="focus:bg-primary">Carpet Cleaning</SelectItem>
                            <SelectItem value="electrical" className="focus:bg-primary">Electrical</SelectItem>
                            <SelectItem value="garage" className="focus:bg-primary">Garage</SelectItem>
                            <SelectItem value="general-contractor" className="focus:bg-primary">General Contractor</SelectItem>
                            <SelectItem value="handyman" className="focus:bg-primary">Handyman</SelectItem>
                            <SelectItem value="heating-air-conditioning" className="focus:bg-primary">Heating & Air Conditioning</SelectItem>
                            <SelectItem value="home-cleaning" className="focus:bg-primary">Home Cleaning</SelectItem>
                            <SelectItem value="landscaping-lawn" className="focus:bg-primary">Landscaping & Lawn</SelectItem>
                            <SelectItem value="pest-control" className="focus:bg-primary">Pest Control</SelectItem>
                            <SelectItem value="plumbing" className="focus:bg-primary">Plumbing</SelectItem>
                            <SelectItem value="window-exterior-cleaning" className="focus:bg-primary">Window & Exterior Cleaning</SelectItem>
                            <SelectItem value="other" className="focus:bg-primary">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                    {signUpErrors.industry && <p className="text-xs text-destructive mt-1">{signUpErrors.industry.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-size" className="text-sm font-medium">Company Size</Label>
                    <Controller
                      control={control}
                      name="companySize"
                      rules={{ required: 'Company size is required' }}
                      render={({ field }) => (
                        <Select onValueChange={field.onChange} value={field.value}>
                          <SelectTrigger className="glass border-primary/20 focus:shadow-glow transition-smooth">
                            <SelectValue placeholder="Select size" />
                          </SelectTrigger>
                          <SelectContent className="bg-white border-primary/20">
                            <SelectItem value="1" className="focus:bg-primary">Owner operator</SelectItem>
                            <SelectItem value="2-5" className="focus:bg-primary">2-5 employees</SelectItem>
                            <SelectItem value="6-10" className="focus:bg-primary">6-10 employees</SelectItem>
                            <SelectItem value="11+" className="focus:bg-primary">11+ employees</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                    {signUpErrors.companySize && <p className="text-xs text-destructive mt-1">{signUpErrors.companySize.message}</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-website" className="text-sm font-medium">Website (Optional)</Label>
                  <Input
                    id="signup-website"
                    {...registerSignUp('website', {
                      required: false,
                      pattern: {
                        // optional but if present must be a valid URL format (simple check)
                        value: /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w-./?%&=]*)?$/i,
                        message: 'Enter a valid url (include http:// or https:// if possible)'
                      }
                    })}
                    placeholder="https://yourcompany.com (optional)"
                  />
                  {signUpErrors.website && <p className="text-xs text-destructive mt-1">{signUpErrors.website.message}</p>}
                </div> */}

                <Button
                  type="submit"
                  className="w-full gradient-primary border-0 hover-lift shadow-glow"
                  disabled={isLoading}
                >
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Account
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
