import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UserPlus, Shield, UserCheck, Mail, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/axios";

export default function UserManagement() {
  const { toast } = useToast();
  
  // VA Assistant form state
  const [showAddVAModal, setShowAddVAModal] = useState(false);
  const [vaFormData, setVaFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    mobile_number: ""
  });
  const [isAddingVA, setIsAddingVA] = useState(false);

  // User lists state
  const [vaAssistants, setVaAssistants] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [contractors, setContractors] = useState([]);
  const [loadingVAs, setLoadingVAs] = useState(false);
  const [loadingAdmins, setLoadingAdmins] = useState(false);
  const [loadingContractors, setLoadingContractors] = useState(false);

  // Fetch VA Assistants from API
  const fetchVAAssistants = async () => {
    setLoadingVAs(true);
    try {
      console.log("Fetching VA Assistants...");
      const response = await api.get("/va-assistants");
      console.log("VA API Response:", response.data);
      
      if (response.data.success) {
        const vaData = response.data.data?.va_assistants || response.data.va_assistants || response.data.data || [];
        console.log("VA Data to set:", vaData);
        setVaAssistants(Array.isArray(vaData) ? vaData : []);
      } else {
        console.log("API response not successful:", response.data);
        setVaAssistants([]);
      }
    } catch (error) {
      console.error("Error fetching VA Assistants:", error);
      toast({
        title: "Error",
        description: "Failed to load VA Assistants",
        variant: "destructive"
      });
      setVaAssistants([]);
    } finally {
      setLoadingVAs(false);
    }
  };

  // Fetch Admins from API
  const fetchAdmins = async () => {
    setLoadingAdmins(true);
    try {
      console.log("Fetching Admins...");
      const response = await api.get("/users/by-role/admin");
      console.log("Admins API Response:", response.data);
      
      if (response.data.success) {
        const adminData = response.data.data || [];
        console.log("Admin Data to set:", adminData);
        setAdmins(Array.isArray(adminData) ? adminData : []);
      } else {
        console.log("API response not successful:", response.data);
        setAdmins([]);
      }
    } catch (error) {
      console.error("Error fetching Admins:", error);
      toast({
        title: "Error",
        description: "Failed to load Admins",
        variant: "destructive"
      });
      setAdmins([]);
    } finally {
      setLoadingAdmins(false);
    }
  };

  // Fetch Contractors from API
  const fetchContractors = async () => {
    setLoadingContractors(true);
    try {
      console.log("Fetching Contractors...");
      const response = await api.get("/users/by-role/contractor");
      console.log("Contractors API Response:", response.data);
      
      if (response.data.success) {
        const contractorData = response.data.data || [];
        console.log("Contractor Data to set:", contractorData);
        setContractors(Array.isArray(contractorData) ? contractorData : []);
      } else {
        console.log("API response not successful:", response.data);
        setContractors([]);
      }
    } catch (error) {
      console.error("Error fetching Contractors:", error);
      toast({
        title: "Error",
        description: "Failed to load Contractors",
        variant: "destructive"
      });
      setContractors([]);
    } finally {
      setLoadingContractors(false);
    }
  };

  // Resend invitation to VA
  const resendInvite = async (vaId) => {
    try {
      await api.post(`/va-assistants/${vaId}/resend-invitation`);
      toast({ 
        title: "Invitation resent", 
        description: "The VA has been re-invited." 
      });
      fetchVAAssistants(); // Refresh the list
    } catch (error) {
      console.error("Error resending invite:", error);
      toast({ 
        title: "Error", 
        description: "Failed to resend invitation", 
        variant: "destructive" 
      });
    }
  };

  // Load VA Assistants on component mount
  useEffect(() => {
    fetchVAAssistants();
    fetchAdmins();
    fetchContractors();
  }, []);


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

  const userStats = {
    total: vaAssistants.length + admins.length + contractors.length,
    va: vaAssistants.length,
    admins: admins.length,
    contractors: contractors.length,
    active: vaAssistants.filter(u => u.status === 'active').length + 
            admins.filter(u => u.status === 'active' || u.emailVerified).length + 
            contractors.filter(u => u.status === 'active' || u.emailVerified).length,
  };

  return (
    <div className="min-h-screen bg-gradient-secondary/20">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-hero rounded-3xl mx-6 mb-8 shadow-hero">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-transparent to-secondary/20" />
        <div className="relative p-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-primary rounded-2xl flex items-center justify-center shadow-glow">
                <Shield className="h-7 w-7 text-white" />
              </div>
              <div>
                                 <h1 className="text-3xl font-bold text-card-foreground">User Management</h1>
                 <p className="text-muted-foreground mt-1">Manage all users: VA Assistants, Admins, and Contractors</p>
              </div>
            </div>
            
            <div className="flex gap-3">
                             {/* Add VA Assistant Button */}
               <Dialog open={showAddVAModal} onOpenChange={setShowAddVAModal}>
                 <DialogTrigger asChild>
                   <Button className="bg-gradient-primary hover:opacity-90 transition-all hover-scale shadow-glow text-white">
                     <UserPlus className="h-4 w-4 mr-2" />
                     Add VA Assistant
                   </Button>
                 </DialogTrigger>
                 <DialogContent className="sm:max-w-[425px]">
                   <DialogHeader>
                     <DialogTitle>Add VA Assistant</DialogTitle>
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
                       className="bg-green-600 hover:bg-green-700"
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
               </Dialog>


            </div>
          </div>
        </div>
      </div>

      <div className="animate-fade-in space-y-6 px-6">
                          {/* Stats Cards */}
         <div className="grid gap-6 md:grid-cols-5">
           <Card className="glass-card hover:shadow-glow transition-all duration-300 border-border/50">
             <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
               <CardTitle className="text-sm font-medium text-muted-foreground">Total Users</CardTitle>
               <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                 <Shield className="h-4 w-4 text-blue-600" />
               </div>
             </CardHeader>
             <CardContent>
               <div className="text-2xl font-bold">{userStats.total}</div>
             </CardContent>
           </Card>
           
           <Card className="glass-card hover:shadow-glow transition-all duration-300 border-border/50">
             <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
               <CardTitle className="text-sm font-medium text-muted-foreground">VA Assistants</CardTitle>
               <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center">
                 <Shield className="h-4 w-4 text-green-600" />
               </div>
             </CardHeader>
             <CardContent>
               <div className="text-2xl font-bold text-green-600">{userStats.va}</div>
             </CardContent>
           </Card>
           
           <Card className="glass-card hover:shadow-glow transition-all duration-300 border-border/50">
             <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
               <CardTitle className="text-sm font-medium text-muted-foreground">Admins</CardTitle>
               <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center">
                 <Shield className="h-4 w-4 text-purple-600" />
               </div>
             </CardHeader>
             <CardContent>
               <div className="text-2xl font-bold text-purple-600">{userStats.admins}</div>
             </CardContent>
           </Card>
           
           <Card className="glass-card hover:shadow-glow transition-all duration-300 border-border/50">
             <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
               <CardTitle className="text-sm font-medium text-muted-foreground">Contractors</CardTitle>
               <div className="w-8 h-8 bg-orange-50 rounded-lg flex items-center justify-center">
                 <Shield className="h-4 w-4 text-orange-600" />
               </div>
             </CardHeader>
             <CardContent>
               <div className="text-2xl font-bold text-orange-600">{userStats.contractors}</div>
             </CardContent>
           </Card>

           <Card className="glass-card hover:shadow-glow transition-all duration-300 border-border/50">
             <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
               <CardTitle className="text-sm font-medium text-muted-foreground">Active Users</CardTitle>
               <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center">
                 <UserCheck className="h-4 w-4 text-indigo-600" />
               </div>
             </CardHeader>
             <CardContent>
               <div className="text-2xl font-bold text-indigo-600">{userStats.active}</div>
             </CardContent>
           </Card>
         </div>

        {/* VA Assistants List */}
        <Card className="glass-card border-border/50 shadow-card">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center">
                    <Shield className="h-4 w-4 text-green-600" />
                  </div>
                  VA Assistants
                </CardTitle>
                <CardDescription className="mt-1">
                  Manage your virtual assistants and their access permissions
                </CardDescription>
              </div>
              <Button 
                onClick={fetchVAAssistants} 
                variant="outline" 
                className="hover-scale"
                disabled={loadingVAs}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loadingVAs ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loadingVAs ? (
              <div className="text-center py-8">
                <RefreshCw className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
                <p className="mt-2 text-muted-foreground">Loading VA Assistants...</p>
              </div>
            ) : vaAssistants.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">No VA Assistants Yet</p>
                <p className="text-sm">Click "Add VA Assistant" to invite your first virtual assistant.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {vaAssistants.map((va) => (
                  <div key={va.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border border-border/30">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={va.avatar_url} />
                        <AvatarFallback className="bg-green-500/20 text-green-600 text-sm">
                          {va.first_name?.charAt(0)}{va.last_name?.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h4 className="font-medium">{va.first_name} {va.last_name}</h4>
                        <p className="text-sm text-muted-foreground">{va.email}</p>
                        <p className="text-xs text-muted-foreground">{va.mobile_number}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        va.status === "active" ? "bg-green-100 text-green-800" :
                        va.status === "invited" ? "bg-yellow-100 text-yellow-800" :
                        "bg-gray-100 text-gray-800"
                      }`}>
                        {va.status === "invited" ? "Pending" : 
                         va.status === "active" ? "Approved" : 
                         va.status === "inactive" ? "Inactive" : 
                         va.status?.charAt(0).toUpperCase() + va.status?.slice(1) || "Unknown"}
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

         {/* Admins List */}
         <Card className="glass-card border-border/50 shadow-card">
           <CardHeader className="pb-4">
             <div className="flex items-center justify-between">
               <div>
                 <CardTitle className="text-xl flex items-center gap-3">
                   <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center">
                     <Shield className="h-4 w-4 text-purple-600" />
                   </div>
                   Administrators
                 </CardTitle>
                 <CardDescription className="mt-1">
                   Manage administrator accounts and permissions
                 </CardDescription>
               </div>
               <Button 
                 onClick={fetchAdmins} 
                 variant="outline" 
                 className="hover-scale"
                 disabled={loadingAdmins}
               >
                 <RefreshCw className={`h-4 w-4 mr-2 ${loadingAdmins ? 'animate-spin' : ''}`} />
                 Refresh
               </Button>
             </div>
           </CardHeader>
           <CardContent>
             {loadingAdmins ? (
               <div className="text-center py-8">
                 <RefreshCw className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
                 <p className="mt-2 text-muted-foreground">Loading Administrators...</p>
               </div>
             ) : admins.length === 0 ? (
               <div className="text-center py-8 text-muted-foreground">
                 <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
                 <p className="text-lg font-medium">No Administrators Found</p>
                 <p className="text-sm">Administrators will appear here when they are added to the system.</p>
               </div>
             ) : (
               <div className="space-y-3">
                 {admins.map((admin) => (
                   <div key={admin.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border border-border/30">
                     <div className="flex items-center gap-3">
                       <Avatar className="h-10 w-10">
                         <AvatarImage src={admin.profile?.avatarUrl} />
                         <AvatarFallback className="bg-purple-500/20 text-purple-600 text-sm">
                           {admin.profile?.firstName?.charAt(0)}{admin.profile?.lastName?.charAt(0)}
                         </AvatarFallback>
                       </Avatar>
                       <div>
                         <h4 className="font-medium">
                           {admin.profile?.firstName} {admin.profile?.lastName}
                         </h4>
                         <p className="text-sm text-muted-foreground">{admin.email}</p>
                         <p className="text-xs text-muted-foreground">Role: {admin.profile?.role}</p>
                       </div>
                     </div>
                     <div className="flex items-center gap-3">
                       <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                         admin.emailVerified ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                       }`}>
                         {admin.emailVerified ? "Verified" : "Pending"}
                       </span>
                       {admin.lastSignIn && (
                         <span className="text-xs text-muted-foreground">
                           Last Login: {new Date(admin.lastSignIn).toLocaleDateString()}
                         </span>
                       )}
                     </div>
                   </div>
                 ))}
               </div>
             )}
           </CardContent>
         </Card>

         {/* Contractors List */}
         <Card className="glass-card border-border/50 shadow-card">
           <CardHeader className="pb-4">
             <div className="flex items-center justify-between">
               <div>
                 <CardTitle className="text-xl flex items-center gap-3">
                   <div className="w-8 h-8 bg-orange-500/20 rounded-lg flex items-center justify-center">
                     <Shield className="h-4 w-4 text-orange-600" />
                   </div>
                   Contractors
                 </CardTitle>
                 <CardDescription className="mt-1">
                   Manage contractor accounts and services
                 </CardDescription>
               </div>
               <Button 
                 onClick={fetchContractors} 
                 variant="outline" 
                 className="hover-scale"
                 disabled={loadingContractors}
               >
                 <RefreshCw className={`h-4 w-4 mr-2 ${loadingContractors ? 'animate-spin' : ''}`} />
                 Refresh
               </Button>
             </div>
           </CardHeader>
           <CardContent>
             {loadingContractors ? (
               <div className="text-center py-8">
                 <RefreshCw className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
                 <p className="mt-2 text-muted-foreground">Loading Contractors...</p>
               </div>
             ) : contractors.length === 0 ? (
               <div className="text-center py-8 text-muted-foreground">
                 <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
                 <p className="text-lg font-medium">No Contractors Found</p>
                 <p className="text-sm">Contractors will appear here when they are added to the system.</p>
               </div>
             ) : (
               <div className="space-y-3">
                 {contractors.map((contractor) => (
                   <div key={contractor.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border border-border/30">
                     <div className="flex items-center gap-3">
                       <Avatar className="h-10 w-10">
                         <AvatarImage src={contractor.profile?.avatarUrl} />
                         <AvatarFallback className="bg-orange-500/20 text-orange-600 text-sm">
                           {contractor.profile?.firstName?.charAt(0)}{contractor.profile?.lastName?.charAt(0)}
                         </AvatarFallback>
                       </Avatar>
                       <div>
                         <h4 className="font-medium">
                           {contractor.profile?.firstName} {contractor.profile?.lastName}
                         </h4>
                         <p className="text-sm text-muted-foreground">{contractor.email}</p>
                         <p className="text-xs text-muted-foreground">Role: {contractor.profile?.role}</p>
                       </div>
                     </div>
                     <div className="flex items-center gap-3">
                       <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                         contractor.emailVerified ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                       }`}>
                         {contractor.emailVerified ? "Verified" : "Pending"}
                       </span>
                       {contractor.lastSignIn && (
                         <span className="text-xs text-muted-foreground">
                           Last Login: {new Date(contractor.lastSignIn).toLocaleDateString()}
                         </span>
                       )}
                     </div>
                   </div>
                 ))}
               </div>
             )}
           </CardContent>
         </Card>
       </div>
     </div>
   );
}