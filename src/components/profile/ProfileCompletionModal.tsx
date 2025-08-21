import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import axios from "@/lib/axios";
import { AlertCircle, Loader2, Upload, X } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Textarea } from "../ui/textarea";

interface ProfileCompletionData {
  firstName: string;
  lastName: string;
  businessName: string;
  companySize: string;
  website?: string;
  businessAddress?: string;
  businessEmail?: string;
  businessPhone?: string;
  businessDescription?: string;
  industry: string;
  licenseNumber?: string;
  taxId?: string;
  logoUrl?: string;
  mobileNumber?: string;
}

interface ProfileCompletionModalProps {
  open: boolean;
  onComplete: () => void;
  missingFields: string[];
  currentProfile: {
    firstName?: string;
    lastName?: string;
    businessName?: string;
    company_size?: string;
    website?: string;
    [key: string]: unknown;
  };
}

const COMPANY_SIZES = [
  { value: "Owner Operator", label: "Owner Operator" },
  { value: "2 - 5 employees", label: "2 - 5 employees" },
  { value: "6 - 10 employees", label: "6 - 10 employees" },
  { value: "11+ employess", label: "11+ employees" },
];

const INDUSTRIES = [
  { value: "Air Duct Cleaning", label: "Air Duct Cleaning" },
  { value: "Appliances", label: "Appliances" },
  { value: "Automotive", label: "Automotive" },
  { value: "Carpet Cleaning", label: "Carpet Cleaning" },
  { value: "Electrical", label: "Electrical" },
  { value: "Garage", label: "Garage" },
  { value: "General Contractor", label: "General Contractor" },
  { value: "Handyman", label: "Handyman" },
  { value: "Heating & Air Conditioning", label: "Heating & Air Conditioning" },
  { value: "Home Cleaning", label: "Home Cleaning" },
  { value: "Landscaping & Lawn", label: "Landscaping & Lawn" },
  { value: "Pest Control", label: "Pest Control" },
  { value: "Plumbing", label: "Plumbing" },
  { value: "Window & Exterior Cleaning", label: "Window & Exterior Cleaning" },
  { value: "Other", label: "Other" },
];

const ProfileCompletionModal: React.FC<ProfileCompletionModalProps> = ({
  open,
  onComplete,
  missingFields,
  currentProfile,
}) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [businessLogoPreview, setBusinessLogoPreview] = useState<string | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const steps = ["Business Information", "Personal Information"];

  const {
    register,
    handleSubmit,
    control,
    trigger,
    formState: { errors },
  } = useForm<ProfileCompletionData>({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      firstName: (currentProfile?.firstName as string) || "",
      lastName: (currentProfile?.lastName as string) || "",
      businessName: (currentProfile?.businessName as string) || "",
      companySize: (currentProfile?.company_size as string) || undefined,
      website: (currentProfile?.website as string) || "",
      industry: (currentProfile?.industry as string) || undefined,
      mobileNumber: "",
    },
  });

  const { user } = useAuth();

  useEffect(() => {
    if (open && user?.picture && !avatarPreview) {
      setAvatarPreview(user.picture);
    }
  }, [open, user, avatarPreview]);

  const onSubmit = async (data: ProfileCompletionData) => {
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("No authentication token found");
      }

      const emptyToNull = (value: string | undefined) => {
        return value === "" ? null : value || null;
      };

      const response = await axios.put(
        "/profile/",
        {
          first_name: data.firstName,
          last_name: data.lastName,
          full_name: `${data.firstName} ${data.lastName}`,
          business_name: data.businessName,
          company_size: data.companySize,
          website: emptyToNull(data.website),
          business_address: emptyToNull(data.businessAddress),
          business_email: emptyToNull(data.businessEmail),
          business_phone: emptyToNull(data.businessPhone),
          business_description: emptyToNull(data.businessDescription),
          industry: data.industry,
          license_number: emptyToNull(data.licenseNumber),
          tax_id: emptyToNull(data.taxId),
          mobile_number: emptyToNull(data.mobileNumber),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (response.data.success) {
        toast({
          title: "Profile Updated",
          description: "Your profile has been completed successfully!",
          variant: "default",
        });
        onComplete();
      }
    } catch (error: unknown) {
      console.error("Profile update error:", error);
      const axiosErr = error as { response?: { data?: { message?: string } } };
      const errorMessage =
        axiosErr?.response?.data?.message || "Failed to update profile";
      toast({
        title: "Update Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBusinessLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setIsUploadingLogo(true);
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No authentication token found");
      const formData = new FormData();
      formData.append("logo", file);
      await axios.post("/profile/upload-logo", formData, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" },
      });
      const reader = new FileReader();
      reader.onloadend = () => setBusinessLogoPreview(reader.result as string);
      reader.readAsDataURL(file);
      toast({ title: "Logo uploaded", description: "Business logo updated successfully." });
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      toast({ title: "Upload failed", description: axiosErr?.response?.data?.message || "Failed to upload logo", variant: "destructive" });
    } finally {
      setIsUploadingLogo(false);
    }
  };

  const handleRemoveBusinessLogo = () => {
    setBusinessLogoPreview(null);
    const fileInput = document.getElementById(
      "business-logo-upload",
    ) as HTMLInputElement;
    if (fileInput) fileInput.value = "";
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setIsUploadingAvatar(true);
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No authentication token found");
      const formData = new FormData();
      formData.append("avatar", file);
      await axios.post("/profile/upload-avatar", formData, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" },
      });
      const reader = new FileReader();
      reader.onloadend = () => setAvatarPreview(reader.result as string);
      reader.readAsDataURL(file);
      toast({ title: "Avatar uploaded", description: "Personal photo updated successfully." });
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      toast({ title: "Upload failed", description: axiosErr?.response?.data?.message || "Failed to upload avatar", variant: "destructive" });
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = () => {
    setAvatarPreview(null);
    const fileInput = document.getElementById(
      "avatar-upload",
    ) as HTMLInputElement;
    if (fileInput) fileInput.value = "";
  };

  const isFieldMissing = (fieldName: string) => {
    const fieldMapping: Record<string, string> = {
      firstName: "first_name",
      lastName: "last_name",
      businessName: "business_name",
      businessEmail: "business_email",
      businessPhone: "business_phone",
      companySize: "company_size",
      industry: "industry",
    };

    return missingFields.includes(fieldMapping[fieldName]);
  };

  return (
    <Dialog open={open} onOpenChange={() => { }}>
      <DialogContent className="w-screen h-screen max-w-none max-h-none rounded-none p-0 overflow-hidden">
        <div className="flex h-full min-h-0 bg-white">
          <div className="w-full lg:w-[60%] flex flex-col min-h-0">
            <DialogHeader className="px-12 pt-8">
              <div className="max-w-md w-full mx-auto">
                <div className="mb-2 flex justify-center">
                  <img
                    src="/assets/images/Group.svg"
                    alt="JobTrek Logo"
                    className="h-[35px] w-[36px] block"
                  />
                </div>
                <div className="flex justify-center mb-8">
                  <img
                    src="/assets/images/Group1.svg"
                    alt="JobTrek Logo1"
                    className="h-[16px] w-[83px]"
                  />
                </div>
                <div className="flex items-center gap-2 mb-6 justify-center pb-6">
                  <h2 className="text-2xl font-bold text-black">
                    Onboarding Form
                  </h2>
                </div>
                <div className="flex items-center gap-2 mb-2 justify-center">
                  <DialogTitle className="text-xl font-bold text-black">
                    {steps[currentStep]}
                  </DialogTitle>
                  <DialogDescription className="sr-only">
                    Complete the onboarding steps
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto px-12 pb-8">
              <div className="max-w-md w-full mx-auto">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  {currentStep === 0 && (
                    <>
                      <div className="space-y-2 pb-2">
                        <Label htmlFor="business-logo-upload">Company Logo</Label>
                        <div className="flex items-center gap-4">
                          <div className="relative">
                            <label
                              htmlFor="business-logo-upload"
                              className="flex flex-col items-center justify-center w-24 h-24 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                              {isUploadingLogo ? (
                                <div className="flex flex-col items-center justify-center w-full h-full">
                                  <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
                                  <span className="text-xs text-gray-500 mt-1">Uploading...</span>
                                </div>
                              ) : businessLogoPreview ? (
                                <img src={businessLogoPreview} alt="Logo preview" className="w-full h-full object-cover rounded-lg" />
                              ) : (
                                <div className="flex flex-col items-center p-2 text-center">
                                  <Upload className="w-6 h-6 text-gray-400" />
                                  <span className="text-xs text-gray-500 mt-1">Upload</span>
                                </div>
                              )}
                              <input
                                id="business-logo-upload"
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleBusinessLogoChange}
                              />
                            </label>
                            {businessLogoPreview && (
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    const token = localStorage.getItem("token");
                                    if (!token) throw new Error("No authentication token found");
                                    await axios.delete("/profile/logo", { headers: { Authorization: `Bearer ${token}` } });
                                    setBusinessLogoPreview(null);
                                    toast({ title: "Logo removed", description: "Business logo removed." });
                                  } catch (err: unknown) {
                                    const axiosErr = err as { response?: { data?: { message?: string } } };
                                    toast({ title: "Remove failed", description: axiosErr?.response?.data?.message || "Failed to remove logo", variant: "destructive" });
                                  }
                                }}
                                className="absolute top-0 right-0 -mt-2 -mr-2 bg-red-500 text-white rounded-full p-1 shadow-lg hover:bg-red-600 transition-colors"
                                aria-label="Remove logo"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                          <div className="text-sm text-gray-500">
                            <p>Recommended size: 200x200px</p>
                            <p>Max file size: 5MB</p>
                          </div>
                        </div>
                        {errors.logoUrl && (
                          <p className="text-sm text-red-500 flex items-center gap-1">
                            <AlertCircle className="w-4 h-4" />
                            {errors.logoUrl.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2 pb-2">
                        <Input
                          id="businessName"
                          {...register("businessName", {
                            required: "Business name is required",
                          })}
                          placeholder="Business Name"
                          className="self-stretch h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] inline-flex justify-start items-center gap-14"
                        />
                        {errors.businessName && (
                          <p className="text-sm text-red-500">
                            {errors.businessName.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2 pb-2">
                        <Input
                          id="businessEmail"
                          {...register("businessEmail", {
                            required: "Business email is required",
                            pattern: {
                              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                              message: "Invalid email address",
                            },
                          })}
                          placeholder="Email Address"
                          className="self-stretch h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] inline-flex justify-start items-center gap-14"
                        />
                        {errors.businessEmail && (
                          <p className="text-sm text-red-500">
                            {errors.businessEmail.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2 pb-2">
                        <Controller
                          name="companySize"
                          control={control}
                          defaultValue={undefined}
                          rules={{
                            required: "Company size is required",
                            validate: (v) =>
                              (typeof v === "string" && v.trim().length > 0) ||
                              "Company size is required",
                          }}
                          render={({ field }) => (
                            <Select value={field.value || undefined} onValueChange={(v) => field.onChange(v)}>
                              <SelectTrigger
                                className={`w-full h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] flex justify-between items-center relative ${errors.companySize ? "outline-red-500" : ""}`}
                                aria-invalid={Boolean(errors.companySize)}>
                                <SelectValue placeholder="Select company size" className="w-full" />
                              </SelectTrigger>
                              <SelectContent position="popper">
                                {COMPANY_SIZES.map((size) => (
                                  <SelectItem key={size.value} value={size.value}>
                                    {size.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                        />
                        {errors.companySize && (
                          <p className="text-sm text-red-500">
                            {errors.companySize.message}
                          </p>
                        )}
                      </div>
                      <div className="space-y-2 pb-2">
                        <Controller
                          name="industry"
                          control={control}
                          defaultValue={undefined}
                          rules={{
                            required: "Industry is required",
                            validate: (v) =>
                              (typeof v === "string" && v.trim().length > 0) ||
                              "Industry is required",
                          }}
                          render={({ field }) => (
                            <Select value={field.value || undefined} onValueChange={(v) => field.onChange(v)}>
                              <SelectTrigger
                                className={`w-full h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] flex justify-between items-center relative ${errors.industry ? "outline-red-500" : ""}`}
                                aria-invalid={Boolean(errors.industry)}>
                                <SelectValue placeholder="Select industry type" className="w-full" />
                              </SelectTrigger>
                              <SelectContent position="popper">
                                {INDUSTRIES.map((industry) => (
                                  <SelectItem key={industry.value} value={industry.value}>
                                    {industry.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                        />
                        {errors.industry && (
                          <p className="text-sm text-red-500">
                            {errors.industry.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2 pb-2">
                        <Input
                          id="businessPhone"
                          {...register("businessPhone", {
                            required: "Business phone is required",
                          })}
                          placeholder="Business Phone"
                          className="self-stretch h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] inline-flex justify-start items-center gap-14"
                        />
                        {errors.businessPhone && (
                          <p className="text-sm text-red-500">
                            {errors.businessPhone.message as string}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2 pb-2">
                        <Input
                          id="businessAddress"
                          {...register("businessAddress")}
                          placeholder="Business Address"
                          className="self-stretch h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] inline-flex justify-start items-center gap-14"
                        />
                        {errors.businessAddress && (
                          <p className="text-sm text-red-500">
                            {errors.businessAddress.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2 pb-2">
                        <Textarea
                          id="businessDescription"
                          {...register("businessDescription")}
                          placeholder="Business Description"
                          className="self-stretch h-24 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] inline-flex justify-start items-start gap-14"
                        />
                        {errors.businessDescription && (
                          <p className="text-sm text-red-500">
                            {errors.businessDescription.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2 pb-2">
                        <Input
                          id="website"
                          {...register("website")}
                          placeholder="Your Website Url"
                          className="self-stretch h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] inline-flex justify-start items-center gap-14"
                        />
                        {errors.website && (
                          <p className="text-sm text-red-500">
                            {errors.website.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2 pb-2">
                        <Input
                          id="licenseNumber"
                          {...register("licenseNumber")}
                          placeholder="License Number"
                          className="self-stretch h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] inline-flex justify-start items-center gap-14"
                        />
                        {errors.licenseNumber && (
                          <p className="text-sm text-red-500">
                            {errors.licenseNumber.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2 pb-2">
                        <Input
                          id="taxId"
                          {...register("taxId")}
                          placeholder="Tax ID/EIN"
                          className="self-stretch h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] inline-flex justify-start items-center gap-14"
                        />
                        {errors.taxId && (
                          <p className="text-sm text-red-500">
                            {errors.taxId.message}
                          </p>
                        )}
                      </div>
                    </>
                  )}

                  {currentStep === 1 && (
                    <>
                      <div className="space-y-2 pb-2">
                        <Label htmlFor="avatar-upload">Profile Photo</Label>
                        <div className="flex items-center gap-4">
                          <div className="relative">
                            <label
                              htmlFor="avatar-upload"
                              className="flex flex-col items-center justify-center w-24 h-24 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                              {isUploadingAvatar ? (
                                <div className="flex flex-col items-center justify-center w-full h-full">
                                  <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
                                  <span className="text-xs text-gray-500 mt-1">Uploading...</span>
                                </div>
                              ) : avatarPreview ? (
                                <img src={avatarPreview} alt="Logo preview" className="w-full h-full object-cover rounded-lg" />
                              ) : (
                                <div className="flex flex-col items-center p-2 text-center">
                                  <Upload className="w-6 h-6 text-gray-400" />
                                  <span className="text-xs text-gray-500 mt-1">Upload</span>
                                </div>
                              )}
                              <input
                                id="avatar-upload"
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleAvatarChange}
                              />
                            </label>
                            {avatarPreview && (
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    const token = localStorage.getItem("token");
                                    if (!token) throw new Error("No authentication token found");
                                    await axios.delete("/profile/avatar", { headers: { Authorization: `Bearer ${token}` } });
                                    setAvatarPreview(null);
                                    toast({ title: "Avatar removed", description: "Personal photo removed." });
                                  } catch (err: unknown) {
                                    const axiosErr = err as { response?: { data?: { message?: string } } };
                                    toast({ title: "Remove failed", description: axiosErr?.response?.data?.message || "Failed to remove avatar", variant: "destructive" });
                                  }
                                }}
                                className="absolute top-0 right-0 -mt-2 -mr-2 bg-red-500 text-white rounded-full p-1 shadow-lg hover:bg-red-600 transition-colors"
                                aria-label="Remove avatar"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                          <div className="text-sm text-gray-500">
                            <p>Recommended size: 200x200px</p>
                            <p>Max file size: 5MB</p>
                          </div>
                        </div>
                        {errors.logoUrl && (
                          <p className="text-sm text-red-500 flex items-center gap-1">
                            <AlertCircle className="w-4 h-4" />
                            {errors.logoUrl.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Input
                          id="firstName"
                          {...register("firstName", {
                            required: "First name is required",
                          })}
                          placeholder="First Name"
                          className="w-full h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px]"
                        />
                        {errors.firstName && (
                          <p className="text-sm text-red-500">
                            {errors.firstName.message}
                          </p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Input
                          id="lastName"
                          {...register("lastName", {
                            required: "Last name is required",
                          })}
                          placeholder="Last Name"
                          className="w-full h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px]"
                        />
                        {errors.lastName && (
                          <p className="text-sm text-red-500">
                            {errors.lastName.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="mobileNumber">Personal Phone (Optional)</Label>
                        <Input
                          id="mobileNumber"
                          {...register("mobileNumber")}
                          placeholder="Personal Phone"
                          className="w-full h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px]"
                        />
                      </div>
                    </>
                  )}

                  <div className="flex justify-center pt-4 pb-4">
                    <div className="flex items-center space-x-2">
                      {steps.map((_, index) => (
                        <div
                          key={index}
                          className={`w-3 h-3 rounded-full cursor-pointer transition-colors ${index === currentStep
                              ? "bg-[#2B6C6B]"
                              : "bg-gray-300"
                            }`}
                          onClick={async () => {
                            if (index === 1 && currentStep === 0) {
                              const ok = await trigger([
                                "businessName",
                                "businessEmail",
                                "businessPhone",
                                "companySize",
                                "industry",
                              ]);
                              if (!ok) return; // stay on step 0 if invalid
                            }
                            setCurrentStep(index);
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 flex justify-center items-center">
                    <Button
                      type="submit"
                      className="w-[196px] h-[50px] font-bold"
                      disabled={isSubmitting}>
                      {isSubmitting ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Completing Onboarding...
                        </>
                      ) : (
                        "Complete Onboarding"
                      )}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </div>
          <div className="hidden lg:flex w-[40%] items-center justify-end overflow-hidden">
            <img
              src="/assets/images/SAVE.png"
              alt="Large Logo"
              className="h-full w-auto object-cover"
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProfileCompletionModal;
