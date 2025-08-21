import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { Loader2 } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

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
  const [isSignUp, setIsSignUp] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      const stored = localStorage.getItem("user");
      const u = stored ? JSON.parse(stored) : user;
      const isContractor = u?.role === "contractor";
      const isVA = u?.role === "va_admin";
      navigate(isContractor ? "/contractor" : isVA ? "/va" : "/dashboard", { replace: true });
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
        if (
          typeof error === "string" &&
          error.toLowerCase().includes("email not registered")
        ) {
          setSignInError("email", {
            type: "manual",
            message: "Email not registered. Please sign up.",
          });
        } else if (
          typeof error === "string" &&
          error.toLowerCase().includes("invalid credentials")
        ) {
          setSignInError("password", {
            type: "manual",
            message: "Invalid email or password",
          });
        }
        toast({
          title: "Sign in failed",
          description: message,
          variant: "destructive",
        });
      } else {
        toast({ title: "Sign in successful", description: "Welcome back!" });
        resetSignIn();
        const stored = localStorage.getItem("user");
        const u = stored ? JSON.parse(stored) : user;
        const isContractor = u?.role === "contractor";
        const isVA = u?.role === "va_admin";
        navigate(isContractor ? "/contractor" : isVA ? "/va" : "/dashboard", { replace: true });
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
    formState: { errors: signUpErrors, isValid },
    reset: resetSignUp,
  } = useForm<SignUpForm>({
    defaultValues: { email: "", password: "", confirmPassword: "" },
    mode: "onChange",
  });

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
    <div className="min-h-screen flex h-screen overflow-hidden">
      {/* Left Side - Form */}
      <div className="w-[60%] bg-white flex items-center justify-center p-12 overflow-hidden">
        <div className="max-w-md w-full overflow-y-visible">
          {/* Small top logo */}
          <div className="mb-[8px] flex justify-center">
            <img
              src="/assets/images/Group.svg"
              alt="JobTrek Logo"
              className="h-[35px] w-[36px] block"
            />
          </div>
          <div className=" flex justify-center">
            <img
              src="/assets/images/Group1.svg"
              alt="JobTrek Logo1"
              className="h-[16px] w-[83px]"
            />
          </div>

          <Card className="w-full border-0 shadow-none">
            <CardHeader className="text-center">
              <CardTitle className="w-full text-center text-black text-5xl font-bold  leading-[63px] whitespace-nowrap">
                {isSignUp ? "Register Your Agency" : "Welcome back!"}
              </CardTitle>
              <CardDescription className="self-stretch text-center justify-start text-black text-lg font-normal ">
                {isSignUp
                  ? "Create your account to manage your team & jobs."
                  : "Please, enter your email & password"}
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

              {/* Form Container */}
              <div className="w-full mt-6">
                {/* Google Login */}
                <GoogleLogin
                  text={isSignUp ? "signup_with" : "signin_with"}
                  onSuccess={async (credentialResponse) => {
                    if (credentialResponse.credential) {
                      setIsLoading(true);
                      try {
                        const { data } = await axios.post(
                          // `${import.meta.env.VITE_API_BASE_URL}/api/auth/google`,
                          `http://ec2-34-222-130-119.us-west-2.compute.amazonaws.com/api/auth/google`,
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
                            description:
                              data.message || "Google sign in failed",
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

                {/* Sign In Form */}
                {!isSignUp && (
                  <form
                    onSubmit={handleSubmitSignIn(onSignIn)}
                    className="space-y-4 mt-4">
                    <div className="space-y-2 pb-2">
                      {/* <Label>Email</Label> */}
                      <Input
                        {...registerSignIn("email", {
                          required: "Email is required",
                          pattern: {
                            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                            message: "Enter a valid email",
                          },
                        })}
                        type="email"
                        placeholder="Email Address"
                        className="self-stretch h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] font-normal inline-flex justify-start items-center gap-14"
                      />
                      {signInErrors.email && (
                        <p className="text-xs text-destructive">
                          {signInErrors.email?.message as string}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2 ">
                      {/* <Label>Password</Label> */}
                      <Input
                        {...registerSignIn("password", {
                          required: "Password is required",
                        })}
                        type="password"
                        placeholder="Password"
                        className="self-stretch h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] font-normal inline-flex justify-start items-center gap-14"
                      />
                      {signInErrors.password && (
                        <p className="text-xs text-destructive">
                          {signInErrors.password?.message as string}
                        </p>
                      )}
                    </div>

                    {/* <div className="text-right">
                      <Button
                        type="button"
                        variant="link"
                        className="justify-center text-blue-600 text-base font-semibold font-['Hellix']"
                        onClick={() => navigate("/forgot-password")}>
                        Forgot Password?
                      </Button>
                    </div> */}

                    <div className="w-full inline-flex justify-between items-center ">
                      <div className="flex justify-start items-center gap-2.5">
                        <Checkbox className="rounded-[4px] border-2" />
                        <div className="justify-center text-[#6B7280] text-base font-medium ">
                          Remember me
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="link"
                        onClick={() => navigate("/forgot-password")}
                        className="justify-center text-blue-600 text-base font-semibold ">
                        Forget Password
                      </Button>
                    </div>

                    {/* <Button type="submit" className="" disabled={isLoading}>
                      {isLoading && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Login In
                    </Button> */}

                    <div className=" flex flex-col justify-start items-center gap-2 w-full">
                      <div className="w-36 h-12 relative">
                        <Button
                          type="submit"
                          disabled={isLoading}
                          className="absolute text-center text-white text-base font-bold w-36 h-12 rounded-[10px]">
                          {isLoading && (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          )}
                          Login
                        </Button>
                      </div>

                      <div className="self-stretch text-center justify-start pt-4">
                        <span className="text-[#000000] text-base font-medium text-[16px]">
                          Don't have an account?{" "}
                        </span>
                        <span
                          className="text-[#0051FE] text-base text-[16px] font-bold cursor-pointer"
                          onClick={() => setIsSignUp(true)}>
                          Signup
                        </span>
                      </div>

                      <div className="relative w-full my-4">
                        <div className="absolute inset-0 flex items-center">
                          <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center ">
                          <span className="bg-background px-2 text-[#808080] text-[14px]">
                            Or
                          </span>
                        </div>
                      </div>

                      <div className="w-full flex justify-center mb-4">
                        <button
                          onClick={() => {
                            // Trigger Google login
                            const googleButton = document.querySelector(
                              'div[role="button"][aria-label*="Google"]',
                            ) as HTMLElement;
                            if (googleButton) {
                              googleButton.click();
                            }
                          }}
                          className="w-[534px] h-[45px] border-[1px] border-[#686D76] rounded-[10px] flex items-center justify-center gap-1 bg-white hover:bg-gray-50 transition-colors">
                          <img
                            src="https://www.google.com/favicon.ico"
                            alt="Google"
                            className="w-5 h-5"
                          />
                          <span className="text-[#000000] font-semibold text-[16px]">
                            Google
                          </span>
                        </button>
                        <div className="hidden">
                          <GoogleLogin
                            type="icon"
                            text="signin_with"
                            onSuccess={async (credentialResponse) => {
                              if (credentialResponse.credential) {
                                setIsLoading(true);
                                try {
                                  const { data } = await axios.post(
                                    "http://localhost:3000/api/auth/google",
                                    { token: credentialResponse.credential },
                                    {
                                      headers: {
                                        "Content-Type": "application/json",
                                      },
                                    },
                                  );

                                  if (data.success) {
                                    localStorage.setItem(
                                      "token",
                                      data.data.token,
                                    );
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
                                      description:
                                        data.message || "Google sign in failed",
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
                        </div>
                      </div>
                    </div>
                  </form>
                )}

                {/* Sign Up Form */}
                {isSignUp && (
                  <form
                    onSubmit={handleSubmitSignUp(onSignUp)}
                    className="space-y-3 mt-6">
                    <div className="space-y-2 pb-2">
                      <Input
                        {...registerSignUp("email", {
                          required: "Email is required",
                          pattern: {
                            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                            message: "Enter a valid email",
                          },
                        })}
                        type="email"
                        placeholder="Email Address"
                        className="self-stretch h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] font-normal inline-flex justify-start items-center gap-14"
                      />
                      {signUpErrors.email && (
                        <p className="text-xs text-destructive">
                          {signUpErrors.email?.message as string}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2 pb-2">
                      <Input
                        {...registerSignUp("password", {
                          required: "Password is required",
                          minLength: {
                            value: 8,
                            message: "Minimum 8 characters",
                          },
                        })}
                        type="password"
                        placeholder="Create a password"
                        className="self-stretch h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] font-normal inline-flex justify-start items-center gap-14"
                      />
                      {signUpErrors.password && (
                        <p className="text-xs text-destructive">
                          {signUpErrors.password?.message as string}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Input
                        {...registerSignUp("confirmPassword", {
                          required: "Please confirm your password",
                          validate: (value, formValues) => {
                            return (
                              value === formValues.password ||
                              "Passwords do not match"
                            );
                          },
                        })}
                        type="password"
                        placeholder="Confirm your password"
                        className="self-stretch h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] font-normal inline-flex justify-start items-center gap-14"
                      />
                      {signUpErrors.confirmPassword && (
                        <p className="text-xs text-destructive">
                          {signUpErrors.confirmPassword.message}
                        </p>
                      )}
                    </div>
                    <div className="w-full inline-flex justify-between items-center ">
                      <div className="flex justify-start items-center gap-2.5">
                        <Checkbox className="rounded-[4px] border-2" required />
                        <div className="justify-center text-[#6B7280] text-base font-medium ">
                          I Agree to the Terms & Conditions
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col justify-start items-center gap-2 w-full">
                      <div className="w-36 h-12 relative">
                        <Button
                          type="submit"
                          disabled={isLoading}
                          className="absolute text-center text-white text-base font-bold w-36 h-12 rounded-[10px]">
                          {isLoading && (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          )}
                          Create Account
                        </Button>
                      </div>

                      {/* <div className="w-36 h-12 relative">
                        <Button
                          type="submit"
                          disabled={isLoading}
                          className="absolute text-center text-white text-base font-bold w-36 h-12 rounded-[10px]">
                          {isLoading && (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          )}
                          Login
                        </Button>
                      </div> */}

                      <div className="self-stretch text-center justify-start pt-4">
                        <span className="text-black text-base font-normal">
                          Already have an account?{" "}
                        </span>
                        <span
                          className="text-blue-600 text-base font-bold cursor-pointer hover:underline"
                          onClick={() => setIsSignUp(false)}>
                          Login
                        </span>
                      </div>

                      <div className="relative w-full my-4">
                        <div className="absolute inset-0 flex items-center">
                          <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center">
                          <span className="bg-background px-2 text-[#808080] text-[14px]">
                            Or
                          </span>
                        </div>
                      </div>

                      <div className="w-full flex justify-center mb-4">
                        <button
                          onClick={() => {
                            // Trigger Google login
                            const googleButton = document.querySelector(
                              'div[role="button"][aria-label*="Google"]',
                            ) as HTMLElement;
                            if (googleButton) {
                              googleButton.click();
                            }
                          }}
                          className="w-[534px] h-[45px] border-[1px] border-[#686D76] rounded-[10px] flex items-center justify-center gap-1 bg-white hover:bg-gray-50 transition-colors">
                          <img
                            src="https://www.google.com/favicon.ico"
                            alt="Google"
                            className="w-5 h-5"
                          />
                          <span className="text-[#000000] font-semibold text-[16px]">
                            Google
                          </span>
                        </button>
                        <div className="hidden">
                          <GoogleLogin
                            type="icon"
                            text="signup_with"
                            onSuccess={async (credentialResponse) => {
                              if (credentialResponse.credential) {
                                setIsLoading(true);
                                try {
                                  const { data } = await axios.post(
                                    "http://localhost:3000/api/auth/google",
                                    { token: credentialResponse.credential },
                                    {
                                      headers: {
                                        "Content-Type": "application/json",
                                      },
                                    },
                                  );

                                  if (data.success) {
                                    localStorage.setItem(
                                      "token",
                                      data.data.token,
                                    );
                                    localStorage.setItem(
                                      "user",
                                      JSON.stringify(data.data.user),
                                    );
                                    toast({
                                      title: "Sign up successful",
                                      description: "Welcome to JobTrek!",
                                    });
                                    window.location.href = "/dashboard";
                                  } else {
                                    toast({
                                      title: "Sign up failed",
                                      description:
                                        data.message || "Google sign up failed",
                                      variant: "destructive",
                                    });
                                  }
                                } catch (error) {
                                  console.error("Google auth error:", error);
                                  toast({
                                    title: "Sign up failed",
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
                                title: "Sign up failed",
                                description: "Google sign up failed",
                                variant: "destructive",
                              });
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </form>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Right Side - Logo */}
      <div className="w-[40%] flex items-center justify-end overflow-hidden">
        <img
          src="/assets/images/SAVE.png"
          alt="Large Logo"
          className="h-full w-auto object-cover"
        />
      </div>
    </div>
  );
};

export default Auth;
