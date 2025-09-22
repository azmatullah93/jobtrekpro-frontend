import { Toaster as Sonner } from '@/components/ui/sonner'
import { Toaster } from '@/components/ui/toaster'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AuthProvider } from '@/contexts/AuthContext'
import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

// Your pages
import { PriceBook, PriceBookItem } from '@/features/price-book/pages'
import TaskListPage from '@/features/task-management/pages/task-management-list'
import { queryClient } from '@/lib/query'
import ForgotPassword from './components/auth/ForgotPassword'
import ResetPassword from './components/auth/ResetPassword'
import RoleGuard from './components/auth/RoleGuard'
import ContractorLayout from './components/layout/ContractorLayout'
import DashboardLayout from './components/layout/DashboardLayout'
import Auth from './pages/Auth'
import ContractorAvailabilityPage from './pages/contractor/Availability'
import ContractorAvailabilityEdit from './pages/contractor/AvailabilityEdit'
import ContractorHome from './pages/contractor/Dashboard'
import ContractorJobDetails from './pages/contractor/JobDetails'
import ContractorJobOfferLanding from './pages/contractor/JobOffer'
import JobRequest from './pages/contractor/JobRequest'
import ContractorSettings from './pages/contractor/Settings'
import ContractorSignup from './pages/ContractorSignup'
import AvailabilityDetail from './pages/dashboard/AvailabilityDetail'
import Clients from './pages/dashboard/Clients'
import ContractorAvailability from './pages/dashboard/ContractorAvailability'
import ContractorAvailabilityDetail from './pages/dashboard/ContractorAvailabilityDetail'
import ContractorAvailabilityWeek from './pages/dashboard/ContractorAvailabilityWeek'
import ContractorPortal from './pages/dashboard/ContractorPortal'
import Contractors from './pages/dashboard/Contractors'
import Dashboard from './pages/dashboard/Dashboard'
import Inbox from './pages/dashboard/Inbox'
import Invoices from './pages/dashboard/Invoices'
import Jobs from './pages/dashboard/Jobs'
import Payouts from './pages/dashboard/Payouts'
import Reports from './pages/dashboard/Reports'
import Settings from './pages/dashboard/Settings'
import SmartCalendar from './pages/dashboard/SmartCalendar'
import SmartRouting from './pages/dashboard/SmartRouting'
import TaskManagement from './pages/dashboard/TaskManagement'
import UserManagement from './pages/dashboard/UserManagement'
import VADashboard from './pages/dashboard/VADashboard'
import Features from './pages/Features'
import JobApproval from './pages/JobApproval'
import MembershipPage from './pages/MembershipPage'
import NotFound from './pages/NotFound'
import Pricing from './pages/Pricing'
import VASetup from './pages/VASetup'
import VerifyEmail from './pages/VerifyEmail'


const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Auth />} />
            <Route path="/features" element={<Features />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/va-setup" element={<VASetup />} />
            <Route path="/contractor-signup" element={<ContractorSignup />} />
            <Route
              path="/contractor"
              element={
                <RoleGuard allowed={['contractor']} redirectTo="/dashboard">
                  <ContractorLayout />
                </RoleGuard>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<ContractorHome />} />
              <Route path="availability" element={<ContractorAvailabilityPage />} />
              <Route path="availability/edit/:id" element={<ContractorAvailabilityEdit />} />
              <Route path="settings" element={<ContractorSettings />} />
              <Route path="job-request" element={<JobRequest />} />
              <Route path="job-offer/:token" element={<ContractorJobOfferLanding />} />
            </Route>
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/job-approval/:token" element={<JobApproval />} />
            <Route path="/job-offer/:token" element={<ContractorJobDetails />} />
            {/* Redirect VA page to main dashboard */}
            <Route
              path="/va"
              element={
                <RoleGuard allowed={['va_admin']} redirectTo="/dashboard">
                  <Navigate to="/dashboard" replace />
                </RoleGuard>
              }
            />
            <Route
              path="/dashboard"
              element={
                <RoleGuard allowed={['owner', 'va_admin', 'admin', undefined]} redirectTo="/contractor">
                  <DashboardLayout />
                </RoleGuard>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="smart-routing" element={<SmartRouting />} />
              <Route path="contractors" element={<Contractors />} />
              <Route path="contractor-portal" element={<ContractorPortal />} />
              <Route path="clients" element={<Clients />} />
              <Route path="reports" element={<Reports />} />
              <Route path="va" element={<VADashboard />} />
              <Route path="tasks" element={<TaskManagement />} />
              <Route path="users" element={<UserManagement />} />
              <Route path="calendar" element={<SmartCalendar />} />
              <Route path="price-book">
                <Route index element={<PriceBook />} />
                <Route path=":id" element={<PriceBookItem />} />
              </Route>
              <Route path="payouts" element={<Payouts />} />
              <Route path="inbox" element={<Inbox />} />
              <Route path="contractor-availability" element={<ContractorAvailability />} />
              <Route path="availability-detail/:availabilityId" element={<AvailabilityDetail />} />
              <Route path="contractor-availability-detail/:contractorId" element={<ContractorAvailabilityDetail />} />
              <Route path="contractor-availability-week/:availabilityId" element={<ContractorAvailabilityWeek />} />
              <Route path="jobs" element={<Jobs />} />
              <Route path="invoices" element={<Invoices />} />
              <Route path="settings" element={<Settings />} />
            </Route>
            <Route path="*" element={<NotFound />} />

            <Route path="/" element={<Auth />} />
            <Route path="/features" element={<Features />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/va-setup" element={<VASetup />} />
            <Route path="/contractor-signup" element={<ContractorSignup />} />
            <Route
              path="/contractor"
              element={
                <RoleGuard allowed={['contractor']} redirectTo="/dashboard">
                  <ContractorLayout />
                </RoleGuard>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<ContractorHome />} />
              <Route path="availability" element={<ContractorAvailabilityPage />} />
              <Route path="availability/edit/:id" element={<ContractorAvailabilityEdit />} />
              <Route path="settings" element={<ContractorSettings />} />

            </Route>
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/job-approval/:token" element={<JobApproval />} />

            {/* Redirect VA page to main dashboard */}
            <Route
              path="/va"
              element={
                <RoleGuard allowed={['va_admin']} redirectTo="/dashboard">
                  <Navigate to="/dashboard" replace />
                </RoleGuard>
              }
            />
            <Route
              path="/dashboard"
              element={
                <RoleGuard allowed={['owner', 'va_admin', 'admin', undefined]} redirectTo="/contractor">
                  <DashboardLayout />
                </RoleGuard>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="smart-routing" element={<SmartRouting />} />
              <Route path="contractors" element={<Contractors />} />
              <Route path="contractor-portal" element={<ContractorPortal />} />
              <Route path="clients" element={<Clients />} />
              <Route path="reports" element={<Reports />} />
              <Route path="va" element={<VADashboard />} />
              {/* <Route path="tasks" element={<TaskManagement />} /> */}
              <Route path='tasks' element={<TaskListPage />} />
              <Route path="users" element={<UserManagement />} />
              <Route path="calendar" element={<SmartCalendar />} />
              <Route path="price-book">
                <Route index element={<PriceBook />} />
                <Route path=":id" element={<PriceBookItem />} />
              </Route>
              <Route path="payouts" element={<Payouts />} />
              <Route path="inbox" element={<Inbox />} />
              <Route path="contractor-availability" element={<ContractorAvailability />} />
              <Route path="availability-detail/:availabilityId" element={<AvailabilityDetail />} />
              <Route path="contractor-availability-detail/:contractorId" element={<ContractorAvailabilityDetail />} />
              <Route path="contractor-availability-week/:availabilityId" element={<ContractorAvailabilityWeek />} />
              <Route path="jobs" element={<Jobs />} />
              <Route path="invoices" element={<Invoices />} />
              <Route path="settings" element={<Settings />} />
              <Route path="membership" element={<MembershipPage />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
)

export default App
