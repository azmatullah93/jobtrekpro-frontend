import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2, ArrowLeft } from "lucide-react";
import axios from "@/lib/axios";
import { ChevronLeft } from "lucide-react";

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
  const [userEmail, setUserEmail] = useState<string>("");

  const token = searchParams.get("token");

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<ResetPasswordForm>({
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  const newPassword = watch("newPassword");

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
      const response = await axios.post("/auth/new-password", {
        token,
        newPassword,
      });

      // Get the user email from the response
      const userEmail = response.data.data?.email || "";
      setUserEmail(userEmail);

      if (!userEmail) {
        toast({
          title: "Auto-login failed",
          description:
            "Password reset successful, but could not retrieve user email. Please sign in manually.",
          variant: "destructive",
        });
        setPasswordReset(true);
        return;
      }

      toast({
        title: "Password reset successful",
        description:
          "Your password has been reset successfully. Logging you in...",
      });

      // Automatically sign in the user with their new password
      const { error } = await signIn(userEmail, newPassword);

      if (error) {
        toast({
          title: "Auto-login failed",
          description:
            "Password reset successful, but auto-login failed. Please sign in manually.",
          variant: "destructive",
        });
        setPasswordReset(true);
      } else {
        toast({
          title: "Welcome back!",
          description:
            "You have been successfully logged in with your new password.",
        });
        // Redirect based on role
        const stored = localStorage.getItem("user");
        const u = stored ? JSON.parse(stored) : null;
        const isContractor = u?.role === "contractor";
        const isVA = u?.role === "va_admin";
        navigate(isContractor ? "/contractor" : isVA ? "/dashboard/va" : "/dashboard");
      }
    } catch (error: any) {
      toast({
        title: "Reset failed",
        description:
          error.response?.data?.message ||
          "Failed to reset password. The link may be expired or invalid.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return (
      <div
        className="min-h-screen w-full flex bg-white"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
        <style>{`
            .overflow-y-auto::-webkit-scrollbar { width: 0 !important; background: transparent; }
          `}</style>
        {/* Left Side - Message */}
        <div className="w-[60%] bg-white flex items-center justify-center p-12 overflow-y-auto">
          <div className="max-w-md w-full">
            {/* Small top logo */}
            <div className="mb-2 flex justify-center">
              <img
                src="/assets/images/Group.svg"
                alt="JobTrek Logo"
                className="h-[35px] w-[36px] block"
              />
            </div>
            {/* Wordmark (optional, matches other pages) */}
            <div className="mb-6 flex justify-center">
              <img
                src="/assets/images/Group1.svg"
                alt="JobTrek"
                className="h-[18px] w-auto"
              />
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-center text-red-600 mb-2">
              Invalid Reset Link
            </h1>
            <p className="text-center text-gray-600 mb-6">
              This password reset link is invalid or has expired. Please request
              a new one from the login page.
            </p>
            <Button
              onClick={() => navigate("/auth")}
              className="w-full h-12 rounded-[10px] font-bold">
              <ArrowLeft className="mr-2 h-4 w-4" /> Return to Login
            </Button>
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
  }

  if (passwordReset) {
    return (
      <div className="min-h-screen w-full flex bg-white">
        {/* Left Side - Success */}
        <div className="w-[60%] bg-white flex items-center justify-center p-12 overflow-y-auto">
          <div className="max-w-md w-full">
            <div className="mb-2 flex justify-center">
              <img
                src="/assets/images/Group.svg"
                alt="JobTrek Logo"
                className="h-[35px] w-[36px] block"
              />
            </div>
            <div className="mb-6 flex justify-center">
              <img
                src="/assets/images/Group1.svg"
                alt="JobTrek"
                className="h-[18px] w-auto"
              />
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-center text-green-600 mb-2">
              Password Reset Successful
            </h1>
            <p className="text-center text-gray-600 mb-6">
              Your password has been reset. You can now sign in with your new
              password.
            </p>
            <Button
              onClick={() => navigate("/auth")}
              className="w-full h-12 rounded-[10px] font-bold">
              Go to Sign In
            </Button>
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
  }

  return (
    <div className="min-h-screen w-full flex bg-white">
      {/* Left Side - Form (60%) */}
      <div className="w-[60%] bg-white flex items-center justify-center p-12 overflow-y-auto">
        <div className="max-w-md w-full">
          {/* Small top logo */}
          <div className="mb-2 flex justify-center">
            <img
              src="/assets/images/Group.svg"
              alt="JobTrek Logo"
              className="h-[35px] w-[36px] block"
            />
          </div>
          {/* Wordmark */}
          <div className="mb-6 flex justify-center">
            <img
              src="/assets/images/Group1.svg"
              alt="JobTrek"
              className="h-[18px] w-auto"
            />
          </div>

          <h1 className="text-[45px] md:text-5xl font-bold text-center text-black mb-8">
            Choose a New Password?
          </h1>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-5">
            <div className="space-y-2 pb-1">
              <Input
                id="newPassword"
                {...register("newPassword", {
                  required: "New password is required",
                  minLength: {
                    value: 8,
                    message: "Password must be at least 8 characters",
                  },
                })}
                type="password"
                placeholder="Password"
                aria-invalid={!!errors.newPassword}
                className="self-stretch h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] font-normal inline-flex justify-start items-center gap-14"
              />
              {errors.newPassword && (
                <p className="text-xs text-destructive mt-1">
                  {errors.newPassword.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Input
                id="confirmPassword"
                {...register("confirmPassword", {
                  required: "Please confirm your password",
                  validate: (value) =>
                    value === newPassword || "Passwords do not match",
                })}
                type="password"
                placeholder="Confirm Password"
                aria-invalid={!!errors.confirmPassword}
                className="self-stretch h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] font-normal inline-flex justify-start items-center gap-14"
              />
              {errors.confirmPassword && (
                <p className="text-xs text-destructive mt-1">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-4 items-center justify-center">
              <Button
                type="submit"
                className="w-[167px] h-[50px] rounded-[10px] font-bold"
                disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Submit Password
              </Button>
              <a
                onClick={() => navigate("/auth")}
                className="text-[#0051FE] text-base font-bold  cursor-pointer flex items-center justify-center">
                <ChevronLeft className="mr-1" />
                Return to Login
              </a>
            </div>
          </form>
        </div>
      </div>

      {/* Right Side - Logo (40%) */}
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

export default ResetPassword;
