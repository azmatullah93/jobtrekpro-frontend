import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { useAuth } from '@/contexts/AuthContext';
import { ChevronDown, Loader2, Search, Tally1, User } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AppSidebar } from './AppSidebar';
import ProfileGuard from '@/components/auth/ProfileGuard';

const DashboardLayout = () => {
  const { user, loading, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error during sign out:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background z-50">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }


  const token = localStorage.getItem("token");

  if (!user || !token) {
    return <Navigate to="/auth" replace />;
  }


  if (!user.emailVerified) {
    return <Navigate to="/verify-email" replace />;
  }

  // For VA users, restrict access to settings only and redirect index to settings
  const isVA = user.role === 'va_admin';
  console.log("🔍 DashboardLayout Debug:", {
    userRole: user.role,
    isVA,
    currentPath: location.pathname,
    allowedPaths: ['/dashboard', '/dashboard/settings']
  });
  if (isVA) {
    const path = location.pathname;
    const allowedPaths = ['/dashboard', '/dashboard/settings'];
    if (!allowedPaths.includes(path)) {
      console.log("🔍 DashboardLayout: VA user redirected to settings from", path);
      navigate('/dashboard/settings', { replace: true });
    }
  }

  return (
    <ProfileGuard>
      <SidebarProvider>
        <div className="flex min-h-screen w-full bg-[#F5F8FF]">
          <AppSidebar />
          <div className="flex flex-col flex-1">
            <header className="h-16 border-b bg-card/80 backdrop-blur-md flex items-center justify-between px-2 z-10">
              <div className="flex items-center gap-4">
                <SidebarTrigger className="hover:bg-accent rounded-md p-2 transition-colors" />
              </div>
              <div className="flex items-center p-1.5 mx-2 flex-1 border pr-2 bg-[#F5F8FF] rounded-full focus:ring-2  focus:border-transparent">
                <div className="relative bg-[#F5F8FF] flex-1">
                  <Search className="absolute left-1 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="Search here..."
                    className="pl-10 pr-4 w-full bg-transparent bg-red outline-none focus:outline-none focus:ring-0 border-0 focus:border-0"
                  />
                </div>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white px-6 h-8 rounded-full">
                  Search
                </Button>
              </div>
              <div className="flex items-center">
                <DropdownMenu>
                  <div className="gap-4 flex flex-row items-center">
                    <img src="/assets/images/notification.svg" />
                    <img src="/assets/images/setting.svg" />
                    <Tally1 className="text-[#D1D5DB]" />
                  </div>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center hover:bg-gray-50 py-2 rounded-lg">
                      <Avatar className="w-8 h-8 mr-2">
                        <AvatarImage src={user?.picture || ""} alt={user?.email || ""} />
                        <AvatarFallback>
                          <User className="w-4 h-4" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col items-start text-sm">
                        <span className="text-gray-500 text-xs">{user?.email ?? 'demo@fieldtrek.com'}</span>
                        <span className="text-gray-500 text-xs">
                          {user?.firstName && user?.lastName
                            ? `${user.firstName} ${user.lastName}`
                            : 'no name'}
                        </span>
                      </div>
                      <ChevronDown className="h-4 w-4 text-gray-400" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem >Profile</DropdownMenuItem>
                    <DropdownMenuItem>Settings</DropdownMenuItem>
                    <DropdownMenuItem>Billing</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="cursor-pointer" onClick={handleSignOut}>Sign out</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </header>
            <main className="flex-1 p-6 overflow-auto">
              <Outlet />
            </main>
          </div>
        </div>
      </SidebarProvider>
    </ProfileGuard>
  );
};

export default DashboardLayout;
