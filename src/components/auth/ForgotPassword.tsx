import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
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
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft, Mail } from "lucide-react";
import axios from "@/lib/axios";

type ForgotPasswordForm = {
  email: string;
};

const ForgotPassword: React.FC = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ForgotPasswordForm>({
    defaultValues: { email: "" },
  });

  const onSubmit = async (data: ForgotPasswordForm) => {
    setIsLoading(true);
    const { email } = data;

    try {
      const response = await axios.post("/auth/forgot-password", { email });

      toast({
        title: "Reset link sent",
        description:
          response.data?.message || "Password reset link sent successfully.",
      });

      setEmailSent(true);
      reset();
    } catch (error: any) {
      toast({
        title: "Error",
        description:
          error.response?.data?.message || "Failed to send reset link.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (emailSent) {
    return (
      <div className="min-h-screen flex h-screen overflow-hidden">
        {/* Left Side - Form */}
        <div className="w-1/2 bg-white flex items-center justify-center p-12 overflow-y-auto">
          <div className="max-w-md w-full">
            {/* Logo */}
            <div className="mb-8 flex flex-col items-center">
              <img
                src="/assets/images/Group.svg"
                alt="JobTrek Logo"
                className="h-[35px] w-[36px] block mb-2"
              />
              <img
                src="/assets/images/Group1.svg"
                alt="JobTrek"
                className="h-[16px] w-[83px]"
              />
            </div>

            <Card className="w-full border-0 shadow-none">
              <CardHeader className="text-center">
                <CardTitle className="w-full text-center text-black text-5xl font-bold font-['Hellix'] leading-[63px] mb-4">
                  Check Your Email
                </CardTitle>
                <CardDescription className="self-stretch text-center text-black text-lg font-normal font-['Hellix']">
                  We've sent a password reset link to your email address
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                <p className="text-center text-gray-600">
                  If you don't see the email, check your spam folder. The link
                  will expire in 1 hour.
                </p>

                <Button
                  onClick={() => navigate("/auth")}
                  variant="outline"
                  className="w-full h-12 rounded-[10px]">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Sign In
                </Button>

                <Button
                  onClick={() => setEmailSent(false)}
                  className="w-full h-12 bg-[#0051FE] hover:bg-[#0046d9] text-white rounded-[10px]">
                  Send Another Link
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Right Side - Logo */}
        <div className="w-1/2 bg-[#0051FE] flex items-center justify-center overflow-hidden">
          <img
            src="/assets/images/right-logo.png"
            alt="Large Logo"
            className="h-full w-auto object-cover"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex h-screen overflow-hidden">
      {/* Left Side - Form */}
      <div className="w-[60%] bg-white flex items-center justify-center p-12 overflow-y-auto">
        <div className="max-w-md w-full">
          {/* Logo */}
          <div className="mb-8 flex flex-col items-center">
            <img
              src="/assets/images/Group.svg"
              alt="JobTrek Logo"
              className="h-[35px] w-[36px] block mb-2"
            />
            <img
              src="/assets/images/Group1.svg"
              alt="JobTrek"
              className="h-[16px] w-[83px]"
            />
          </div>

          <Card className="w-full border-0 shadow-none">
            <CardHeader className="text-center">
              <CardTitle className="self-stretch text-center justify-start text-black text-5xl font-bold font-['Hellix'] leading-[63px]">
                Forgot Password?
              </CardTitle>
              <CardDescription className="self-stretch text-center justify-start text-black text-lg font-normal font-['Hellix']">
                It’s Okay! Enter your account’s email and we’ll send you a link
                to reset your password.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-2">
                  {/* <Label
                    htmlFor="email"
                    className="text-sm font-medium text-gray-700">
                    Email
                  </Label> */}
                  <Input
                    id="email"
                    {...register("email", {
                      required: "Email is required",
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: "Enter a valid email",
                      },
                    })}
                    type="email"
                    placeholder="Email Address"
                    className="self-stretch h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] outline-zinc-500 inline-flex justify-start items-center gap-14"
                    aria-invalid={!!errors.email}
                  />
                  {errors.email && (
                    <p className="text-xs text-destructive mt-1">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div className="flex justify-center">
                  <Button
                    type="submit"
                    className="w-40 h-12 bg-[#0051FE] hover:bg-[#0046d9] text-white rounded-[10px]"
                    disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      "Send Reset Link"
                    )}
                  </Button>
                </div>

                <div className="pt-4 text-center">
                  <a
                    onClick={() => navigate("/auth")}
                    className="text-[#0051FE] text-base font-bold font-['Hellix'] cursor-pointer flex items-center justify-center">
                    <img
                      src="/assets/images/Expand_down.svg"
                      alt=""
                      className="mr-1"
                    />
                    Return to Login
                  </a>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Right Side - Logo */}
      <div className="w-[40%] flex items-center justify-end overflow-hidden">
        <img
          src="/assets/images/SAVE.jpg"
          alt="Large Logo"
          className="h-full w-auto object-contain"
        />
      </div>
    </div>
  );
};

export default ForgotPassword;
