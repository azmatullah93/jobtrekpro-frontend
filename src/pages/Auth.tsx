import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { Briefcase, Loader2, Eye, EyeOff } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Navigate, useNavigate } from "react-router-dom";

type SignInForm = {
  email: string;
  password: string;
};

type SignUpForm = {
  email: string;
  password: string;
  confirmPassword: string;
};

const Auth: React.FC = () => {
  const { user, loading, isAuthenticated, signIn, signUp } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      const stored = localStorage.getItem('user');
      const u = stored ? JSON.parse(stored) : user;
      const isContractor = u?.role === 'contractor';
      navigate(isContractor ? "/contractor" : "/dashboard", { replace: true });
    }
  }, [isAuthenticated, navigate, user]);

  const {
    register: registerSignIn,
    handleSubmit: handleSubmitSignIn,
    formState: { errors: signInErrors },
    reset: resetSignIn,
    setError: setSignInError,
  } = useForm<SignInForm>({ defaultValues: { email: "", password: "" } });

  const onSignIn = async (data: SignInForm) => {
    setIsLoading(true);
    const { email, password } = data;

    try {
      const { error } = await signIn(email, password);
      if (error) {
        const message = typeof error === "string" ? error : "Sign in failed";
        // Map specific errors to inline field messages for clarity
        if (typeof error === 'string' && error.toLowerCase().includes('email not registered')) {
          setSignInError('email', { type: 'manual', message: 'Email not registered. Please sign up.' });
        } else if (typeof error === 'string' && error.toLowerCase().includes('invalid credentials')) {
          setSignInError('password', { type: 'manual', message: 'Invalid email or password' });
        }
        toast({ title: "Sign in failed", description: message, variant: "destructive" });
      } else {
        toast({ title: "Sign in successful", description: "Welcome back!" });
        resetSignIn();
        const stored = localStorage.getItem('user');
        const u = stored ? JSON.parse(stored) : user;
        const isContractor = u?.role === 'contractor';
        navigate(isContractor ? "/contractor" : "/dashboard", { replace: true });
      }
    } catch (err) {
      console.error("Sign in error:", err);
      toast({
        title: "Sign in failed",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const {
    register: registerSignUp,
    handleSubmit: handleSubmitSignUp,
    formState: { errors: signUpErrors },
    reset: resetSignUp,
    watch: watchSignUp,
  } = useForm<SignUpForm>({ defaultValues: { email: "", password: "", confirmPassword: "" } });

  const onSignUp = async (data: SignUpForm) => {
    setIsLoading(true);
    try {
      const { email, password, confirmPassword } = data;
      if (password !== confirmPassword) {
        setIsLoading(false);
        return toast({
          title: "Sign up failed",
          description: "Passwords do not match",
          variant: "destructive",
        });
      }
      const { error } = await signUp(email, password);
      if (error) {
        toast({
          title: "Sign up failed",
          description: typeof error === "string" ? error : "Sign up failed",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Account created successfully",
          description: "Please verify your email to continue.",
        });
        resetSignUp();
        navigate("/verify-email", { replace: true });
      }
    } catch (err) {
      console.error("Sign up error:", err);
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
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const showVerificationMessage = user && !user.emailVerified;

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Form */}
      <div className="w-1/2 flex items-center justify-center bg-white p-8">
        <div className="max-w-md w-full">
          {/* Small top logo */}
          <div className="">
            <img
              src="/assets/images/Group.svg"
              alt="JobTrek Logo"
              className="h-[35px] w-[36px] justify-center"
            />
          </div>
          <div className="mb-6">
            <img
              src="/assets/images/Group1.svg"
              alt="JobTrek Logo1"
              className="h-[16px] w-[83px]"
            />
          </div>

          <Card className="w-full border-0 shadow-none">
            <CardHeader className="text-center">
              <CardTitle className="text-3xl font-bold">
                Welcome back!
              </CardTitle>
              <CardDescription>
                Please, enter your email & password
              </CardDescription>
            </CardHeader>

            <CardContent>
              {showVerificationMessage && (
                <div className="mb-6 p-4 border border-yellow-200 bg-yellow-50 rounded-lg">
                  <h3 className="font-semibold text-yellow-800">
                    Email Verification Required
                  </h3>
                  <p className="text-sm text-yellow-700 mt-1">
                    We've sent a verification email to{" "}
                    <strong>{user.email}</strong>. Please check your email and
                    click the verification link.
                  </p>
                </div>
              )}

              {/* Google Login */}
              <GoogleLogin
                onSuccess={async (credentialResponse) => {
                  if (credentialResponse.credential) {
                    setIsLoading(true);
                    try {
                      const { data } = await axios.post(
                        "http://localhost:3000/api/auth/google",
                        { token: credentialResponse.credential },
                        { headers: { "Content-Type": "application/json" } },
                      );

                      if (data.success) {
                        localStorage.setItem("token", data.data.token);
                        localStorage.setItem(
                          "user",
                          JSON.stringify(data.data.user),
                        );
                        toast({
                          title: "Sign in successful",
                          description: "Welcome back!",
                        });
                        window.location.href = "/dashboard";
                      } else {
                        toast({
                          title: "Sign in failed",
                          description: data.message || "Google sign in failed",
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

              {/* Tabs */}
              <Tabs defaultValue="signin" className="w-full mt-6">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="signin">Sign In</TabsTrigger>
                    <TabsTrigger value="signup">Sign Up</TabsTrigger>
                  </TabsList>

                {/* Sign In */}
                <TabsContent value="signin">
                  <form
                    onSubmit={handleSubmitSignIn(onSignIn)}
                    className="space-y-6 mt-6">
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <Input
                        {...registerSignIn("email", {
                          required: "Email is required",
                          pattern: {
                            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                            message: "Enter a valid email",
                          },
                        })}
                        type="email"
                        placeholder="you@company.com"
                      />
                      {signInErrors.email && (
                        <p className="text-xs text-destructive">
                          {signInErrors.email?.message as string}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label>Password</Label>
                      <div className="relative">
                        <Input
                          {...registerSignIn("password", {
                            required: "Password is required",
                          })}
                          type={showSignInPassword ? "text" : "password"}
                          placeholder="Enter your password"
                          className="pr-10"
                        />
                        <button
                          type="button"
                          aria-label={showSignInPassword ? "Hide password" : "Show password"}
                          onClick={() => setShowSignInPassword((v) => !v)}
                          className="absolute inset-y-0 right-0 px-3 flex items-center text-muted-foreground"
                        >
                          {showSignInPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      {signInErrors.password && (
                        <p className="text-xs text-destructive">
                          {signInErrors.password?.message as string}
                        </p>
                      )}
                    </div>

                    <div className="text-right">
                      <Button
                        type="button"
                        variant="link"
                        className="text-sm p-0"
                        onClick={() => navigate("/forgot-password")}>
                        Forgot Password?
                      </Button>
                    </div>

                    <Button
                      type="submit"
                      className="w-full"
                      disabled={isLoading}>
                      {isLoading && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Sign In
                    </Button>
                  </form>
                </TabsContent>

                {/* Sign Up */}
                <TabsContent value="signup">
                  <form
                    onSubmit={handleSubmitSignUp(onSignUp)}
                    className="space-y-6 mt-6">
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <Input
                        {...registerSignUp("email", {
                          required: "Email is required",
                          pattern: {
                            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                            message: "Enter a valid email",
                          },
                        })}
                        type="email"
                        placeholder="you@company.com"
                      />
                      {signUpErrors.email && (
                        <p className="text-xs text-destructive">
                          {signUpErrors.email?.message as string}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label>Password</Label>
                      <div className="relative">
                        <Input
                          {...registerSignUp("password", {
                            required: "Password is required",
                            minLength: {
                              value: 8,
                              message: "Minimum 8 characters",
                            },
                          })}
                          type={showSignUpPassword ? "text" : "password"}
                          placeholder="Create a password"
                          className="pr-10"
                        />
                        <button
                          type="button"
                          aria-label={showSignUpPassword ? "Hide password" : "Show password"}
                          onClick={() => setShowSignUpPassword((v) => !v)}
                          className="absolute inset-y-0 right-0 px-3 flex items-center text-muted-foreground"
                        >
                          {showSignUpPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      {signUpErrors.password && (
                        <p className="text-xs text-destructive">
                          {signUpErrors.password?.message as string}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label>Confirm Password</Label>
                      <div className="relative">
                        <Input
                          {...registerSignUp("confirmPassword", {
                            required: "Please confirm your password",
                            validate: (value) => value === watchSignUp("password") || "Passwords do not match",
                          })}
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="Re-enter your password"
                          className="pr-10"
                        />
                        <button
                          type="button"
                          aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                          onClick={() => setShowConfirmPassword((v) => !v)}
                          className="absolute inset-y-0 right-0 px-3 flex items-center text-muted-foreground"
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      {signUpErrors.confirmPassword && (
                        <p className="text-xs text-destructive">
                          {signUpErrors.confirmPassword?.message as string}
                        </p>
                      )}
                    </div>

                    <Button
                      type="submit"
                      className="w-full"
                      disabled={isLoading}>
                      {isLoading && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Create Account
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Right Side - Logo & Gradient */}
      <div className="w-1/2 bg-gradient-to-tr from-yellow-400 to-orange-500 flex items-center justify-center">
        <img
          src="/assets/images/Group1.svg"
          alt="Large Logo"
          className="max-w-lg w-full"
        />
      </div>
    </div>
  );
};

export default Auth;
