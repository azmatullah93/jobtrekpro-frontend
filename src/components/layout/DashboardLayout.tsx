import { Loader2, LogOut, User } from 'lucide-react';
import { Navigate, Outlet } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { useAuth } from '@/contexts/AuthContext';
import { AppSidebar } from './AppSidebar';

const DashboardLayout = () => {
  const { user, loading, signOut } = useAuth();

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

  // Check if user exists and has a valid token
  const token = localStorage.getItem("token");
  
  if (!user || !token) {
    return <Navigate to="/auth" replace />;
  }

  // Redirect unverified users to verification page
  if (!user.emailVerified) {
    return <Navigate to="/verify-email" replace />;
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <div className="flex flex-col flex-1">
          <header className="h-16 border-b bg-card/80 backdrop-blur-md flex items-center justify-between px-6 z-10">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="hover:bg-accent rounded-md p-2 transition-colors" />

            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-muted px-3 py-1.5 rounded-full text-sm text-muted-foreground">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-primary-foreground" />
                </div>
                <span>{user?.email ?? 'demo@fieldtrek.com'}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                className="flex items-center gap-2 hover:bg-destructive/10 hover:text-destructive"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </header>
          <main className="flex-1 p-6 overflow-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default DashboardLayout;
