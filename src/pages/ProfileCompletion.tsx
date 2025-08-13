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
import { AlertCircle, Briefcase, Loader2 } from "lucide-react";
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
    <div className="min-h-screen flex h-screen overflow-hidden">
      {/* Left Side - Form */}
      <div className="w-full lg:w-[60%] bg-white flex items-center justify-center p-12 overflow-y-auto">
        <div className="max-w-md w-full">
          {/* Small top logo */}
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
            <h2 className="text-4xl font-bold text-gray-900">
              Onboarding Form
            </h2>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Basic Information */}
            <div className="space-y-2 pb-2">
              <Input
                id="firstName"
                {...register("firstName", {
                  required: "First name is required",
                })}
                type="text"
                placeholder="Full Name"
                className="self-stretch h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] outline-zinc-500 inline-flex justify-start items-center gap-14"
              />
              {errors.firstName && (
                <p className="text-sm text-red-500">
                  {errors.firstName.message}
                </p>
              )}
            </div>

            <div className="space-y-2 pb-2">
              <Input
                id="businessEmail"
                type="email"
                placeholder="Email Address"
                className="self-stretch h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] outline-zinc-500 inline-flex justify-start items-center gap-14"
                {...register("businessEmail")}
              />
            </div>

            <div className="space-y-2 pb-2">
              <Input
                id="phone"
                type="tel"
                {...register("phone", {
                  required: "Phone number is required",
                })}
                placeholder="Phone Number"
                className="self-stretch h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] outline-zinc-500 inline-flex justify-start items-center gap-14"
              />
              {errors.phone && (
                <p className="text-sm text-red-500">{errors.phone.message}</p>
              )}
            </div>

            <div className="space-y-2 pb-2">
              <Input
                id="businessAddress"
                placeholder="Address"
                className="self-stretch h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] outline-zinc-500 inline-flex justify-start items-center gap-14"
                {...register("businessAddress")}
              />
            </div>

            <div className="space-y-2 pb-2">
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
            </div>

            <div className="space-y-2 pb-2">
              <Select
                onValueChange={(value) => setValue("industry", value)}
                defaultValue={watch("industry")}>
                <SelectTrigger className="w-full h-12 px-3.5 py-2.5 rounded-[10px] outline outline-1 outline-offset-[-0.50px] outline-zinc-500 flex justify-between items-center relative">
                  <SelectValue
                    placeholder="Industry / Service type"
                    className="w-full"
                  />
                </SelectTrigger>
                <SelectContent>
                  {INDUSTRIES.map((industry) => (
                    <SelectItem key={industry.value} value={industry.value}>
                      {industry.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="pt-6 flex justify-center items-center">
              <Button
                type="submit"
                className="w-[196px] h-[50px]"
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
