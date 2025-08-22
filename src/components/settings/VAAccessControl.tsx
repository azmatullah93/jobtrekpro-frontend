import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/axios";
import { Briefcase, Calendar, CheckCircle, ChevronDown, ChevronUp, Clock, Edit, Eye, Mail, MessageSquare, Plus, RotateCcw, Shield, Trash2, UserPlus, Users } from "lucide-react";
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
    mobile_number: ""
  });

  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({
    core: false,
    client_management: false,
    job_management: false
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
        {
          id: "core_access",
          name: "Core Access",
          description: "Basic system access",
          enabled: true,
          icon: <Shield className="h-4 w-4" />
        },
        {
          id: "dashboard_access",
          name: "Dashboard Access",
          description: "Access to main dashboard",
          enabled: false,
          icon: <Briefcase className="h-4 w-4" />
        },
        {
          id: "calendar_access",
          name: "Calendar Access",
          description: "View and manage calendar",
          enabled: true,
          icon: <Calendar className="h-4 w-4" />
        },
        {
          id: "inbox_messaging",
          name: "Inbox & Messaging",
          description: "Access to communication tools",
          enabled: true,
          icon: <MessageSquare className="h-4 w-4" />
        }
      ]
    },
    {
      id: "client_management",
      name: "Client Management",
      description: "Manage client relationships and data",
      parentEnabled: false,
      permissions: [
        {
          id: "client_management_parent",
          name: "Client Management",
          description: "Overall client management access",
          enabled: false,
          icon: <Users className="h-4 w-4" />
        },
        {
          id: "view_client_list",
          name: "View Client List",
          description: "See list of all clients",
          enabled: false,
          icon: <Eye className="h-4 w-4" />
        },
        {
          id: "view_client_profiles",
          name: "View Client Profiles",
          description: "Access contact, history, and notes",
          enabled: false,
          icon: <Eye className="h-4 w-4" />
        },
        {
          id: "edit_client_info",
          name: "Edit Client Info",
          description: "Modify client information",
          enabled: false,
          icon: <Edit className="h-4 w-4" />
        },
        {
          id: "add_new_client",
          name: "Add New Client",
          description: "Create new client accounts",
          enabled: false,
          icon: <Plus className="h-4 w-4" />
        },
        {
          id: "delete_clients",
          name: "Delete Clients",
          description: "Remove client accounts",
          enabled: false,
          icon: <Trash2 className="h-4 w-4" />
        }
      ]
    },
    {
      id: "job_management",
      name: "Job Management",
      description: "Create, manage, and track jobs",
      parentEnabled: true,
      permissions: [
        {
          id: "job_management_parent",
          name: "Job Management",
          description: "Overall job management access",
          enabled: true,
          icon: <Briefcase className="h-4 w-4" />
        },
        {
          id: "view_assigned_jobs",
          name: "View Assigned Jobs",
          description: "See jobs assigned to you",
          enabled: false,
          icon: <Eye className="h-4 w-4" />
        },
        {
          id: "create_jobs",
          name: "Create Jobs",
          description: "Create new job assignments",
          enabled: true,
          icon: <Plus className="h-4 w-4" />
        },
        {
          id: "edit_jobs",
          name: "Edit Jobs",
          description: "Modify existing job details",
          enabled: true,
          icon: <Edit className="h-4 w-4" />
        },
        {
          id: "cancel_delete_jobs",
          name: "Cancel/Delete Jobs",
          description: "Cancel or remove jobs",
          enabled: true,
          icon: <Trash2 className="h-4 w-4" />
        },
        {
          id: "reschedule_jobs",
          name: "Reschedule Jobs",
          description: "Change job timing",
          enabled: true,
          icon: <RotateCcw className="h-4 w-4" />
        },
        {
          id: "update_job_status",
          name: "Update Job Status",
          description: "Mark jobs as On My Way, Start, Finish",
          enabled: true,
          icon: <CheckCircle className="h-4 w-4" />
        }
      ]
    }
  ]);

  const handlePermissionToggle = (categoryId: string, permissionId: string, enabled: boolean) => {
    setPermissions(prev => prev.map(category => {
      if (category.id === categoryId) {
        return {
          ...category,
          permissions: category.permissions.map(permission => {
            if (permission.id === permissionId) {
              return { ...permission, enabled };
            }
            return permission;
          })
        };
      }
      return category;
    }));
  };

  const handleCategoryToggle = (categoryId: string, enabled: boolean) => {
    setPermissions(prev => prev.map(category => {
      if (category.id === categoryId) {
        return {
          ...category,
          parentEnabled: enabled,
          permissions: category.permissions.map(permission => ({
            ...permission,
            enabled: permission.id.includes('_parent') ? enabled : permission.enabled
          }))
        };
      }
      return category;
    }));
  };

  const savePermissions = () => {
    // TODO: Backend integration - save permissions
    console.log('Saving permissions:', permissions);
    toast({
      title: "Success",
      description: "Permissions saved successfully!"
    });
  };

  const handleAddVA = async () => {
    if (!vaFormData.first_name || !vaFormData.last_name || !vaFormData.email || !vaFormData.mobile_number) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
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
          description: "VA Assistant added successfully! They will receive an email invitation to set up their password."
        });

        // Reset form and close modal
        setVaFormData({
          first_name: "",
          last_name: "",
          email: "",
          mobile_number: ""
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
      } else if (typeof error === "object" && error !== null && "response" in error) {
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
        variant: "destructive"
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
      mobile_number: ""
    });
  };

  const toggleCategory = (categoryId: string) => {
    setCollapsedCategories(prev => ({
      ...prev,
      [categoryId]: !prev[categoryId]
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
        variant: "destructive"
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
      toast({ title: "Invitation resent", description: "The VA has been re-invited." });
      fetchVAAssistants();
    } catch (error) {
      console.error("Error resending invite:", error);
      toast({ title: "Error", description: "Failed to resend invitation", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
            <Clock className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-card-foreground">VA Access Control</h2>
            <p className="text-muted-foreground">Allow and control access of features here.</p>
          </div>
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
      <Card className="glass-card border-border/50">
        <CardHeader>
          <CardTitle>Feature Permissions</CardTitle>
          <CardDescription>
            Manage access to various system features and capabilities
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {permissions.map((category) => (
              <Collapsible key={category.id} open={!collapsedCategories[category.id]}>
                {/* Category Header */}
                <CollapsibleTrigger asChild>
                  <div
                    className="flex items-center justify-between p-4 bg-muted/30 rounded-lg hover:bg-muted/40 transition-colors cursor-pointer"
                    onClick={() => toggleCategory(category.id)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center">
                        {category.permissions[0]?.icon}
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{category.name}</h3>
                        <p className="text-sm text-muted-foreground">{category.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Switch
                        id={`category-${category.id}`}
                        checked={category.parentEnabled}
                        onCheckedChange={(enabled) => handleCategoryToggle(category.id, enabled)}
                        onClick={(e) => e.stopPropagation()}
                      />
                      <Label htmlFor={`category-${category.id}`} className="text-sm font-medium">
                        {category.parentEnabled ? 'Enabled' : 'Disabled'}
                      </Label>
                      {collapsedCategories[category.id] ? (
                        <ChevronDown className="h-5 w-5 text-muted-foreground" />
                      ) : (
                        <ChevronUp className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                  </div>
                </CollapsibleTrigger>

                {/* Permissions List */}
                <CollapsibleContent>
                  <div className="ml-8 space-y-3 mt-4">
                    {category.permissions.map((permission) => (
                      <div key={permission.id} className="flex items-center justify-between p-3 bg-background/50 rounded-lg border border-border/30">
                        <div className="flex items-center gap-3">
                          <div className="w-6 h-6 bg-muted/50 rounded flex items-center justify-center">
                            {permission.icon}
                          </div>
                          <div>
                            <h4 className="font-medium">{permission.name}</h4>
                            {permission.description && (
                              <p className="text-sm text-muted-foreground">{permission.description}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Switch
                            id={`permission-${permission.id}`}
                            checked={permission.enabled}
                            onCheckedChange={(enabled) => handlePermissionToggle(category.id, permission.id, enabled)}
                            disabled={permission.id.includes('_parent')}
                          />
                          <Label htmlFor={`permission-${permission.id}`} className="text-sm font-medium">
                            {permission.enabled ? 'Allowed' : 'Denied'}
                          </Label>
                        </div>
                      </div>
                    ))}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          onClick={savePermissions}
          className="bg-primary hover:bg-primary/90 text-white"
        >
          Save Permissions
        </Button>
      </div>

      {/* VA Assistants List */}
      <Card className="glass-card border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center">
              <Users className="h-4 w-4 text-green-600" />
            </div>
            VA Assistants
          </CardTitle>
          <CardDescription>
            Manage your virtual assistants and their access permissions
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingVAs ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading VA Assistants...</p>
            </div>
          ) : vaAssistants.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">No VA Assistants Yet</p>
              <p className="text-sm">Click "Add VA Assistant" to invite your first virtual assistant.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {vaAssistants.map((va) => (
                <div key={va.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border border-border/30">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium">{va.first_name} {va.last_name}</h4>
                      <p className="text-sm text-muted-foreground">{va.email}</p>
                      <p className="text-xs text-muted-foreground">{va.mobile_number}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusBadgeClasses(va.status)}`}>
                      {formatStatus(va.status)}
                    </span>
                    {va.invited_at && (
                      <span className="text-xs text-muted-foreground">
                        Invited: {new Date(va.invited_at).toLocaleDateString()}
                      </span>
                    )}
                    {va.status === 'invited' && (
                      <Button size="sm" variant="outline" onClick={() => resendInvite(va.id)}>
                        <Mail className="h-3 w-3 mr-1" /> Resend Invite
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default VAAccessControl;
