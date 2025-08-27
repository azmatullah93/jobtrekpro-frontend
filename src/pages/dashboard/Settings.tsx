import AccountDeletionSection from "@/components/compliance/AccountDeletionSection";
import AuditLogsSection from "@/components/compliance/AuditLogsSection";
import DataExportSection from "@/components/compliance/DataExportSection";
import PrivacyPolicyModal from "@/components/compliance/PrivacyPolicyModal";
import VAAccessControl from "@/components/settings/VAAccessControl";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/axios";
import axios from "axios";
import {
  Building,
  Camera,
  FileText,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  Settings as SettingsIcon,
  User,
  Briefcase,
  Users,
  LockKeyhole,
  BriefcaseBusiness,
  X,
} from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";

interface UserProfile {
  id: string;
  user_id: string;
  full_name: string;
  business_phone: string;
  company_name: string;
  business_name: string;
  business_address: string;
  business_email: string;
  logo_url: string;
  business_description: string;
  industry: string;
  company_size: string;
  tax_id: string;
  license_number: string;
  role: string;
  website: string;
  phone: string;
  mobile_number: string;
}

const Settings = () => {
  const { user, loading: authLoading, fetchUserProfile } = useAuth();
  const isVA = user?.role === "va_admin";
  const { toast } = useToast();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [tempLogoObjectUrl, setTempLogoObjectUrl] = useState<string | null>(
    null,
  );
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [hasValidConsent, setHasValidConsent] = useState(false);

  const [formData, setFormData] = useState({
    // Personal Information
    full_name: "",
    first_name: "",
    last_name: "",
    business_phone: "",
    mobile_number: "",
    website: "",
    // Business Information
    business_name: "",
    business_address: "",
    business_email: "",
    business_description: "",
    industry: "",
    company_size: "",
    tax_id: "",
    license_number: "",
    logo_url: "",
  });
  async function getProfile() {
    try {
      const endpoint = isVA ? "/api/va-assistants/me" : "/api/profile";
      const response = await axios.get(endpoint);
      console.log("Profile data:", response.data);
    } catch (error) {
      console.error(
        "Error fetching profile:",
        error.response?.data || error.message,
      );
    }
  }
  useEffect(() => {
    if (!authLoading && user) {
      fetchProfile();
      checkConsent();
    } else if (!authLoading && !user) {
      setLoading(false);
    }
  }, [user, authLoading /* eslint-disable-line react-hooks/exhaustive-deps */]);

  const checkConsent = useCallback(async () => {
    if (!user) return;

    try {
      // Skip consent check for VA users - they don't need business consents
      if (isVA) {
        setHasValidConsent(true);
        return;
      }

      const response = await api.get("/profile");
      const data = response.data.data;

      // Check if user has all required consents
      const requiredConsents = [
        "privacy_policy",
        "terms_of_service",
        "data_processing",
      ];
      const grantedConsents = data?.map((c) => c.consent_type) || [];
      const hasAllConsents = requiredConsents.every((consent) =>
        grantedConsents.includes(consent),
      );

      setHasValidConsent(hasAllConsents);

      // Show privacy modal if user hasn't granted all consents
      if (!hasAllConsents) {
        setShowPrivacyModal(true);
      }
    } catch (error) {
      console.error("Error checking consent:", error);
    }
  }, [user, isVA]);

  const fetchProfile = useCallback(async () => {
    setLoading(true);

    try {
      // Use VA-specific API for VA users, general profile API for others
      const endpoint = isVA ? "/va-assistants/me" : "/profile";
      const response = await api.get(endpoint);
      const data = response.data.data;
      console.log("Fetched profile data:", data);

      if (data) {
        setProfile(data);

        if (isVA) {
          // VA profile data structure
          setFormData({
            full_name: data.full_name || "",
            first_name: data.first_name || "",
            last_name: data.last_name || "",
            mobile_number: data.mobile_number || "",
            business_phone: "",
            business_name: "",
            business_address: "",
            business_email: "",
            business_description: "",
            industry: "",
            company_size: "",
            tax_id: "",
            license_number: "",
            logo_url: data.avatar_url || "",
            website: "",
          });
        } else {
          // Regular profile data structure
          setFormData({
            full_name: data.full_name || "",
            first_name: data.first_name || "",
            last_name: data.last_name || "",
            mobile_number: data.mobile_number || "",
            business_phone: data.business_phone || "",
            business_name: data.business_name || "",
            business_address: data.business_address || "",
            business_email: data.business_email || "",
            business_description: data.business_description || "",
            industry: data.industry || "",
            company_size: data.company_size || "",
            tax_id: data.tax_id || "",
            license_number: data.license_number || "",
            logo_url: data.logo_url || "",
            website: data.website || "",
          });
        }
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      toast({
        title: "Error",
        description: "Failed to load profile information",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast, isVA]);

  const handleLogoUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Error",
        description: "Please upload an image file",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Error",
        description: "Image size must be less than 5MB",
        variant: "destructive",
      });
      return;
    }

    // Show immediate local preview
    const objectUrl = URL.createObjectURL(file);
    if (tempLogoObjectUrl) URL.revokeObjectURL(tempLogoObjectUrl);
    setTempLogoObjectUrl(objectUrl);
    setFormData((prev) => ({ ...prev, logo_url: objectUrl }));

    setUploadingLogo(true);
    try {
      // Create file path with user ID and timestamp
      const fileExt = file.name.split(".").pop();
      const filePath = `${user.id}/logo_${Date.now()}.${fileExt}`;

      // Upload to backend
      const formData = new FormData();
      formData.append("logo", file);

      // Skip logo upload for VA users - they don't have business logos
      if (isVA) {
        toast({
          title: "Info",
          description: "VA users don't upload business logos",
        });
        return;
      }

      const response = await api.post("/profile/upload-logo", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const { logoUrl, logo_url, logoPath } = response.data?.data || {};
      const baseUrl =
        logoUrl ||
        (logoPath ? `${window.location.origin}${logoPath}` : logo_url || "");
      const cacheBustedUrl = baseUrl
        ? `${baseUrl}${baseUrl.includes("?") ? "&" : "?"}t=${Date.now()}`
        : baseUrl;

      // Update form data with a displayable URL and bust cache so it shows immediately
      setFormData((prev) => ({ ...prev, logo_url: cacheBustedUrl }));

      // Revoke temp object URL
      if (tempLogoObjectUrl) {
        URL.revokeObjectURL(tempLogoObjectUrl);
        setTempLogoObjectUrl(null);
      }

      toast({
        title: "Success",
        description: "Logo uploaded successfully",
      });
    } catch (error) {
      console.error("Error uploading logo:", error);
      toast({
        title: "Error",
        description: "Failed to upload logo. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUploadingLogo(false);
    }
  };

  // Personal avatar upload (moved to Personal tab)
  const handleAvatarUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid File Type",
        description: "Please upload an image file (JPG, PNG, GIF)",
        variant: "destructive",
      });
      event.target.value = ""; // Clear the input
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "Image size must be less than 5MB",
        variant: "destructive",
      });
      event.target.value = ""; // Clear the input
      return;
    }

    // Show loading toast
    toast({
      title: "Uploading Avatar",
      description: "Please wait while we upload your avatar...",
    });

    try {
      const form = new FormData();
      form.append("avatar", file);

      console.log(
        "🚀 Starting avatar upload:",
        file.name,
        file.size,
        file.type,
      );

      const response = await api.post(
        isVA ? "/va-assistants/upload-avatar" : "/profile/upload-avatar",
        form,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );

      console.log("✅ Avatar upload successful:", response.data);

      const { avatarUrl } = response.data?.data || {};

      // Update local profile state
      setProfile((prev) => {
        if (!prev) return prev;
        const updated: UserProfile = { ...prev } as UserProfile;
        (updated as unknown as { avatar_url?: string }).avatar_url =
          avatarUrl || "";
        return updated;
      });

      // Show success message
      toast({
        title: "Avatar Uploaded!",
        description: "Your profile picture has been updated successfully",
      });

      // Refresh user profile to sync with backend
      try {
        await fetchUserProfile?.();
        console.log("✅ User profile refreshed after avatar upload");
      } catch (error) {
        console.error("❌ Error refreshing profile:", error);
      }

      // Clear the file input
      event.target.value = "";
    } catch (error) {
      console.error("❌ Avatar upload failed:", error);

      let errorMessage = "Failed to upload avatar. Please try again.";

      if (error.response) {
        if (error.response.status === 400) {
          errorMessage =
            "Invalid image file. Please check the format and size.";
        } else if (error.response.status === 401) {
          errorMessage = "Unauthorized. Please log in again.";
        } else if (error.response.status === 413) {
          errorMessage = "File too large. Please choose a smaller image.";
        } else if (error.response.data?.message) {
          errorMessage = error.response.data.message;
        }
      }

      toast({
        title: "Upload Failed",
        description: errorMessage,
        variant: "destructive",
      });

      // Clear the file input on error
      event.target.value = "";
    }
  };

  const handleSave = async () => {
    if (!user) return;

    setSaving(true);
    try {
      console.log("Sending profile update data:", formData);
      const payload = isVA
        ? {
            first_name: formData.first_name,
            last_name: formData.last_name,
            full_name: `${formData.first_name} ${formData.last_name}`.trim(),
            mobile_number: formData.mobile_number,
          }
        : {
            ...formData,
            first_name: formData.first_name,
            last_name: formData.last_name,
            full_name: `${formData.first_name} ${formData.last_name}`.trim(),
          };
      const response = await (isVA
        ? api.put("/va-assistants/me", payload)
        : api.put("/profile", payload));
      console.log("Profile update response:", response.data);

      // Update the profile state with the response data and preserve avatar_url if missing
      if (response.data.data) {
        const updated = response.data.data as unknown as {
          avatar_url?: string;
        };
        setProfile((prev) => {
          const prevAvatar = (prev as unknown as { avatar_url?: string })
            ?.avatar_url;
          if (!updated.avatar_url && prevAvatar) {
            return {
              ...(updated as object),
              avatar_url: prevAvatar,
            } as unknown as UserProfile;
          }
          return updated as unknown as UserProfile;
        });
      }

      // Refresh global user/profile to keep header avatar in sync
      try {
        fetchUserProfile?.();
      } catch (_) {}

      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
    } catch (error: unknown) {
      console.error("Error saving profile:", error);
      let errorMessage = "Failed to save profile. Please try again.";
      if (typeof error === "object" && error !== null) {
        const maybeResp = (error as { response?: { data?: unknown } }).response;
        const data = maybeResp?.data as unknown;
        if (typeof data === "string") errorMessage = data;
        else if (
          typeof data === "object" &&
          data &&
          "message" in (data as Record<string, unknown>)
        ) {
          const msg = (data as Record<string, unknown>).message;
          if (typeof msg === "string") errorMessage = msg;
        }
      }
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const industryTypes = [
    "Air Duct Cleaning",
    "Appliances",
    "Automotive",
    "Carpet Cleaning",
    "Electrical",
    "Garage",
    "General Contractor",
    "Handyman",
    "Heating & Air Conditioning",
    "Home Cleaning",
    "Landscaping & Lawn",
    "Pest Control",
    "Plumbing",
    "Window & Exterior Cleaning",
    "Other",
  ];

  const companySizes = [
    "Owner Operator",
    "2 - 5 employees",
    "6 - 10 employees",
    "11+ employees",
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F8FF]">
      {/* Hero Section */}
      <div className="mx-6 mb-6">
        <div>
          <h1 className="text-[30px] font-bold text-[#000000] mb-[8px]">
            Account Settings
          </h1>
          <p className="font-regular text-[14px] text-[#6B7280]">
            Manage your personal and business information
          </p>
        </div>
      </div>

      <div className="animate-fade-in rounded-[45px] bg-[#FFFFFF] border-[1px] border-border/50">
        <Tabs
          defaultValue={isVA ? "personal" : "business"}
          className="space-y-0">
          <TabsList className="grid h-[64px] rounded-[99px] w-full grid-cols-4 p-[4px] bg-[#DFE9FF] border border-border/50">
            {!isVA && (
              <TabsTrigger
                value="business"
                className="group h-[56px] rounded-[99px] flex items-center font-semibold justify-center gap-2 data-[state=active]:bg-white data-[state=active]:text-[#0051FE] text-[#000000] ">
                <BriefcaseBusiness className="h-6 w-6 text-[#000000] group-data-[state=active]:text-[#FA7E16] transition-colors" />
                Business Info
              </TabsTrigger>
            )}
            <TabsTrigger
              value="personal"
              className="group h-[56px] rounded-[99px] flex items-center font-semibold justify-center gap-2 data-[state=active]:bg-white data-[state=active]:text-[#0051FE] text-[#000000]">
              <User className="h-6 w-6 text-[#000000] group-data-[state=active]:text-[#FA7E16] transition-colors" />
              Personal Info
            </TabsTrigger>
            {!isVA && (
              <TabsTrigger
                value="va-access"
                className="group h-[56px] rounded-[99px] flex items-center font-semibold justify-center gap-2 data-[state=active]:bg-white data-[state=active]:text-[#0051FE] text-[#000000]">
                <img
                  src="/assets/images/Va-Access.svg"
                  className="h-6 w-6 transition-colors group-data-[state=active]:hidden"
                  alt="VA Access"
                />
                <img
                  src="/assets/images/Va-Access-active.svg"
                  className="h-6 w-6 transition-colors hidden group-data-[state=active]:block"
                  alt="VA Access Active"
                />
                <span>VA Access Control</span>
              </TabsTrigger>
            )}
            {!isVA && (
              <TabsTrigger
                value="security"
                className="group h-[56px] rounded-[99px] flex items-center font-semibold justify-center gap-2 data-[state=active]:bg-white data-[state=active]:text-[#0051FE] text-[#000000]">
                <LockKeyhole className="h-6 w-6 text-[#000000] group-data-[state=active]:text-[#FA7E16] transition-colors" />
                Security
              </TabsTrigger>
            )}
          </TabsList>

          {/* Business Information Tab */}
          {!isVA && (
            <TabsContent value="business" className=" mt-0 pt-0">
              <Card className="glass-card border-none">
                <CardHeader>
                  <CardTitle className="flex items-center font-semibold text-[24px] text-[#000000] gap-2">
                    <div className="flex items-center w-[22.86px] h-[22.86px] rounded-[4px] justify-center border-2 border-[#D1D5DB]">
                      <img
                        src="/assets/images/business-info.svg"
                        className="h-[18px] w-[18px] text-blue-600 pr-[2.38px] pl-[2.48px] pt-[2.26px] pb-[2.6px]"
                      />
                    </div>
                    Business Information
                  </CardTitle>
                  <p className="ml-8 text-[#6B7280] font-regular text-[14px]">
                    Update your business details and branding
                  </p>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Business Logo (Upload + Remove) */}
                  <div className="space-y-4">
                    <Label className="text-base text-[#000000] text-[14px] font-semibold">
                      Profile
                    </Label>
                    <div className="flex items-center gap-6">
                      <div className="relative">
                        <Avatar className="w-[84px] h-[84px]">
                          <AvatarImage
                            src={formData.logo_url}
                            alt="Business Logo"
                          />
                          <AvatarFallback className="bg-[#FABE15] text-black text-5xl">
                            {formData.business_name?.charAt(0) || "B"}
                          </AvatarFallback>
                        </Avatar>
                        {formData.logo_url && (
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                if (isVA) {
                                  toast({
                                    title: "Info",
                                    description:
                                      "VA users don't have business logos",
                                  });
                                  return;
                                }
                                await api.delete("/profile/logo");
                                setFormData((prev) => ({
                                  ...prev,
                                  logo_url: "",
                                }));
                                toast({
                                  title: "Logo removed",
                                  description: "Business logo removed.",
                                });
                              } catch (e) {
                                toast({
                                  title: "Remove failed",
                                  description: "Failed to remove logo",
                                  variant: "destructive",
                                });
                              }
                            }}
                            className="absolute top-0 right-0 -mt-2 -mr-2 bg-red-500 text-white rounded-full p-1 shadow-lg hover:bg-red-600 transition-colors"
                            aria-label="Remove business logo">
                            <X className="w-3 h-3" />
                          </button>
                        )}
                        {uploadingLogo && (
                          <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                            <Loader2 className="h-6 w-6 text-white animate-spin" />
                          </div>
                        )}
                      </div>
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            onClick={() =>
                              document.getElementById("logo-upload")?.click()
                            }
                            disabled={uploadingLogo}
                            className="bg-[#DFE9FF] w-[139px] h-[41px] rounded-[8px] border-[1px] border-[#0051FE]">
                            {uploadingLogo ? "Uploading..." : "Upload Image"}
                          </Button>
                          <input
                            id="logo-upload"
                            type="file"
                            accept="image/*"
                            onChange={handleLogoUpload}
                            className="hidden"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Business Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label
                        htmlFor="business_name"
                        className="self-stretch justify-start font-semibold text-[14px] text-[#000000]">
                        Business Name
                      </Label>
                      <Input
                        id="business_name"
                        value={formData.business_name}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            business_name: e.target.value,
                          })
                        }
                        placeholder="Your Business Name"
                        className="w-[534px] h-10 border-[1px] border-[#D1D5DB] gap-[7.62px] px-[15px] py-[3.81px] rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 inline-flex text-black font-regular text-[14px] justify-start items-center placeholder:text-[#6B7280]"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="industry"
                        className="self-stretch justify-start font-semibold text-[14px] text-[#000000]">
                        Business Type
                      </Label>
                      <Select
                        value={formData.industry}
                        onValueChange={(value) =>
                          setFormData({ ...formData, industry: value })
                        }>
                        <SelectTrigger className="w-[534px] h-10 border-[1px] border-[#D1D5DB] gap-[7.62px] px-[15px] py-[3.81px] rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 inline-flex text-black placeholder:text-[#6B7280] font-regular text-[14px] [&>svg]:text-[#0051FE] [&>svg]:w-[18px] [&>svg]:h-[18px]">
                          <SelectValue placeholder="Your business type">
                            {formData.industry}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {industryTypes.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="business_email"
                        className="self-stretch justify-start font-semibold text-[14px] text-[#000000]">
                        Business Email
                      </Label>
                      <div className="relative">
                        <Input
                          id="business_email"
                          type="email"
                          value={formData.business_email}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              business_email: e.target.value,
                            })
                          }
                          placeholder="Your Business Email"
                          className="w-[534px] h-10 border-[1px] border-[#D1D5DB] gap-[7.62px] px-[15px] py-[3.81px] rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 inline-flex text-black font-regular text-[14px] justify-start items-center placeholder:text-[#6B7280]"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="business_phone"
                        className="self-stretch justify-start font-semibold text-[14px] text-[#000000]">
                        Business Phone
                      </Label>
                      <div className="relative">
                        <Input
                          id="business_phone"
                          value={formData.business_phone}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              business_phone: e.target.value,
                            })
                          }
                          placeholder="+34"
                          className="w-[534px] h-10 border-[1px] border-[#D1D5DB] gap-[7.62px] px-[15px] py-[3.81px] rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 inline-flex text-black font-regular text-[14px] justify-start items-center placeholder:text-[#6B7280]"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="website"
                        className="self-stretch justify-start font-semibold text-[14px] text-[#000000]">
                        Website Url
                      </Label>
                      <div className="relative">
                        <Input
                          id="website"
                          value={formData.website}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              website: e.target.value,
                            })
                          }
                          placeholder="Your Website Url"
                          className="w-[534px] h-10 border-[1px] border-[#D1D5DB] gap-[7.62px] px-[15px] py-[3.81px] rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 inline-flex text-black font-regular text-[14px] justify-start items-center placeholder:text-[#6B7280]"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="tax_id"
                        className="self-stretch justify-start font-semibold text-[14px] text-[#000000]">
                        Tax ID / EIN
                      </Label>
                      <div className="relative">
                        <Input
                          id="tax_id"
                          value={formData.tax_id}
                          onChange={(e) =>
                            setFormData({ ...formData, tax_id: e.target.value })
                          }
                          placeholder="XX-XXXXXXX"
                          className="w-[534px] h-10 border-[1px] border-[#D1D5DB] gap-[7.62px] px-[15px] py-[3.81px] rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 inline-flex text-black font-regular text-[14px] justify-start items-center placeholder:text-[#6B7280]"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="industry"
                        className="self-stretch justify-start font-semibold text-[14px] text-[#000000]">
                        Company Size
                      </Label>
                      <Select
                        value={formData.company_size}
                        onValueChange={(value) =>
                          setFormData({ ...formData, company_size: value })
                        }>
                        <SelectTrigger className="w-[534px] h-10 border-[1px] border-[#D1D5DB] gap-[7.62px] px-[15px] py-[3.81px] rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 inline-flex text-black placeholder:text-[#6B7280] font-regular text-[14px] [&>svg]:text-[#0051FE] [&>svg]:w-[18px] [&>svg]:h-[18px]">
                          <SelectValue placeholder="Select business type">
                            {formData.company_size}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {companySizes.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="license_number"
                        className="self-stretch justify-start font-semibold text-[14px] text-[#000000]">
                        License Number
                      </Label>
                      <Input
                        id="license_number"
                        value={formData.license_number}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            license_number: e.target.value,
                          })
                        }
                        placeholder="Professional License Number"
                        className="w-[534px] h-10 border-[1px] border-[#D1D5DB] gap-[7.62px] px-[15px] py-[3.81px] rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 inline-flex text-black font-regular text-[14px] justify-start items-center placeholder:text-[#6B7280]"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="business_address"
                      className="self-stretch justify-start font-semibold text-[14px] text-[#000000]">
                      Business Address
                    </Label>
                    <div className="relative">
                      <Input
                        id="business_address"
                        value={formData.business_address}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            business_address: e.target.value,
                          })
                        }
                        placeholder="Your Business Address"
                        className="w-[534px] h-10 border-[1px] border-[#D1D5DB] gap-[7.62px] px-[15px] py-[3.81px] rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 inline-flex text-black font-regular text-[14px] justify-start items-center placeholder:text-[#6B7280]"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="business_description"
                      className="self-stretch justify-start mb-[16px] font-semibold text-[14px] text-[#000000]">
                      Business Description
                    </Label>
                    <Textarea
                      id="business_description"
                      value={formData.business_description}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          business_description: e.target.value,
                        })
                      }
                      placeholder="Describe your business & services..."
                      className="h-[128px] pt-2 border-[1px] border-[#D1D5DB] outline outline-1 outline-offset-[-0.50px] outline-gray-300 inline-flex text-[#6B7280] font-regular text-[14px] justify-start gap-[7.62px] pr-[15px] pl-[15px] pb-[77px] rounded-[8px]"
                    />
                  </div>

                  {/* Save Button */}
                  <div className="flex justify-center pb-4">
                    <Button
                      onClick={handleSave}
                      disabled={saving}
                      className="bg-[#0051FE] w-[139px] h-[41px] rounded-[8px] text-[#FFFFFF] font-bold text-[14px]">
                      Save Changes
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* Personal Information Tab */}
          <TabsContent value="personal" className="space-y-6">
            <Card className="glass-card border-none">
              <CardHeader>
                <CardTitle className="flex items-center font-semibold text-[24px] text-[#000000] gap-2">
                  <div className="flex items-center w-[22.86px] h-[22.86px] rounded-[4px] justify-center border-2 border-[#D1D5DB]">
                    <img
                      src="/assets/images/business-info.svg"
                      className="h-[18px] w-[18px] text-blue-600 pr-[2.38px] pl-[2.48px] pt-[2.26px] pb-[2.6px]"
                    />
                  </div>
                  Personal Information
                </CardTitle>
                <p className="ml-8 text-[#6B7280] font-regular text-[14px]">
                  Update your personal details & contact information
                </p>
              </CardHeader>
              <CardContent className="">
                {/* {!isVA && (
                  <div className="flex justify-end">
                    <Button
                      variant="destructive"
                      onClick={async () => {
                        if (
                          !confirm(
                            "Are you sure you want to delete your profile and account? This action cannot be undone.",
                          )
                        )
                          return;
                        try {
                          if (isVA) {
                            toast({
                              title: "Info",
                              description:
                                "VA users cannot delete their profiles",
                            });
                            return;
                          }
                          await api.delete("/profile");
                          toast({
                            title: "Profile deleted",
                            description:
                              "Your profile and account have been removed.",
                          });
                          // Clear local state and redirect
                          localStorage.removeItem("user");
                          localStorage.removeItem("token");
                          window.location.href = "/auth";
                        } catch (err) {
                          toast({
                            title: "Delete failed",
                            description: "Could not delete profile.",
                            variant: "destructive",
                          });
                        }
                      }}>
                      Delete Profile
                    </Button>
                  </div>
                )} */}
                {/* Personal Avatar (Upload + Remove) */}
                <div className="space-y-4">
                  <Label className="text-base text-[#000000] text-[14px] font-semibold">
                    Personal Avatar
                  </Label>
                  <div className="flex items-center gap-6">
                    <div className="relative">
                      <Avatar className="w-[84px] h-[84px]">
                        <AvatarImage
                          src={
                            (profile as unknown as { avatar_url?: string })
                              ?.avatar_url ||
                            user?.picture ||
                            ""
                          }
                          alt="Personal Avatar"
                        />
                        <AvatarFallback className="bg-[#FABE15] text-black text-5xl">
                          {(formData.first_name || formData.full_name)?.charAt(
                            0,
                          ) || "U"}
                        </AvatarFallback>
                      </Avatar>

                      {Boolean(
                        (profile as unknown as { avatar_url?: string })
                          ?.avatar_url || user?.picture,
                      ) && (
                        <button
                          type="button"
                          onClick={async () => {
                            if (
                              !confirm(
                                "Are you sure you want to remove your avatar?",
                              )
                            )
                              return;
                            try {
                              await api.delete(
                                isVA
                                  ? "/va-assistants/avatar"
                                  : "/profile/avatar",
                              );
                              setProfile((prev) => {
                                if (!prev) return prev;
                                const updated: UserProfile = {
                                  ...prev,
                                } as UserProfile;
                                (
                                  updated as unknown as { avatar_url?: string }
                                ).avatar_url = "";
                                return updated;
                              });
                              toast({
                                title: "Avatar removed",
                                description:
                                  "Personal avatar removed successfully.",
                              });
                              try {
                                fetchUserProfile?.();
                              } catch (_) {}
                            } catch (e) {
                              toast({
                                title: "Remove failed",
                                description: "Failed to remove avatar",
                                variant: "destructive",
                              });
                            }
                          }}
                          className="absolute top-0 right-0 -mt-2 -mr-2 bg-red-500 text-white rounded-full p-1 shadow-lg hover:bg-red-600 transition-colors"
                          aria-label="Remove personal avatar">
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    <div className="space-y-3 flex-1">
                      {/* Upload Button - Show for all users */}
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          onClick={() =>
                            document.getElementById("avatar-upload")?.click()
                          }
                          className="bg-[#DFE9FF] w-[139px] h-[41px] rounded-[8px] border-[1px] border-[#0051FE]">
                          Upload New Avatar
                        </Button>
                        <input
                          id="avatar-upload"
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarUpload}
                          className="hidden"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-[16px]">
                    <Label
                      htmlFor="first_name"
                      className="self-stretch justify-start font-semibold text-[14px] text-[#000000]">
                      Full Name
                    </Label>
                    <Input
                      id="first_name"
                      value={`${formData.first_name || ""} ${
                        formData.last_name || ""
                      }`.trim()}
                      onChange={(e) => {
                        const fullName = e.target.value.trim();
                        const [firstName, ...lastNameParts] =
                          fullName.split(" ");
                        const lastName = lastNameParts.join(" ");
                        setFormData({
                          ...formData,
                          first_name: firstName || "",
                          last_name: lastName,
                        });
                      }}
                      placeholder="John Doe"
                      className="w-[534px] h-10 border-[1px] border-[#D1D5DB] gap-[7.62px] px-[15px] py-[3.81px] rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 inline-flex text-black font-regular text-[14px] justify-start items-center placeholder:text-[#6B7280]"
                    />
                  </div>
                  <div className="space-y-[16px]">
                    <Label
                      htmlFor="role"
                      className="self-stretch justify-start font-semibold text-[14px] text-[#000000]">
                      Account Role
                    </Label>
                    <Input
                      id="role"
                      value={profile?.role || "owner"}
                      readOnly
                      className="bg-[#DFE9FF] text-black w-[534px] h-10 border-[1px] border-[#D1D5DB] gap-[7.62px] px-[15px] py-[3.81px] rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 inline-flex font-regular text-[14px] justify-start items-center"
                    />
                  </div>

                  {/* Removed generic phone; using mobile_number instead */}
                  <div>
                    <Label
                      htmlFor="email"
                      className="self-stretch justify-start font-semibold text-[14px] text-[#000000]">
                      Personal Email Address
                    </Label>
                    <p className="text-[14px] font-regular text-[#DA2323] mb-[16px]">
                      (Email can’t be changed here. Contact Support if you want
                      to change)
                    </p>
                    <div className="relative">
                      <Input
                        id="email"
                        type="email"
                        value={user?.email || ""}
                        readOnly
                        className="bg-[#DFE9FF] w-[534px] h-10 border-[1px] border-[#D1D5DB] gap-[7.62px] px-[15px] py-[3.81px] rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 inline-flex text-black font-regular text-[14px] justify-start items-center placeholder:text-[#6B7280]"
                      />
                    </div>
                  </div>

                  <div className="space-y-[16px] mt-5">
                    <Label
                      htmlFor="mobile_number"
                      className="self-stretch justify-start font-semibold text-[14px] text-[#000000]">
                      Personal Phone Number
                    </Label>
                    <div className="relative">
                      <Input
                        id="mobile_number"
                        value={formData.mobile_number}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            mobile_number: e.target.value,
                          })
                        }
                        placeholder="(555) 987-6543"
                        className="w-[534px] h-10 border-[1px] border-[#D1D5DB] gap-[7.62px] px-[15px] py-[3.81px] rounded-lg outline outline-1 outline-offset-[-0.50px] outline-gray-300 inline-flex text-black font-regular text-[14px] justify-start items-center placeholder:text-[#6B7280]"
                      />
                    </div>
                  </div>
                </div>
                <div className="flex justify-center pb-8">
                  <Button
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-[#0051FE] w-[139px] h-[41px] rounded-[8px] text-[#FFFFFF] font-bold text-[14px] mt-[44px]">
                    Save Changes
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          {!isVA && (
            <TabsContent
              value="security"
              className="space-y-6 bg-[#FFFFFF] mt-0 pt-0">
              <Card className="glass-card border-none ">
                <CardContent className="space-y-6">
                  {/* Data Export Section */}
                  <DataExportSection />

                  {/* Audit Logs Section */}
                  <AuditLogsSection />

                  {/* Account Deletion Section */}
                  <AccountDeletionSection />
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* VA Access Control Tab */}
          {!isVA && (
            <TabsContent value="va-access" className="space-y-6">
              <VAAccessControl />
            </TabsContent>
          )}
        </Tabs>
      </div>

      {/* Privacy Policy Modal */}
      <PrivacyPolicyModal
        open={showPrivacyModal}
        onOpenChange={setShowPrivacyModal}
        onConsentGranted={() => {
          setHasValidConsent(true);
          checkConsent();
        }}
      />
    </div>
  );
};

export default Settings;
