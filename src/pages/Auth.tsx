import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Briefcase, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Navigate } from 'react-router-dom';

interface SignInFormData {
  email: string;
  password: string;
}

interface SignUpFormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  companyName: string;
  industry: string;
  companySize: string;
  website?: string;
}

const Auth = () => {
  const { user, loading, signIn, signUp } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const signInForm = useForm<SignInFormData>();
  const signUpForm = useForm<SignUpFormData>();

  // Redirect if already authenticated
  if (user && !loading) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSignIn = async (data: SignInFormData) => {
    setIsLoading(true);

    const { error } = await signIn(data.email, data.password);

    if (error) {
      toast({
        title: "Sign in failed",
        description: typeof error === 'string' ? error : error.message || 'Sign in failed',
        variant: "destructive",
      });
    } else {
      toast({
        title: "Sign in successful",
        description: "Welcome back!",
      });
    }

    setIsLoading(false);
  };

  const handleSignUp = async (data: SignUpFormData) => {
    setIsLoading(true);

    const { error } = await signUp(
      data.email,
      data.password,
      data.firstName,
      data.lastName,
      data.phone,
      data.companySize,
      data.industry,
      data.companyName,
      data.website || ''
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
        description: "Welcome to FieldTrek Pro!",
      });
    }

    setIsLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center gradient-hero">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center gradient-hero">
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
          <Tabs defaultValue="signin" className="w-full">
            <TabsList className="grid w-full grid-cols-2 glass">
              <TabsTrigger value="signin" className="transition-smooth">Sign In</TabsTrigger>
              <TabsTrigger value="signup" className="transition-smooth">Sign Up</TabsTrigger>
            </TabsList>
            <TabsContent value="signin">
              <div className="space-y-6 mt-6">
                <div className="space-y-2">
                  <Label htmlFor="signin-email" className="text-sm font-medium">Email *</Label>
                  <Input
                    id="signin-email"
                    type="email"
                    placeholder="Enter your email"
                    className="glass border-primary/20 focus:shadow-glow transition-smooth"
                    {...signInForm.register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email address'
                      }
                    })}
                  />
                  {signInForm.formState.errors.email && (
                    <p className="text-sm text-red-500">{signInForm.formState.errors.email.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signin-password" className="text-sm font-medium">Password *</Label>
                  <Input
                    id="signin-password"
                    type="password"
                    placeholder="Enter your password"
                    className="glass border-primary/20 focus:shadow-glow transition-smooth"
                    {...signInForm.register('password', {
                      required: 'Password is required'
                    })}
                  />
                  {signInForm.formState.errors.password && (
                    <p className="text-sm text-red-500">{signInForm.formState.errors.password.message}</p>
                  )}
                </div>
                <Button
                  onClick={signInForm.handleSubmit(handleSignIn)}
                  className="w-full gradient-primary border-0 hover-lift shadow-glow"
                  disabled={isLoading}
                >
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Sign In
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="signup">
              <div className="space-y-4 mt-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-firstname" className="text-sm font-medium">First Name *</Label>
                    <Input
                      id="signup-firstname"
                      type="text"
                      placeholder="First name"
                      className="glass border-primary/20 focus:shadow-glow transition-smooth"
                      {...signUpForm.register('firstName', {
                        required: 'First name is required'
                      })}
                    />
                    {signUpForm.formState.errors.firstName && (
                      <p className="text-sm text-red-500">{signUpForm.formState.errors.firstName.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-lastname" className="text-sm font-medium">Last Name *</Label>
                    <Input
                      id="signup-lastname"
                      type="text"
                      placeholder="Last name"
                      className="glass border-primary/20 focus:shadow-glow transition-smooth"
                      {...signUpForm.register('lastName', {
                        required: 'Last name is required'
                      })}
                    />
                    {signUpForm.formState.errors.lastName && (
                      <p className="text-sm text-red-500">{signUpForm.formState.errors.lastName.message}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-email" className="text-sm font-medium">Email *</Label>
                  <Input
                    id="signup-email"
                    type="email"
                    placeholder="Enter your email"
                    className="glass border-primary/20 focus:shadow-glow transition-smooth"
                    {...signUpForm.register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email address'
                      }
                    })}
                  />
                  {signUpForm.formState.errors.email && (
                    <p className="text-sm text-red-500">{signUpForm.formState.errors.email.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-password" className="text-sm font-medium">Password *</Label>
                  <Input
                    id="signup-password"
                    type="password"
                    placeholder="Create a password (min 6 characters)"
                    className="glass border-primary/20 focus:shadow-glow transition-smooth"
                    {...signUpForm.register('password', {
                      required: 'Password is required',
                      minLength: {
                        value: 6,
                        message: 'Password must be at least 6 characters'
                      }
                    })}
                  />
                  {signUpForm.formState.errors.password && (
                    <p className="text-sm text-red-500">{signUpForm.formState.errors.password.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-mobile" className="text-sm font-medium">Mobile Number *</Label>
                  <Input
                    id="signup-mobile"
                    type="tel"
                    placeholder="Enter your mobile number"
                    className="glass border-primary/20 focus:shadow-glow transition-smooth"
                    onInput={(e) => {
                      const input = e.target as HTMLInputElement;
                      input.value = input.value.replace(/[^0-9]/g, ''); // only digits
                    }}
                    {...signUpForm.register('phone', {
                      required: 'Mobile number is required',
                      pattern: {
                        value: /^[0-9]{7,15}$/,
                        message: 'Enter a valid phone number (digits only)',
                      },
                    })}
                  />


                  {signUpForm.formState.errors.phone && (
                    <p className="text-sm text-red-500">{signUpForm.formState.errors.phone.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-company" className="text-sm font-medium">Company Name *</Label>
                  <Input
                    id="signup-company"
                    type="text"
                    placeholder="Enter your company name"
                    className="glass border-primary/20 focus:shadow-glow transition-smooth"
                    {...signUpForm.register('companyName', {
                      required: 'Company name is required'
                    })}
                  />
                  {signUpForm.formState.errors.companyName && (
                    <p className="text-sm text-red-500">{signUpForm.formState.errors.companyName.message}</p>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-industry" className="text-sm font-medium">Industry *</Label>
                    <Controller
                      name="industry"
                      control={signUpForm.control}
                      rules={{ required: 'Industry is required' }}
                      render={({ field }) => (
                        <Select onValueChange={field.onChange} value={field.value}>
                          <SelectTrigger className="glass border-primary/20 focus:shadow-glow transition-smooth">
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
                    {signUpForm.formState.errors.industry && (
                      <p className="text-sm text-red-500">{signUpForm.formState.errors.industry.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-size" className="text-sm font-medium">Company Size *</Label>
                    <Controller
                      name="companySize"
                      control={signUpForm.control}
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
                    {signUpForm.formState.errors.companySize && (
                      <p className="text-sm text-red-500">{signUpForm.formState.errors.companySize.message}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-website" className="text-sm font-medium">Website (Optional)</Label>
                  <Input
                    id="signup-website"
                    type="url"
                    placeholder="https://yourcompany.com"
                    className="glass border-primary/20 focus:shadow-glow transition-smooth"
                    {...signUpForm.register('website', {
                      pattern: {
                        value: /^https?:\/\/.+/,
                        message: 'Please enter a valid URL (starting with http:// or https://)'
                      }
                    })}
                  />
                  {signUpForm.formState.errors.website && (
                    <p className="text-sm text-red-500">{signUpForm.formState.errors.website.message}</p>
                  )}
                </div>

                <Button
                  onClick={signUpForm.handleSubmit(handleSignUp)}
                  className="w-full gradient-primary border-0 hover-lift shadow-glow"
                  disabled={isLoading}
                >
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Account
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;