import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import axios from "@/lib/axios";
import { AlertCircle, Briefcase, Loader2, Upload, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";

interface ProfileCompletionData {
  firstName: string;
  lastName: string;
  businessName: string;
  phone: string;
  companySize: string;
  website?: string;
  businessAddress?: string;
  businessEmail?: string;
  businessPhone?: string;
  businessDescription?: string;
  industry?: string;
  licenseNumber?: string;
  taxId?: string;
  logoUrl?: string;
  payRate?: string;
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

const ProfileCompletion = () => {
  const { user, profileStatus, fetchUserProfile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const steps = ["Business Information", "Personal Information"];

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
        setValue("logoUrl", reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    setLogoPreview(null);
    setValue("logoUrl", "");
    const fileInput = document.getElementById(
      "logo-upload",
    ) as HTMLInputElement;
    if (fileInput) {
      fileInput.value = "";
    }
  };

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProfileCompletionData>({
    defaultValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      businessName: user?.businessName || "",
      phone: user?.phone || "",
      companySize: user?.companySize || "",
      website: user?.website || "",
      industry: user?.industry || "",
    },
  });

  useEffect(() => {
    // Redirect to dashboard if profile is already complete
    if (profileStatus?.isComplete) {
      navigate("/dashboard", { replace: true });
    }
  }, [profileStatus, navigate]);

  const onSubmit = async (data: ProfileCompletionData) => {
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("No authentication token found");
      }

      // Helper function to convert empty strings to null
      const emptyToNull = (value: string | undefined) => {
        return value === "" ? null : value || null;
      };

      // Update profile via API
      const response = await axios.put(
        "/profile/",
        {
          first_name: data.firstName,
          last_name: data.lastName,
          full_name: `${data.firstName} ${data.lastName}`,
          business_name: data.businessName,
          phone: data.phone,
          company_size: data.companySize,
          website: emptyToNull(data.website),
          business_address: emptyToNull(data.businessAddress),
          business_email: emptyToNull(data.businessEmail),
          business_phone: emptyToNull(data.businessPhone),
          business_description: emptyToNull(data.businessDescription),
          industry: emptyToNull(data.industry),
          license_number: emptyToNull(data.licenseNumber),
          tax_id: emptyToNull(data.taxId),
          logo_url: emptyToNull(data.logoUrl),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (response.data.success) {
        await fetchUserProfile();
        toast({
          title: "Profile Updated",
          description: "Your profile has been completed successfully!",
          variant: "default",
        });
        navigate("/dashboard", { replace: true });
      }
    } catch (error: any) {
      console.error("Profile update error:", error);
      const errorMessage =
        error.response?.data?.message || "Failed to update profile";
      toast({
        title: "Update Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFieldMissing = (fieldName: string) => {
    if (!profileStatus?.missingFields) return false;
    const fieldMapping: Record<string, string> = {
      firstName: "first_name",
      lastName: "last_name",
      businessName: "business_name",
      phone: "phone",
      companySize: "company_size",
      industry: "industry",
    };

    return profileStatus.missingFields.includes(fieldMapping[fieldName]);
  };

  return (
    <div className="min-h-screen flex h-screen bg-white">
      {/* Left Side - Form */}
      <div className="w-full lg:w-[60%] flex flex-col">
        <div className="flex-shrink-0 p-12 pb-0">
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
              <h2 className="text-4xl font-bold text-black">Onboarding Form</h2>
            </div>
            <div className="flex items-center gap-2 mb-6 justify-center pb-6">
              <h2 className="text-2xl font-bold text-black">
                {steps[currentStep]}
              </h2>
            </div>
          </div>
        </div>

        {/* Form Section (scrollable) */}
        <div className="flex-grow overflow-y-auto p-12 pt-0">
          <div className="max-w-md w-full mx-auto">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Business Information Step */}
              {currentStep === 0 && (
                <>
                  {/* Logo Upload */}
                  <div className="space-y-2 pb-2">
                    <Label htmlFor="logo">Company Logo</Label>
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <label
                          htmlFor="logo-upload"
                          className="flex flex-col items-center justify-center w-24 h-24 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                          {logoPreview || user?.logoUrl ? (
                            <img
                              src={logoPreview || user.logoUrl!}
                              alt="Logo preview"
                              className="w-full h-full object-cover rounded-lg"
                            />
                          ) : (
                            <div className="flex flex-col items-center p-2 text-center">
                              <Upload className="w-6 h-6 text-gray-400" />
                              <span className="text-xs text-gray-500 mt-1">
                                Upload
                              </span>
                            </div>
                          )}
                          <input
                            id="logo-upload"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleLogoChange}
                          />
                        </label>
                        {(logoPreview || user?.logoUrl) && (
                          <button
                            type="button"
                            onClick={handleRemoveLogo}
                            className="absolute top-0 right-0 -mt-2 -mr-2 bg-red-500 text-white rounded-full p-1 shadow-lg hover:bg-red-600 transition-colors"
                            aria-label="Remove logo">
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

                  {/* Basic Information */}
                  <div className="space-y-2 pb-2">
                    <Input
                      id="businessName"
                      {...register("businessName", {
                        required: "Business name is required",
                      })}
                      placeholder="Business Name"
                      className="self-stretch h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] inline-flex justify-start items-center gap-14"
                      // className={`self-stretch h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] inline-flex justify-start items-center gap-14 ${
                      //   isFieldMissing("businessName")
                      //     ? "outline-red-500"
                      //     : "outline-zinc-500"
                      // }`}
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
                    <Select
                      onValueChange={(value) =>
                        setValue("companySize", value, { shouldValidate: true })
                      }
                      defaultValue={watch("companySize")}
                      {...register("companySize", {
                        required: "Company size is required",
                      })}>
                      <SelectTrigger
                        className="w-full h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] flex justify-between items-center relative"
                        // className={`w-full h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] flex justify-between items-center relative ${
                        //   isFieldMissing("companySize")
                        //     ? "outline-red-500"
                        //     : "outline-zinc-500"
                        // }`}
                      >
                        <SelectValue
                          placeholder="Company Size"
                          className="w-full"
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {COMPANY_SIZES.map((size) => (
                          <SelectItem key={size.value} value={size.value}>
                            {size.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.companySize && (
                      <p className="text-sm text-red-500">
                        {errors.companySize.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2 pb-2">
                    <Select
                      onValueChange={(value) =>
                        setValue("industry", value, { shouldValidate: true })
                      }
                      defaultValue={watch("industry")}
                      {...register("industry", {
                        required: "Industry is required",
                      })}>
                      <SelectTrigger className="w-full h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] flex justify-between items-center relative">
                        <SelectValue
                          placeholder="Industry / Service type"
                          className="w-full"
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {INDUSTRIES.map((industry) => (
                          <SelectItem
                            key={industry.value}
                            value={industry.value}>
                            {industry.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
                        {errors.businessPhone.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2 pb-2">
                    <Input
                      id="businessAddress"
                      {...register("businessAddress", {
                        required: "Business address is required",
                      })}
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
                      {...register("businessDescription", {
                        required: "Business description is required",
                      })}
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
                      {...register("website", {
                        required: "Website is required",
                      })}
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
                      {...register("licenseNumber", {
                        required: "License number is required",
                      })}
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
                      {...register("taxId", {
                        required: "Tax ID/EIN is required",
                      })}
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

              {/* Personal Information Step */}
              {currentStep === 1 && (
                <>
                  {/* Profile Photo Upload */}
                  {/* <div className="space-y-2 pb-2">
                    <Label htmlFor="profilePhoto">Profile Photo</Label>
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <label
                          htmlFor="profile-photo-upload"
                          className="flex flex-col items-center justify-center w-24 h-24 border-2 border-dashed rounded-full cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                          {logoPreview ? (
                            <img
                              src={logoPreview}
                              alt="Profile preview"
                              className="w-full h-full object-cover rounded-full"
                            />
                          ) : (
                            <div className="flex flex-col items-center p-2 text-center">
                              <Upload className="w-6 h-6 text-gray-400" />
                              <span className="text-xs text-gray-500 mt-1">
                                Upload
                              </span>
                            </div>
                          )}
                          <input
                            id="profile-photo-upload"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleLogoChange}
                          />
                        </label>
                        {logoPreview && (
                          <button
                            type="button"
                            onClick={handleRemoveLogo}
                            className="absolute top-0 right-0 -mt-2 -mr-2 bg-red-500 text-white rounded-full p-1 shadow-lg hover:bg-red-600 transition-colors"
                            aria-label="Remove photo">
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                      <div className="text-sm text-gray-500">
                        <p>Recommended size: 200x200px</p>
                        <p>Max file size: 5MB</p>
                      </div>
                    </div>
                  </div> */}

                  <div className="space-y-2 pb-2">
                    <Label htmlFor="logo">Profile Photo</Label>
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <label
                          htmlFor="logo-upload"
                          className="flex flex-col items-center justify-center w-24 h-24 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                          {logoPreview || user?.logoUrl ? (
                            <img
                              src={logoPreview || user.logoUrl!}
                              alt="Logo preview"
                              className="w-full h-full object-cover rounded-lg"
                            />
                          ) : (
                            <div className="flex flex-col items-center p-2 text-center">
                              <Upload className="w-6 h-6 text-gray-400" />
                              <span className="text-xs text-gray-500 mt-1">
                                Upload
                              </span>
                            </div>
                          )}
                          <input
                            id="logo-upload"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleLogoChange}
                          />
                        </label>
                        {(logoPreview || user?.logoUrl) && (
                          <button
                            type="button"
                            onClick={handleRemoveLogo}
                            className="absolute top-0 right-0 -mt-2 -mr-2 bg-red-500 text-white rounded-full p-1 shadow-lg hover:bg-red-600 transition-colors"
                            aria-label="Remove logo">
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

                  {/* Personal Information Fields */}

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

                  {/* <div className="space-y-2">
                    <Input
                      id="email"
                      type="email"
                      value={user?.email || ""}
                      disabled
                      className="w-full h-12 px-3.5 py-2.5 rounded-[10px] bg-gray-100"
                    />
                  </div> */}

                  <div className="space-y-2">
                    <Input
                      id="phone"
                      {...register("phone", {
                        required: "Phone number is required",
                        pattern: {
                          value: /^[0-9\-()\s+]+$/,
                          message: "Please enter a valid phone number",
                        },
                      })}
                      placeholder="Phone Number"
                      className="w-full h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px]"
                    />
                    {errors.phone && (
                      <p className="text-sm text-red-500">
                        {errors.phone.message}
                      </p>
                    )}
                  </div>
                </>
              )}

              {/* <div className="space-y-2 pb-2">
                <div className="relative">
                  <Input
                    id="payRate"
                    placeholder="Pay Rate: $XXX"
                    className="w-full h-12 px-3.5 py-2.5 pr-16 rounded-[10px] outline outline-1 outline-offset-[-0.50px] outline-zinc-500"
                    {...register("payRate")}
                  />
                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-black pointer-events-none">
                    /hr
                  </span>
                </div>
              </div> */}

              {/* Step Indicator */}
              <div className="flex justify-center pt-4 pb-4">
                <div className="flex items-center space-x-2">
                  {steps.map((step, index) => (
                    <div
                      key={index}
                      className={`w-3 h-3 rounded-full cursor-pointer transition-colors ${
                        index === currentStep
                          ? "bg-[#2B6C6B]"
                          : index < currentStep
                          ? "bg-gray-300"
                          : "bg-gray-300"
                      }`}
                      onClick={() => setCurrentStep(index)}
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

      {/* Right Side - Image */}
      <div className="hidden lg:flex w-[40%] items-center justify-end overflow-hidden">
        <img
          src="/assets/images/SAVE.jpg"
          alt="Large Logo"
          className="h-full w-auto object-cover"
        />
      </div>
    </div>
  );
};

export default ProfileCompletion;
