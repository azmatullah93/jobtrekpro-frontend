import React, { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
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
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedEmail, setSubmittedEmail] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    reset,
  } = useForm<ForgotPasswordForm>({
    defaultValues: { email: "" },
  });

  const email = useWatch({ control, name: "email" });

  const onSubmit = async (data: ForgotPasswordForm) => {
    setIsLoading(true);
    const { email } = data;

    try {
      const response = await axios.post("/auth/forgot-password", { email });
      setSubmittedEmail(email);
      setIsSuccess(true);
      setError(null);
      reset();
    } catch (error: any) {
      setError(
        error.response?.data?.message ||
          "Failed to send reset link. Please try again.",
      );
      setIsSuccess(false);
    } finally {
      setIsLoading(false);
    }
  };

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
                <div className="space-y-4">
                  <div className="space-y-2">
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
                      disabled={isSuccess}
                    />
                    {errors.email && (
                      <p className="text-xs text-destructive mt-1">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex justify-center pt-5">
                  <Button
                    type="submit"
                    className="w-40 h-12 bg-[#0051FE] hover:bg-[#0046d9] text-white rounded-[10px]"
                    disabled={isLoading || isSuccess}>
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : isSuccess ? (
                      <>
                        <Mail className="mr-2 h-4 w-4" />
                        Link Sent
                      </>
                    ) : (
                      "Send Reset Link"
                    )}
                  </Button>
                </div>

                <div className=" text-center">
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

                {isSuccess ? (
                  <div className="p-3 bg-[#02B25F] border  rounded-lg mt-4 flex items-start gap-3">
                    <img
                      src="/assets/images/Check.svg"
                      alt="Success"
                      className="w-10 h-10 mt-0.5 bg-white rounded-md"
                    />
                    <p className="text-white text-md">
                      We sent you an email to{" "}
                      <span className="font-semibold">{submittedEmail}</span>{" "}
                      with instructions to reset your password.
                    </p>
                  </div>
                ) : (
                  error && (
                    <div className="p-3 bg-red-500 border  rounded-lg mt-4 flex items-start gap-3">
                      <img
                        src="/assets/images/cross.png"
                        alt="Error"
                        className="w-10 h-10 mt-0.5 bg-white rounded-md"
                      />
                      <p className="text-white text-md">{error}</p>
                    </div>
                  )
                )}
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
