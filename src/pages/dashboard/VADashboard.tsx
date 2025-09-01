import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/axios";
import { CheckSquare, Clock, AlertCircle, Plus, UserPlus, Mail } from "lucide-react";
import { useState } from "react";

export default function VADashboard() {
  const { toast } = useToast();
  const [showAddVAModal, setShowAddVAModal] = useState(false);
  const [isAddingVA, setIsAddingVA] = useState(false);
  const [vaFormData, setVaFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    mobile_number: ""
  });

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

  const stats = [
    {
      title: "Active Tasks",
      value: "12",
      icon: CheckSquare,
      color: "bg-blue-500",
    },
    {
      title: "Pending Review",
      value: "3",
      icon: Clock,
      color: "bg-yellow-500",
    },
    {
      title: "Overdue",
      value: "1",
      icon: AlertCircle,
      color: "bg-red-500",
    },
  ];

  const recentTasks = [
    {
      id: 1,
      title: "Update client database",
      priority: "high",
      dueDate: "2024-01-15",
      status: "in_progress",
    },
    {
      id: 2,
      title: "Process invoices",
      priority: "medium",
      dueDate: "2024-01-16",
      status: "todo",
    },
    {
      id: 3,
      title: "Schedule appointments",
      priority: "low",
      dueDate: "2024-01-17",
      status: "completed",
    },
  ];

  return (
    // <div className="space-y-8">
    //   {/* Hero Section */}
    //   <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-700 p-8 text-white shadow-xl-custom">
    //     <div className="absolute inset-0 bg-black/10"></div>
    //     <div className="relative z-10 flex justify-between items-center">
    //       <div>
    //         <h1 className="text-4xl font-bold tracking-tight mb-2">
    //           VA Dashboard 🎯
    //         </h1>
    //         <p className="text-white/90 text-lg">
    //           Manage tasks and support operations efficiently
    //         </p>
    //       </div>
    //       <div className="flex gap-3">
    //         <Button
    //           className="bg-white/20 backdrop-blur-sm border border-white/30 hover:bg-white/30 text-white transition-all duration-300 hover:scale-105"
    //           size="lg"
    //         >
    //           <Plus className="h-5 w-5 mr-2" />
    //           New Task
    //         </Button>

    //         <Dialog open={showAddVAModal} onOpenChange={setShowAddVAModal}>
    //           <DialogTrigger asChild>
    //             <Button
    //               className="bg-green-500/80 backdrop-blur-sm border border-green-400/30 hover:bg-green-500/90 text-white transition-all duration-300 hover:scale-105"
    //               size="lg"
    //             >
    //               <UserPlus className="h-5 w-5 mr-2" />
    //               Add VA Assistant
    //             </Button>
    //           </DialogTrigger>
    //           <DialogContent className="sm:max-w-[425px]">
    //             <DialogHeader>
    //               <DialogTitle>Add VA Assistant</DialogTitle>
    //               <DialogDescription>
    //                 Add a new VA assistant. They will receive an email invitation to set up their password.
    //               </DialogDescription>
    //             </DialogHeader>
    //             <div className="grid gap-4 py-4">
    //               <div className="grid grid-cols-2 gap-4">
    //                 <div className="space-y-2">
    //                   <Label htmlFor="va-first-name">First Name *</Label>
    //                   <Input
    //                     id="va-first-name"
    //                     value={vaFormData.first_name}
    //                     onChange={(e) => setVaFormData({ ...vaFormData, first_name: e.target.value })}
    //                     placeholder="First name"
    //                   />
    //                 </div>
    //                 <div className="space-y-2">
    //                   <Label htmlFor="va-last-name">Last Name *</Label>
    //                   <Input
    //                     id="va-last-name"
    //                     value={vaFormData.last_name}
    //                     onChange={(e) => setVaFormData({ ...vaFormData, last_name: e.target.value })}
    //                     placeholder="Last name"
    //                   />
    //                 </div>
    //               </div>
    //               <div className="space-y-2">
    //                 <Label htmlFor="va-email">Email *</Label>
    //                 <Input
    //                   id="va-email"
    //                   type="email"
    //                   value={vaFormData.email}
    //                   onChange={(e) => setVaFormData({ ...vaFormData, email: e.target.value })}
    //                   placeholder="email@example.com"
    //                 />
    //               </div>
    //               <div className="space-y-2">
    //                 <Label htmlFor="va-mobile">Mobile Number *</Label>
    //                 <Input
    //                   id="va-mobile"
    //                   value={vaFormData.mobile_number}
    //                   onChange={(e) => setVaFormData({ ...vaFormData, mobile_number: e.target.value })}
    //                   placeholder="(555) 123-4567"
    //                 />
    //               </div>
    //             </div>
    //             <div className="flex justify-end gap-3">
    //               <Button
    //                 variant="outline"
    //                 onClick={() => {
    //                   resetVaForm();
    //                   setShowAddVAModal(false);
    //                 }}
    //               >
    //                 Cancel
    //               </Button>
    //               <Button
    //                 onClick={handleAddVA}
    //                 disabled={isAddingVA}
    //                 className="bg-primary hover:bg-primary/90"
    //               >
    //                 {isAddingVA ? (
    //                   <>
    //                     <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
    //                     Adding...
    //                   </>
    //                 ) : (
    //                   <>
    //                     <Mail className="h-4 w-4 mr-2" />
    //                     Send Invitation
    //                   </>
    //                 )}
    //               </Button>
    //             </div>
    //           </DialogContent>
    //         </Dialog>
    //       </div>
    //     </div>
    //     <div className="absolute -top-4 -right-4 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
    //     <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-white/10 rounded-full blur-lg"></div>
    //   </div>

    //   {/* Enhanced Stats Grid */}
    //   <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
    //     {stats.map((stat, index) => (
    //       <Card key={stat.title} className="card-hover group relative overflow-hidden border-0 shadow-card">
    //         <div className={`absolute inset-0 ${
    //           index === 0 ? 'bg-gradient-to-br from-blue-400 to-blue-600' :
    //           index === 1 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600' :
    //           'bg-gradient-to-br from-red-400 to-red-600'
    //         } opacity-10`}></div>
    //         <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
    //           <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
    //           <div className={`p-2 rounded-lg ${
    //             index === 0 ? 'bg-gradient-to-br from-blue-400 to-blue-600' :
    //             index === 1 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600' :
    //             'bg-gradient-to-br from-red-400 to-red-600'
    //           }`}>
    //             <stat.icon className="h-4 w-4 text-white" />
    //           </div>
    //         </CardHeader>
    //         <CardContent className="relative z-10">
    //           <div className="text-3xl font-bold text-foreground mb-1 animate-scale-pulse">{stat.value}</div>
    //           <p className="text-xs text-muted-foreground">
    //             {index === 0 ? 'Tasks in progress' : index === 1 ? 'Awaiting approval' : 'Need attention'}
    //           </p>
    //         </CardContent>
    //       </Card>
    //     ))}
    //   </div>

    //   {/* Enhanced Cards Grid */}
    //   <div className="grid gap-6 md:grid-cols-2">
    //     <Card className="card-hover border-0 shadow-card overflow-hidden">
    //       <div className="absolute inset-0 bg-gradient-card opacity-30"></div>
    //       <CardHeader className="relative z-10 bg-gradient-accent rounded-t-lg">
    //         <CardTitle className="flex items-center gap-2">
    //           <div className="p-2 bg-blue-500 rounded-lg">
    //             <CheckSquare className="h-5 w-5 text-white" />
    //           </div>
    //           Recent Tasks
    //         </CardTitle>
    //         <CardDescription>Your latest assignments and progress</CardDescription>
    //       </CardHeader>
    //       <CardContent className="relative z-10 p-6">
    //         <div className="space-y-4">
    //           {recentTasks.map((task, index) => (
    //             <div
    //               key={task.id}
    //               className="flex items-center justify-between p-4 border rounded-xl hover:shadow-card transition-all duration-200 hover:border-primary/20 group"
    //               style={{ animationDelay: `${index * 100}ms` }}
    //             >
    //               <div className="flex items-center gap-3 flex-1">
    //                 <div className={`w-10 h-10 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform ${
    //                   task.status === 'completed' ? 'bg-gradient-to-br from-green-400 to-green-600' :
    //                   task.status === 'in_progress' ? 'bg-gradient-to-br from-blue-400 to-blue-600' :
    //                   'bg-gradient-to-br from-gray-400 to-gray-600'
    //                 }`}>
    //                   <CheckSquare className="h-5 w-5 text-white" />
    //                 </div>
    //                 <div className="flex-1">
    //                   <h3 className="font-semibold text-foreground">{task.title}</h3>
    //                   <p className="text-sm text-muted-foreground">Due: {task.dueDate}</p>
    //                 </div>
    //               </div>
    //               <div className="flex items-center space-x-2">
    //                 <Badge
    //                   variant={task.priority === 'high' ? 'destructive' : task.priority === 'medium' ? 'default' : 'secondary'}
    //                   className="capitalize"
    //                 >
    //                   {task.priority}
    //                 </Badge>
    //                 <Badge
    //                   variant={task.status === 'completed' ? 'default' : 'outline'}
    //                   className={`capitalize ${
    //                     task.status === 'completed' ? 'status-success' :
    //                     task.status === 'in_progress' ? 'status-info' :
    //                     'status-warning'
    //                   }`}
    //                 >
    //                   {task.status.replace('_', ' ')}
    //                 </Badge>
    //               </div>
    //             </div>
    //           ))}
    //         </div>
    //       </CardContent>
    //     </Card>

    //     <Card className="card-hover border-0 shadow-card overflow-hidden">
    //       <div className="absolute inset-0 bg-gradient-card opacity-30"></div>
    //       <CardHeader className="relative z-10 bg-gradient-accent rounded-t-lg">
    //         <CardTitle className="flex items-center gap-2">
    //           <div className="p-2 bg-purple-500 rounded-lg">
    //             <Clock className="h-5 w-5 text-white" />
    //           </div>
    //           Quick Actions
    //         </CardTitle>
    //         <CardDescription>Common tasks and shortcuts</CardDescription>
    //       </CardHeader>
    //       <CardContent className="relative z-10 p-6">
    //         <div className="space-y-3">
    //           <Button
    //             variant="outline"
    //             className="w-full justify-start h-auto p-4 hover:shadow-card transition-all duration-200 hover:scale-105 border-0 shadow-sm bg-gradient-to-r from-green-50 to-green-100 hover:from-green-100 hover:to-green-200"
    //           >
    //             <div className="p-2 bg-green-500 rounded-lg mr-3">
    //               <CheckSquare className="h-4 w-4 text-white" />
    //             </div>
    //             <div className="text-left">
    //               <div className="font-medium">Create New Task</div>
    //               <div className="text-sm text-muted-foreground">Add a new task to your workflow</div>
    //             </div>
    //           </Button>

    //           <Button
    //             variant="outline"
    //             className="w-full justify-start h-auto p-4 hover:shadow-card transition-all duration-200 hover:scale-105 border-0 shadow-sm bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200"
    //           >
    //             <div className="p-2 bg-blue-500 rounded-lg mr-3">
    //               <Clock className="h-4 w-4 text-white" />
    //             </div>
    //             <div className="text-left">
    //               <div className="font-medium">View All Tasks</div>
    //               <div className="text-sm text-muted-foreground">See your complete task list</div>
    //             </div>
    //           </Button>

    //           <Button
    //             variant="outline"
    //             className="w-full justify-start h-auto p-4 hover:shadow-card transition-all duration-200 hover:scale-105 border-0 shadow-sm bg-gradient-to-r from-orange-50 to-orange-100 hover:from-orange-100 hover:to-orange-200"
    //           >
    //             <div className="p-2 bg-orange-500 rounded-lg mr-3">
    //               <AlertCircle className="h-4 w-4 text-white" />
    //             </div>
    //             <div className="text-left">
    //               <div className="font-medium">Report Issue</div>
    //               <div className="text-sm text-muted-foreground">Get help with any problems</div>
    //             </div>
    //           </Button>
    //         </div>
    //       </CardContent>
    //     </Card>
    //   </div>
    // </div>

    <div className="flex-1 flex items-center justify-center min-h-[80vh] w-full">
      <div className="text-center p-8">
        <h2 className="text-4xl font-bold text-gray-800 mb-4">Coming Soon</h2>
        <p className="text-xl text-gray-600">We're working on something awesome!</p>
      </div>
    </div>
  )
}
