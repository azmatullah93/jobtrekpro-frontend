import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/axios";
import {
  Briefcase,
  Calendar,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Clock,
  Edit,
  Eye,
  Mail,
  MessageSquare,
  Plus,
  RotateCcw,
  Shield,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import React, { useEffect, useState } from "react";

interface Permission {
  id: string;
  name: string;
  description?: string;
  enabled: boolean;
  icon: React.ReactNode;
}

interface PermissionCategory {
  id: string;
  name: string;
  description: string;
  permissions: Permission[];
  parentEnabled: boolean;
}

const VAAccessControl: React.FC = () => {
  const { toast } = useToast();
  const [showAddVAModal, setShowAddVAModal] = useState(false);
  const [vaFormData, setVaFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    mobile_number: "",
  });

  const [collapsedCategories, setCollapsedCategories] = useState<
    Record<string, boolean>
  >({
    core: false,
    client_management: false,
    job_management: false,
  });
  const [isAddingVA, setIsAddingVA] = useState(false);
  const [vaAssistants, setVaAssistants] = useState<any[]>([]);
  const [isLoadingVAs, setIsLoadingVAs] = useState(false);

  const [permissions, setPermissions] = useState<PermissionCategory[]>([
    {
      id: "core",
      name: "Core Access",
      description: "Basic system access and navigation",
      parentEnabled: true,
      permissions: [
        // {
        //   id: "core_access",
        //   name: "Core Access",
        //   description: "Basic system access",
        //   enabled: true,
        //   icon: <Shield className="h-4 w-4" />,
        // },
        {
          id: "dashboard_access",
          name: "Dashboard Access",
          description: "Access to main dashboard",
          enabled: false,
          icon: <Briefcase className="h-4 w-4" />,
        },
        {
          id: "calendar_access",
          name: "Calendar Access",
          description: "View and manage calendar",
          enabled: true,
          icon: <Calendar className="h-4 w-4" />,
        },
        {
          id: "inbox_messaging",
          name: "Inbox & Messaging",
          description: "Access to communication tools",
          enabled: true,
          icon: <MessageSquare className="h-4 w-4" />,
        },
      ],
    },
    {
      id: "client_management",
      name: "Client Management",
      description: "Manage client relationships and data",
      parentEnabled: false,
      permissions: [
        // {
        //   id: "client_management_parent",
        //   name: "Client Management",
        //   description: "Overall client management access",
        //   enabled: false,
        //   icon: <Users className="h-4 w-4" />,
        // },
        {
          id: "view_client_list",
          name: "View Client List",
          description: "See list of all clients",
          enabled: false,
          icon: <Eye className="h-4 w-4" />,
        },
        {
          id: "view_client_profiles",
          name: "View Client Profiles",
          description: "Access contact, history, and notes",
          enabled: false,
          icon: <Eye className="h-4 w-4" />,
        },
        {
          id: "edit_client_info",
          name: "Edit Client Info",
          description: "Modify client information",
          enabled: false,
          icon: <Edit className="h-4 w-4" />,
        },
        {
          id: "add_new_client",
          name: "Add New Client",
          description: "Create new client accounts",
          enabled: false,
          icon: <Plus className="h-4 w-4" />,
        },
        {
          id: "delete_clients",
          name: "Delete Clients",
          description: "Remove client accounts",
          enabled: false,
          icon: <Trash2 className="h-4 w-4" />,
        },
      ],
    },
    {
      id: "job_management",
      name: "Job Management",
      description: "Create, manage, and track jobs",
      parentEnabled: true,
      permissions: [
        // {
        //   id: "job_management_parent",
        //   name: "Job Management",
        //   description: "Overall job management access",
        //   enabled: true,
        //   icon: <Briefcase className="h-4 w-4" />,
        // },
        {
          id: "view_assigned_jobs",
          name: "View Assigned Jobs",
          description: "See jobs assigned to you",
          enabled: false,
          icon: <Eye className="h-4 w-4" />,
        },
        {
          id: "create_jobs",
          name: "Create Jobs",
          description: "Create new job assignments",
          enabled: true,
          icon: <Plus className="h-4 w-4" />,
        },
        {
          id: "edit_jobs",
          name: "Edit Jobs",
          description: "Modify existing job details",
          enabled: true,
          icon: <Edit className="h-4 w-4" />,
        },
        {
          id: "cancel_delete_jobs",
          name: "Cancel/Delete Jobs",
          description: "Cancel or remove jobs",
          enabled: true,
          icon: <Trash2 className="h-4 w-4" />,
        },
        {
          id: "reschedule_jobs",
          name: "Reschedule Jobs",
          description: "Change job timing",
          enabled: true,
          icon: <RotateCcw className="h-4 w-4" />,
        },
        {
          id: "update_job_status",
          name: "Update Job Status",
          description: "Mark jobs as On My Way, Start, Finish",
          enabled: true,
          icon: <CheckCircle className="h-4 w-4" />,
        },
      ],
    },
  ]);

  const handlePermissionToggle = (
    categoryId: string,
    permissionId: string,
    enabled: boolean,
  ) => {
    setPermissions((prev) =>
      prev.map((category) => {
        if (category.id === categoryId) {
          return {
            ...category,
            permissions: category.permissions.map((permission) => {
              if (permission.id === permissionId) {
                return { ...permission, enabled };
              }
              return permission;
            }),
          };
        }
        return category;
      }),
    );
  };

  const handleCategoryToggle = (categoryId: string, enabled: boolean) => {
    setPermissions((prev) =>
      prev.map((category) => {
        if (category.id === categoryId) {
          return {
            ...category,
            parentEnabled: enabled,
            permissions: category.permissions.map((permission) => ({
              ...permission,
              enabled: permission.id.includes("_parent")
                ? enabled
                : permission.enabled,
            })),
          };
        }
        return category;
      }),
    );
  };

  const handleAddVA = async () => {
    if (
      !vaFormData.first_name ||
      !vaFormData.last_name ||
      !vaFormData.email ||
      !vaFormData.mobile_number
    ) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setIsAddingVA(true);
    try {
      // Call the backend API to create VA Assistant
      const response = await api.post("/va-assistants", vaFormData);

      if (response.data.success) {
        toast({
          title: "Success",
          description:
            "VA Assistant added successfully! They will receive an email invitation to set up their password.",
        });

        // Reset form and close modal
        setVaFormData({
          first_name: "",
          last_name: "",
          email: "",
          mobile_number: "",
        });
        setShowAddVAModal(false);

        // Refresh the VA Assistants list
        fetchVAAssistants();
      } else {
        throw new Error(response.data.message || "Failed to add VA Assistant");
      }
    } catch (error: unknown) {
      console.error("Error adding VA Assistant:", error);

      let errorMessage = "Failed to add VA Assistant";
      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (
        typeof error === "object" &&
        error !== null &&
        "response" in error
      ) {
        const axiosError = error as any;
        if (axiosError.response?.data?.message) {
          errorMessage = axiosError.response.data.message;
        } else if (axiosError.response?.status === 401) {
          errorMessage = "Unauthorized. Please log in again.";
        } else if (axiosError.response?.status === 400) {
          errorMessage = "Invalid data. Please check your input.";
        }
      }

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsAddingVA(false);
    }
  };

  const resetVaForm = () => {
    setVaFormData({
      first_name: "",
      last_name: "",
      email: "",
      mobile_number: "",
    });
  };

  const toggleCategory = (categoryId: string) => {
    setCollapsedCategories((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  };

  const fetchVAAssistants = async () => {
    setIsLoadingVAs(true);
    try {
      const response = await api.get("/va-assistants");
      if (response.data.success) {
        setVaAssistants(response.data.data.va_assistants || []);
      }
    } catch (error) {
      console.error("Error fetching VA Assistants:", error);
      toast({
        title: "Error",
        description: "Failed to load VA Assistants",
        variant: "destructive",
      });
    } finally {
      setIsLoadingVAs(false);
    }
  };

  useEffect(() => {
    fetchVAAssistants();
  }, []);

  const formatStatus = (status?: string) => {
    if (!status) return "Unknown";
    if (status === "invited") return "Pending";
    if (status === "active") return "Approved";
    if (status === "inactive") return "Inactive";
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const statusBadgeClasses = (status?: string) => {
    if (status === "active") return "bg-green-100 text-green-800";
    if (status === "invited") return "bg-yellow-100 text-yellow-800";
    if (status === "inactive") return "bg-gray-100 text-gray-800";
    return "bg-gray-100 text-gray-800";
  };

  const resendInvite = async (vaId: string) => {
    try {
      await api.post(`/va-assistants/${vaId}/resend-invitation`);
      toast({
        title: "Invitation resent",
        description: "The VA has been re-invited.",
      });
      fetchVAAssistants();
    } catch (error) {
      console.error("Error resending invite:", error);
      toast({
        title: "Error",
        description: "Failed to resend invitation",
        variant: "destructive",
      });
    }
  };

  // Add separator after Inbox & Messaging section
  const permissionsWithSeparator = [];

  permissions.forEach((category, index) => {
    permissionsWithSeparator.push(category);

    // Add separator after the first category (Inbox & Messaging)
   
  });

  return (
    <div className="">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="space-y-1 mt-6 ml-6">
          <div className="flex items-center gap-2">
            <div className="flex items-center w-[22.86px] h-[22.86px] rounded-[4px] justify-center border-2 border-[#D1D5DB]">
              <img
                src="/assets/images/business-info.svg"
                className="h-[18px] w-[18px] text-blue-600 pr-[2.38px] pl-[2.48px] pt-[2.26px] pb-[2.6px]"
              />
            </div>
            <h2 className="font-semibold text-[24px] text-[#000000]">
              VA Access Control
            </h2>
          </div>
          <p className="text-[#6B7280] font-regular text-[14px] pl-8">
            Update your business details and branding
          </p>
        </div>

        {/* Add VA Assistant Button */}
        {/* <Dialog open={showAddVAModal} onOpenChange={setShowAddVAModal}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 text-white">
              <UserPlus className="h-4 w-4 mr-2" />
              Add VA Assistant
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add VA Assistant</DialogTitle>
              <DialogDescription>
                Add a new VA assistant. They will receive an email invitation to set up their password.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="va-first-name">First Name *</Label>
                  <Input
                    id="va-first-name"
                    value={vaFormData.first_name}
                    onChange={(e) => setVaFormData({ ...vaFormData, first_name: e.target.value })}
                    placeholder="First name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="va-last-name">Last Name *</Label>
                  <Input
                    id="va-last-name"
                    value={vaFormData.last_name}
                    onChange={(e) => setVaFormData({ ...vaFormData, last_name: e.target.value })}
                    placeholder="Last name"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="va-email">Email *</Label>
                <Input
                  id="va-email"
                  type="email"
                  value={vaFormData.email}
                  onChange={(e) => setVaFormData({ ...vaFormData, email: e.target.value })}
                  placeholder="email@example.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="va-mobile">Mobile Number *</Label>
                <Input
                  id="va-mobile"
                  value={vaFormData.mobile_number}
                  onChange={(e) => setVaFormData({ ...vaFormData, mobile_number: e.target.value })}
                  placeholder="(555) 123-4567"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  resetVaForm();
                  setShowAddVAModal(false);
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleAddVA}
                disabled={isAddingVA}
                className="bg-primary hover:bg-primary/90"
              >
                {isAddingVA ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Adding...
                  </>
                ) : (
                  <>
                    <Mail className="h-4 w-4 mr-2" />
                    Send Invitation
                  </>
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog> */}
      </div>

      {/* Permissions Table */}
      <Card className="glass-card border-none w-[96%] mx-auto">
        <CardHeader className="bg-[#F6F7F9] h-[48px] rounded-[8px] flex flex-row items-center justify-between mb-[13px] px-6">
          <CardTitle className="text-[#6B7280] uppercase text-[10px] font-bold">
            Feature
          </CardTitle>
          <CardDescription className="text-[#6B7280] uppercase text-[10px] font-bold">
            Permission
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <div className="space-y-[5px]">
            {permissionsWithSeparator.map((item) => { 
              return (
                <div key={item.id} className="space-y-[5px]">
                  <Collapsible open={!collapsedCategories[item.id]}>
                    {/* Category Header */}
                    <CollapsibleTrigger asChild>
                      <div
                        className="flex items-center justify-between w-full h-[31px] pt-[3.5px] pr-[44px] pb-[2.5px] pl-[20px] hover:bg-muted/40 transition-colors cursor-pointer"
                        onClick={() => toggleCategory(item.id)}>
                        <div className="flex items-center gap-3">
                          {collapsedCategories[item.id] ? (
                            <ChevronDown className="h-5 w-5 text-blue-600" />
                          ) : (
                            <ChevronUp className="h-5 w-5 text-blue-600" />
                          )}
                          <div>
                            <h1 className="font-medium text-[12px] text-[#000000]">
                              {item.name}
                            </h1>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Switch
                            id={`category-${item.id}`}
                            checked={item.parentEnabled}
                            onCheckedChange={(enabled) =>
                              handleCategoryToggle(item.id, enabled)
                            }
                            onClick={(e) => e.stopPropagation()}
                            className="data-[state=checked]:bg-green-600 data-[state=unchecked]:bg-gray-200 h-5 w-9"
                          />
                        </div>
                      </div>
                    </CollapsibleTrigger>
                    {/* Permissions List */}
                    <CollapsibleContent>
                      <div className="space-y-[5px]">
                        {item.permissions.map((permission) => (
                          <div
                            key={permission.id}
                            className="flex items-center justify-between w-full h-[31px] pt-[3.5px] pr-[44px] pb-[2.5px] pl-[20px] bg-[#F6F7F9] border border-border/30">
                            <div>
                              <h4
                                className={`font-medium text-[12px] ${
                                  permission.enabled
                                    ? "text-[#000000]"
                                    : "text-[#6B7280]"
                                }`}>
                                {permission.name}
                              </h4>
                            </div>
                            <div className="flex items-center gap-3">
                              <Switch
                                id={`permission-${permission.id}`}
                                checked={permission.enabled}
                                onCheckedChange={(enabled) =>
                                  handlePermissionToggle(
                                    item.id,
                                    permission.id,
                                    enabled,
                                  )
                                }
                                disabled={permission.id.includes("_parent")}
                                className="data-[state=checked]:bg-green-600 data-[state=unchecked]:bg-gray-200 h-5 w-9"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </CollapsibleContent>
                    <div className="h-px bg-[#DCDDDF] w-full mt-[13px] mb-[13px] mx-auto "></div>{" "}
                  </Collapsible>
                </div>
              );
            })}
          </div>
          {/* <div className="h-px bg-[#DCDDDF] w-full mt-[13px] mx-auto "></div>{" "} */}
        </CardContent>
      </Card>
    </div>
  );
};

export default VAAccessControl;
