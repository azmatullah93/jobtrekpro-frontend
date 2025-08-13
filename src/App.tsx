import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { GoogleOAuthProvider } from "@react-oauth/google"; // ✅ import
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";

// Your pages
import Index from "./pages/Index";
import Features from "./pages/Features";
import Auth from "./pages/Auth";
import VerifyEmail from "./pages/VerifyEmail";
import ForgotPassword from "./components/auth/ForgotPassword";
import ResetPassword from "./components/auth/ResetPassword";
import Pricing from "./pages/Pricing";
import ProfileCompletion from "./pages/ProfileCompletion";
import DashboardLayout from "./components/layout/DashboardLayout";
import Dashboard from "./pages/dashboard/Dashboard";
import Clients from "./pages/dashboard/Clients";
import Reports from "./pages/dashboard/Reports";
import VADashboard from "./pages/dashboard/VADashboard";
import TaskManagement from "./pages/dashboard/TaskManagement";
import UserManagement from "./pages/dashboard/UserManagement";
import SmartRouting from "./pages/dashboard/SmartRouting";
import Contractors from "./pages/dashboard/Contractors";
import ContractorPortal from "./pages/dashboard/ContractorPortal";
import SmartCalendar from "./pages/dashboard/SmartCalendar";
import PriceBook from "./pages/dashboard/PriceBook";
import Payouts from "./pages/dashboard/Payouts";
import Invoices from "./pages/dashboard/Invoices";
import Settings from "./pages/dashboard/Settings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();
const App = () => (
  <GoogleOAuthProvider clientId="27638132099-uph9r8t7qs7dnj9bu949h5lq5fao23ck.apps.googleusercontent.com">
    {" "}
    {/* ✅ wrap here */}
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/features" element={<Features />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/profile-completion" element={<ProfileCompletion />} />
              <Route path="/dashboard" element={<DashboardLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="smart-routing" element={<SmartRouting />} />
                <Route path="contractors" element={<Contractors />} />
                <Route
                  path="contractor-portal"
                  element={<ContractorPortal />}
                />
                <Route path="clients" element={<Clients />} />
                <Route path="reports" element={<Reports />} />
                <Route path="va" element={<VADashboard />} />
                <Route path="tasks" element={<TaskManagement />} />
                <Route path="users" element={<UserManagement />} />
                <Route path="calendar" element={<SmartCalendar />} />
                <Route path="price-book" element={<PriceBook />} />
                <Route path="payouts" element={<Payouts />} />
                <Route path="invoices" element={<Invoices />} />
                <Route path="settings" element={<Settings />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  </GoogleOAuthProvider>
);

export default App;
