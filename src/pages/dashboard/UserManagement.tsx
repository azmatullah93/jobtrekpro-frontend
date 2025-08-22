import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "@/hooks/use-toast";
import api from "@/lib/axios";
import { Crown, Edit, Settings, Shield, Trash2, UserCheck, Users } from "lucide-react";
import { useEffect, useState } from "react";

export default function UserManagement() {
  const [users, setUsers] = useState([
    {
      id: 1,
      name: "John Doe",
      email: "john@example.com",
      role: "owner",
      status: "active",
      lastLogin: "2024-01-15",
      avatar: "/placeholder.svg",
    },
    {
      id: 2,
      name: "Jane Smith",
      email: "jane@example.com",
      role: "va_admin",
      status: "active",
      lastLogin: "2024-01-14",
      avatar: "/placeholder.svg",
    },
    {
      id: 3,
      name: "Bob Johnson",
      email: "bob@example.com",
      role: "technician",
      status: "inactive",
      lastLogin: "2024-01-10",
      avatar: "/placeholder.svg",
    },
    {
      id: 4,
      name: "Alice Brown",
      email: "alice@example.com",
      role: "technician",
      status: "active",
      lastLogin: "2024-01-13",
      avatar: "/placeholder.svg",
    },
  ]);

  const [vaAssistants, setVaAssistants] = useState([]);
  const [vaLoading, setVaLoading] = useState(true);

  const [newVA, setNewVA] = useState({
    first_name: "",
    last_name: "",
    email: "",
    mobile_number: "",
  });

  const [isOpen, setIsOpen] = useState(false);

  // Fetch VA Assistants from API
  const fetchVaAssistants = async () => {
    try {
      setVaLoading(true);
      const response = await api.get('/va-assistants');
      console.log('Fetch VA Assistants Response:', response.data);

      if (response.data.success) {
        // Handle the correct data path: response.data.data.va_assistants
        const vaData = response.data.data?.va_assistants || response.data.va_assistants || response.data.data || [];
        console.log('VA Data to set:', vaData);
        setVaAssistants(Array.isArray(vaData) ? vaData : []);
      } else {
        toast({
          title: "Error",
          description: response.data.message || "Failed to fetch VA Assistants",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error fetching VA Assistants:', error);
      toast({
        title: "Error",
        description: "Failed to fetch VA Assistants",
        variant: "destructive"
      });
    } finally {
      setVaLoading(false);
    }
  };

  // Create new VA Assistant
  const handleCreateVA = async () => {
    try {
      const vaFormData = {
        first_name: newVA.first_name,
        last_name: newVA.last_name,
        email: newVA.email,
        mobile_number: newVA.mobile_number,
      };

      const response = await api.post("/va-assistants", vaFormData);

      if (response.data.success) {
        toast({
          title: "Success",
          description: "VA Assistant created successfully!",
        });

        // Reset form and close modal
        setNewVA({
          first_name: "",
          last_name: "",
          email: "",
          mobile_number: "",
        });
        setIsOpen(false);

        // Refresh VA Assistants list
        fetchVaAssistants();
      } else {
        toast({
          title: "Error",
          description: response.data.message || "Failed to create VA Assistant",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error creating VA Assistant:', error);
      toast({
        title: "Error",
        description: "Failed to create VA Assistant",
        variant: "destructive"
      });
    }
  };

  const handleRoleChange = (userId: number, newRole: string) => {
    setUsers(users.map(user =>
      user.id === userId ? { ...user, role: newRole } : user
    ));
  };

  const handleStatusChange = (userId: number, newStatus: string) => {
    setUsers(users.map(user =>
      user.id === userId ? { ...user, status: newStatus } : user
    ));
  };

  const handleDeleteUser = (userId: number) => {
    setUsers(users.filter(user => user.id !== userId));
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'owner':
        return Crown;
      case 'va_admin':
        return Shield;
      case 'technician':
        return UserCheck;
      default:
        return Users;
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'owner':
        return 'destructive';
      case 'va_admin':
        return 'default';
      case 'technician':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  // Fetch data on component mount
  useEffect(() => {
    fetchVaAssistants();
  }, []);

  const userStats = {
    total: users.length,
    active: users.filter(u => u.status === 'active').length,
    admins: users.filter(u => u.role === 'owner' || u.role === 'va_admin').length,
    technicians: users.filter(u => u.role === 'technician').length,
    vaAssistants: vaAssistants.length,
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
                <Users className="h-7 w-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-card-foreground">User Management</h1>
                <p className="text-muted-foreground mt-1">Manage team members, roles, and permissions</p>
              </div>
            </div>

            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:opacity-90 transition-all hover-scale shadow-glow">
                  <Shield className="h-4 w-4 mr-2" />
                  Add VA Assistant
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Add New VA Assistant</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="va_first_name">First Name</Label>
                    <Input
                      id="va_first_name"
                      value={newVA.first_name}
                      onChange={(e) => setNewVA({ ...newVA, first_name: e.target.value })}
                      placeholder="Enter first name"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="va_last_name">Last Name</Label>
                    <Input
                      id="va_last_name"
                      value={newVA.last_name}
                      onChange={(e) => setNewVA({ ...newVA, last_name: e.target.value })}
                      placeholder="Enter last name"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="va_email">Email</Label>
                    <Input
                      id="va_email"
                      type="email"
                      value={newVA.email}
                      onChange={(e) => setNewVA({ ...newVA, email: e.target.value })}
                      placeholder="Enter email address"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="va_mobile">Mobile Number</Label>
                    <Input
                      id="va_mobile"
                      value={newVA.mobile_number}
                      onChange={(e) => setNewVA({ ...newVA, mobile_number: e.target.value })}
                      placeholder="Enter mobile number"
                    />
                  </div>
                </div>
                <Button onClick={handleCreateVA} className="w-full">
                  Add VA Assistant
                </Button>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      <div className="animate-fade-in space-y-6 px-6">
        {/* Stats Cards */}
        <div className="grid gap-6 md:grid-cols-4">
          <Card className="glass-card hover:shadow-glow transition-all duration-300 border-border/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Users</CardTitle>
              <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                <Users className="h-4 w-4 text-blue-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{userStats.total}</div>
            </CardContent>
          </Card>

          <Card className="glass-card hover:shadow-glow transition-all duration-300 border-border/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Users</CardTitle>
              <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center">
                <UserCheck className="h-4 w-4 text-green-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{userStats.active}</div>
            </CardContent>
          </Card>

          <Card className="glass-card hover:shadow-glow transition-all duration-300 border-border/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Administrators</CardTitle>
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
              <CardTitle className="text-sm font-medium text-muted-foreground">Technicians</CardTitle>
              <div className="w-8 h-8 bg-orange-50 rounded-lg flex items-center justify-center">
                <Settings className="h-4 w-4 text-orange-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{userStats.technicians}</div>
            </CardContent>
          </Card>

          <Card className="glass-card hover:shadow-glow transition-all duration-300 border-border/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">VA Assistants</CardTitle>
              <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                <Shield className="h-4 w-4 text-blue-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{userStats.vaAssistants || 0}</div>
            </CardContent>
          </Card>
        </div>

        {/* Users Table */}
        <Card className="glass-card border-border/50 shadow-card">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl flex items-center gap-3">
                  <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center">
                    <Users className="h-4 w-4 text-primary" />
                  </div>
                  Team Members
                </CardTitle>
                <CardDescription className="mt-1">
                  Manage user accounts, roles, and permissions
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Login</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => {
                  const RoleIcon = getRoleIcon(user.role);
                  return (
                    <TableRow key={user.id} className="hover:bg-muted/50 transition-colors">
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={user.avatar} alt={user.name} />
                            <AvatarFallback className="bg-gradient-primary text-white text-xs">
                              {user.name.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <span>{user.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{user.email}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <RoleIcon className="h-4 w-4" />
                          <Select value={user.role} onValueChange={(value) => handleRoleChange(user.id, value)}>
                            <SelectTrigger className="w-32 h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="owner">Owner</SelectItem>
                              <SelectItem value="va_admin">VA Admin</SelectItem>
                              <SelectItem value="technician">Technician</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={user.status === 'active' ? 'default' : 'secondary'} className="hover-scale">
                          {user.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{user.lastLogin}</TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <Button variant="ghost" size="sm" className="hover-scale h-8 w-8 p-0">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="hover-scale h-8 w-8 p-0">
                            <Shield className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteUser(user.id)}
                            className="hover-scale hover:bg-destructive/10 hover:text-destructive h-8 w-8 p-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>


      </div>
    </div>
  );
}