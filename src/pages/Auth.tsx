import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Briefcase } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const Auth = () => {
  const { user, loading, signIn, signUp } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [signupData, setSignupData] = useState({
    industry: '',
    companySize: ''
  });
  const navigate = useNavigate();
  // Redirect if already authenticated
  if (user && !loading) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    const { error } = await signIn(email, password);

    if (error) {
      if (error.includes('verify your email')) {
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
    }

    setIsLoading(false);
  };

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const firstName = formData.get('firstName') as string;
    const lastName = formData.get('lastName') as string;
    const mobileNumber = formData.get('mobileNumber') as string;
    const companyName = formData.get('companyName') as string;
    const website = formData.get('website') as string;

    const { error } = await signUp(
      email,
      password,
      firstName,
      lastName,
      mobileNumber,
      signupData.companySize,
      signupData.industry,
      companyName,
      website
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
      // Redirect to verification page
      window.location.href = '/verify-email';
    }

    setIsLoading(false);
    console.log('redirecting to verify email');
    navigate('/verify-email');
  };

  const handleSelectChange = (field: 'industry' | 'companySize', value: string) => {
    setSignupData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center gradient-hero">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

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
          <Tabs defaultValue="signin" className="w-full">
            <TabsList className="grid w-full grid-cols-2 glass">
              <TabsTrigger value="signin" className="transition-smooth">Sign In</TabsTrigger>
              <TabsTrigger value="signup" className="transition-smooth">Sign Up</TabsTrigger>
            </TabsList>

            <TabsContent value="signin">
              <form onSubmit={handleSignIn} className="space-y-6 mt-6">
                <div className="space-y-2">
                  <Label htmlFor="signin-email" className="text-sm font-medium">Email</Label>
                  <Input
                    id="signin-email"
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                    className="glass border-primary/20 focus:shadow-glow transition-smooth"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signin-password" className="text-sm font-medium">Password</Label>
                  <Input
                    id="signin-password"
                    name="password"
                    type="password"
                    placeholder="Enter your password"
                    className="glass border-primary/20 focus:shadow-glow transition-smooth"
                    required
                  />
                </div>
                <Button type="submit" className="w-full gradient-primary border-0 hover-lift shadow-glow" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Sign In
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={handleSignUp} className="space-y-4 mt-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-firstname" className="text-sm font-medium">First Name</Label>
                    <Input
                      id="signup-firstname"
                      name="firstName"
                      type="text"
                      placeholder="First name"
                      className="glass border-primary/20 focus:shadow-glow transition-smooth"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-lastname" className="text-sm font-medium">Last Name</Label>
                    <Input
                      id="signup-lastname"
                      name="lastName"
                      type="text"
                      placeholder="Last name"
                      className="glass border-primary/20 focus:shadow-glow transition-smooth"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-email" className="text-sm font-medium">Email</Label>
                  <Input
                    id="signup-email"
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                    className="glass border-primary/20 focus:shadow-glow transition-smooth"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-password" className="text-sm font-medium">Password</Label>
                  <Input
                    id="signup-password"
                    name="password"
                    type="password"
                    placeholder="Create a password (min 6 characters)"
                    className="glass border-primary/20 focus:shadow-glow transition-smooth"
                    required
                    minLength={6}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-mobile" className="text-sm font-medium">Mobile Number</Label>
                  <Input
                    id="signup-mobile"
                    name="mobileNumber"
                    type="tel"
                    placeholder="Enter your mobile number"
                    className="glass border-primary/20 focus:shadow-glow transition-smooth"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-company" className="text-sm font-medium">Company Name</Label>
                  <Input
                    id="signup-company"
                    name="companyName"
                    type="text"
                    placeholder="Enter your company name"
                    className="glass border-primary/20 focus:shadow-glow transition-smooth"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-industry" className="text-sm font-medium">Industry</Label>
                    <Select value={signupData.industry} onValueChange={(value) => handleSelectChange('industry', value)} required>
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
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-size" className="text-sm font-medium">Company Size</Label>
                    <Select value={signupData.companySize} onValueChange={(value) => handleSelectChange('companySize', value)} required>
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
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-website" className="text-sm font-medium">Website (Optional)</Label>
                  <Input
                    id="signup-website"
                    name="website"
                    type="url"
                    placeholder="https://yourcompany.com"
                    className="glass border-primary/20 focus:shadow-glow transition-smooth"
                  />
                </div>

                <Button type="submit" className="w-full gradient-primary border-0 hover-lift shadow-glow" disabled={isLoading}>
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
