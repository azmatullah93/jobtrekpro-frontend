import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { AlertCircle, CheckCircle, Loader2, Camera } from "lucide-react";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Textarea } from "../ui/textarea";

interface ProfileCompletionData {
  firstName: string;
  lastName: string;
  businessName: string;
  phone: string;
  company_size: string;
  website?: string;
  businessAddress?: string;
  businessEmail?: string;
  businessPhone?: string;
  businessDescription?: string;
  industry?: string;
  licenseNumber?: string;
  taxId?: string;
  logoUrl?: string;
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
  const [tempLogoObjectUrl, setTempLogoObjectUrl] = useState<string | null>(null);
  const [tempAvatarObjectUrl, setTempAvatarObjectUrl] = useState<string | null>(null);
  const [businessLogoUrl, setBusinessLogoUrl] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProfileCompletionData>({
    defaultValues: {
      firstName: currentProfile?.firstName || "",
      lastName: currentProfile?.lastName || "",
      businessName: currentProfile?.businessName || "",
      // personal phone removed; use businessPhone instead
      company_size: currentProfile?.company_size || "",
      website: currentProfile?.website || "",
    },
  });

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
          // remove personal phone field
          company_size: data.company_size,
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
      const errorMessage = axiosErr?.response?.data?.message || "Failed to update profile";
      toast({
        title: "Update Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Upload handlers for business logo and personal avatar
  const onUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Show immediate local preview
    const objectUrl = URL.createObjectURL(file);
    if (tempLogoObjectUrl) URL.revokeObjectURL(tempLogoObjectUrl);
    setTempLogoObjectUrl(objectUrl);
    setBusinessLogoUrl(objectUrl);

    const form = new FormData();
    form.append("logo", file);
    try {
      const res = await axios.post("/profile/upload-logo", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const { logoUrl, logo_url, logoPath } = res.data?.data || {};
      const baseUrl =
        logoUrl || (logoPath ? `${window.location.origin}${logoPath}` : logo_url || "");
      const cacheBustedUrl = baseUrl
        ? `${baseUrl}${baseUrl.includes("?") ? "&" : "?"}t=${Date.now()}`
        : baseUrl;
      setBusinessLogoUrl(cacheBustedUrl || null);
      if (tempLogoObjectUrl) {
        URL.revokeObjectURL(tempLogoObjectUrl);
        setTempLogoObjectUrl(null);
      }
      toast({ title: "Logo uploaded" });
    } catch {
      toast({ title: "Upload failed", description: "Could not upload logo", variant: "destructive" });
    }
  };

  const onUploadAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Show immediate local preview
    const objectUrl = URL.createObjectURL(file);
    if (tempAvatarObjectUrl) URL.revokeObjectURL(tempAvatarObjectUrl);
    setTempAvatarObjectUrl(objectUrl);
    setAvatarUrl(objectUrl);

    const form = new FormData();
    form.append("avatar", file);
    try {
      const res = await axios.post("/profile/upload-avatar", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const { avatarUrl: uploaded } = res.data?.data || {};
      const cacheBustedUrl = uploaded
        ? `${uploaded}${uploaded.includes("?") ? "&" : "?"}t=${Date.now()}`
        : uploaded;
      setAvatarUrl(cacheBustedUrl || null);
      if (tempAvatarObjectUrl) {
        URL.revokeObjectURL(tempAvatarObjectUrl);
        setTempAvatarObjectUrl(null);
      }
      toast({ title: "Avatar uploaded" });
    } catch {
      toast({ title: "Upload failed", description: "Could not upload avatar", variant: "destructive" });
    }
  };

  const isFieldMissing = (fieldName: string) => {
    const fieldMapping: Record<string, string> = {
      firstName: "first_name",
      lastName: "last_name",
      businessName: "business_name",
      phone: "phone",
      company_size: "company_size",
      industry: "industry",
    };

    return missingFields.includes(fieldMapping[fieldName]);
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-amber-500" />
            Complete Your Profile
          </DialogTitle>
          <DialogDescription>
            Please complete the missing information in your profile to access
            the dashboard.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label
                htmlFor="firstName"
                className={isFieldMissing("firstName") ? "text-red-500" : ""}>
                First Name {isFieldMissing("firstName") && "*"}
              </Label>
              <Input
                id="firstName"
                {...register("firstName", {
                  required: "First name is required",
                })}
                className={isFieldMissing("firstName") ? "border-red-300" : ""}
              />
              {errors.firstName && (
                <p className="text-sm text-red-500">
                  {errors.firstName.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="lastName"
                className={isFieldMissing("lastName") ? "text-red-500" : ""}>
                Last Name {isFieldMissing("lastName") && "*"}
              </Label>
              <Input
                id="lastName"
                {...register("lastName", { required: "Last name is required" })}
                className={isFieldMissing("lastName") ? "border-red-300" : ""}
              />
              {errors.lastName && (
                <p className="text-sm text-red-500">
                  {errors.lastName.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Personal phone removed; only businessPhone is kept */}
            <div className="space-y-2">
              <Label
                htmlFor="businessName"
                className={
                  isFieldMissing("businessName") ? "text-red-500" : ""
                }>
                Company Name {isFieldMissing("businessName") && "*"}
              </Label>
              <Input
                id="businessName"
                {...register("businessName", {
                  required: "Company name is required",
                })}
                className={
                  isFieldMissing("businessName") ? "border-red-300" : ""
                }
              />
              {errors.businessName && (
                <p className="text-sm text-red-500">
                  {errors.businessName.message}
                </p>
              )}
            </div>

            {/* Uploads: Business Logo and Personal Avatar (with previews) */}
            <div className="space-y-2">
              <Label>Images</Label>
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-3">
                  <Avatar className="w-16 h-16 border">
                    <AvatarImage src={businessLogoUrl || ""} alt="Business Logo" />
                    <AvatarFallback>BL</AvatarFallback>
                  </Avatar>
                  <div className="space-y-1">
                    <Button type="button" variant="outline" onClick={() => document.getElementById("pc-logo")?.click()}>
                      <Camera className="h-4 w-4 mr-2" /> Upload Business Logo
                    </Button>
                    <input id="pc-logo" type="file" accept="image/*" onChange={onUploadLogo} className="hidden" />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Avatar className="w-16 h-16 border">
                    <AvatarImage src={avatarUrl || ""} alt="Personal Avatar" />
                    <AvatarFallback>PA</AvatarFallback>
                  </Avatar>
                  <div className="space-y-1">
                    <Button type="button" variant="outline" onClick={() => document.getElementById("pc-avatar")?.click()}>
                      <Camera className="h-4 w-4 mr-2" /> Upload Personal Avatar
                    </Button>
                    <input id="pc-avatar" type="file" accept="image/*" onChange={onUploadAvatar} className="hidden" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label
                htmlFor="company_size"
                className={isFieldMissing("company_size") ? "text-red-500" : ""}>
                Company Size {isFieldMissing("company_size") && "*"}
              </Label>
              <input type="hidden" {...register("company_size", { required: "Company size is required" })} />
              <Select
                value={watch("company_size")}
                onValueChange={(value) => setValue("company_size", value, { shouldValidate: true })}>
                <SelectTrigger
                  className={`${isFieldMissing("company_size") || errors.company_size ? "border-red-300" : ""}`}>
                  <SelectValue placeholder="Select company size" />
                </SelectTrigger>
                <SelectContent>
                  {COMPANY_SIZES.map((size) => (
                    <SelectItem key={size.value} value={size.value}>
                      {size.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.company_size && (
                <p className="text-sm text-red-500">
                  {errors.company_size.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="industry"
                className={isFieldMissing("industry") ? "text-red-500" : ""}>
                Industry Type {isFieldMissing("industry") && "*"}
              </Label>
              <input type="hidden" {...register("industry", { required: "Industry is required" })} />
              <Select
                value={watch("industry")}
                onValueChange={(value) => setValue("industry", value, { shouldValidate: true })}>
                <SelectTrigger
                  className={`${isFieldMissing("industry") || errors.industry ? "border-red-300" : ""}`}>
                  <SelectValue placeholder="Select your Industry Type" />
                </SelectTrigger>
                <SelectContent>
                  {INDUSTRIES.map((industry) => (
                    <SelectItem key={industry.value} value={industry.value}>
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
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="businessPhone">Business Phone</Label>
              <Input
                id="businessPhone"
                {...register("businessPhone", {
                  required: "Business phone is required",
                })}
                className={errors.businessPhone ? "border-red-300" : ""}
              />
              {errors.businessPhone && (
                <p className="text-sm text-red-500">{errors.businessPhone.message as string}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="businessEmail">Business Email</Label>
              <Input
                id="businessEmail"
                type="email"
                {...register("businessEmail", {
                  required: "Business email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Enter a valid email",
                  },
                })}
                className={errors.businessEmail ? "border-red-300" : ""}
              />
              {errors.businessEmail && (
                <p className="text-sm text-red-500">{errors.businessEmail.message as string}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="licenseNumber">License Number</Label>
              <Input id="licenseNumber" {...register("licenseNumber")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="taxId">Tax ID</Label>
              <Input id="taxId" {...register("taxId")} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="website">Website (Optional)</Label>
              <Input
                id="website"
                type="url"
                placeholder="https://your-website.com"
                {...register("website")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="logoUrl">Logo URL</Label>
              <Input id="logoUrl" type="url" {...register("logoUrl")} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="businessAddress">Business Address</Label>
            <Textarea
              id="businessAddress"
              {...register("businessAddress")}
              placeholder="Enter your business address"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="businessDescription">Business Description</Label>
            <Textarea
              id="businessDescription"
              {...register("businessDescription")}
              placeholder="Enter your business address"
              rows={3}
            />
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Complete Profile
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ProfileCompletionModal;
