import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  Calendar,
  Users,
  Briefcase,
  BarChart3,
  Settings,
  Home,
  FileText,
  DollarSign,
  TrendingUp,
  CheckSquare,
  UserCog,
  Route,
  HardHat,
  BookOpen,
  CreditCard,
  Circle,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

// Type for our custom and lucide icons
type IconType =
  | React.ForwardRefExoticComponent<any>
  | ((props: {
      className?: string;
      style?: React.CSSProperties;
    }) => JSX.Element);

// Type for the menu items
interface MenuItem {
  title: string;
  url: string;
  icon: IconType;
}

// Helper function to turn image imports into icon components
const makeImgIcon = (src: string, alt: string) => {
  const IconComponent = ({
    className,
    style,
  }: {
    className?: string;
    style?: React.CSSProperties;
  }) => <img src={src} alt={alt} className={className} style={style} />;
  return IconComponent;
};

// Create a component for each custom icon
const IconShape = makeImgIcon(
  "/assets/images/ic_dashboard.png",
  "Dashboard Icon",
);
const IconPayout = makeImgIcon("/assets/images/payout.png", "Payout Icon");
const IconInbox = makeImgIcon("/assets/images/inbox.png", "Inbox Icon");
const IconRouting = makeImgIcon("/assets/images/routing.png", "Routing Icon");
const IconContractor = makeImgIcon(
  "/assets/images/contractor.png",
  "Contractor Icon",
);
const IconContractorAvailability = makeImgIcon(
  "/assets/images/contractor-availability.png",
  "Contractor Availability Icon",
);
const IconUserManagement = makeImgIcon(
  "/assets/images/Add-User.png",
  "User Management Icon",
);
const IconClients = makeImgIcon("/assets/images/clients.png", "Clients Icon");
const IconAddUser = makeImgIcon("/assets/images/Add-User.png", "Add User Icon");
const IconCalendar = makeImgIcon("/assets/images/Vector.png", "Calendar Icon");
const IconJobs = makeImgIcon("/assets/images/jobs.png", "Jobs Icon");
const IconCreateJob = makeImgIcon(
  "/assets/images/create-job.png",
  "Create Job Icon",
);
const IconTaskManagement = makeImgIcon(
  "/assets/images/task-management.png",
  "Task Management Icon",
);
const IconReports = makeImgIcon("/assets/images/reports.png", "Reports Icon");
const IconServiceLogs = makeImgIcon(
  "/assets/images/service-log.png",
  "Service Logs Icon",
);
const IconVADashboard = makeImgIcon(
  "/assets/images/va-dashboard.png",
  "VA Dashboard Icon",
);
const IconSettings = makeImgIcon(
  "/assets/images/settings.png",
  "Settings Icon",
);
const IconCommunication = makeImgIcon(
  "/assets/images/communication.png",
  "Communication Icon",
);
const IconPermissions = makeImgIcon(
  "/assets/images/permissions.png",
  "Permissions Icon",
);
const IconInvoices = makeImgIcon(
  "/assets/images/invoices.png",
  "Invoices Icon",
);
const IconPaymentsHistory = makeImgIcon(
  "/assets/images/payment-history.png",
  "Payments History Icon",
);
const IconPriceBook = makeImgIcon(
  "/assets/images/price-book.png",
  "Price Book Icon",
);

const taskManagementItems: MenuItem[] = [
  { title: "Jobs", url: "/dashboard/jobs", icon: IconJobs },
  {
    title: "Create New Job",
    url: "/dashboard/create-job",
    icon: IconCreateJob,
  },
  {
    title: "Task Management",
    url: "/dashboard/tasks",
    icon: IconTaskManagement,
  },
];

const billingItems: MenuItem[] = [
  { title: "Invoices", url: "/dashboard/invoices", icon: IconInvoices },
  {
    title: "Payments History",
    url: "/dashboard/payments-history",
    icon: IconPaymentsHistory,
  },
  { title: "Price Book", url: "/dashboard/price-book", icon: IconPriceBook },
];

const menuItems: MenuItem[] = [
  { title: "Dashboard", url: "/dashboard", icon: IconShape },
  { title: "Calendar", url: "/dashboard/calendar", icon: IconCalendar },
  { title: "Payouts", url: "/dashboard/payouts", icon: IconPayout },
  { title: "Inbox", url: "/dashboard/inbox", icon: IconInbox },
  {
    title: "Smart Routing",
    url: "/dashboard/smart-routing",
    icon: IconRouting,
  },
];

const teamManagementItems: MenuItem[] = [
  { title: "Contractors", url: "/dashboard/contractors", icon: IconContractor },
  {
    title: "Contractor Availability",
    url: "/dashboard/contractor-availability",
    icon: IconContractorAvailability,
  },
  {
    title: "User Management",
    url: "/dashboard/users",
    icon: IconUserManagement,
  },
  { title: "Clients", url: "/dashboard/clients", icon: IconClients },
];

const reportsItems: MenuItem[] = [
  { title: "Reports", url: "/dashboard/reports", icon: IconReports },
  {
    title: "Service Logs",
    url: "/dashboard/service-logs",
    icon: IconServiceLogs,
  },
];

const settingsItems: MenuItem[] = [
  {
    title: "VA Dashboard",
    url: "/dashboard/va",
    icon: IconVADashboard,
  },
  { title: "Settings", url: "/dashboard/settings", icon: IconSettings },
  {
    title: "Communication",
    url: "/dashboard/communication",
    icon: IconCommunication,
  },
  {
    title: "Permissions & Roles",
    url: "/dashboard/permissions",
    icon: IconPermissions,
  },
];

const vaMenuItems = [
  { title: "VA Dashboard", url: "/dashboard/va", icon: IconVADashboard },
  {
    title: "Task Management",
    url: "/dashboard/tasks",
    icon: IconTaskManagement,
  },
  {
    title: "User Management",
    url: "/dashboard/users",
    icon: IconUserManagement,
  },
];

export function AppSidebar() {
  const { user } = useAuth();
  const { state } = useSidebar();
  const location = useLocation();
  const currentPath = location.pathname;
  const collapsed = state === "collapsed";

  const isActive = (path: string) => currentPath === path;
  const getNavCls = (isActive: boolean) => {
    const baseClasses =
      "mx-2 px-3 text-[16px] py-2.5 flex items-center gap-3 text-md font-regular transition-all duration-200";
    const activeClasses =
      "bg-gradient-to-r from-primary/20 to-primary/10 font-semibold border-r-2 border-primary shadow-sm";

    return isActive ? `${baseClasses} ${activeClasses}` : `${baseClasses}`;
  };

  const renderMenuGroup = (title: string, items: MenuItem[]) => (
    <SidebarGroup className="px-2 mt-4">
      <SidebarGroupLabel className="text-xs font-regular text-[14px] text-muted-foreground/80 mb-2 px-4">
        {title}
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu className="space-y-1 gap-[13px]">
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton asChild>
                <NavLink
                  to={item.url}
                  className={getNavCls(isActive(item.url))}
                  style={{
                    color: isActive(item.url)
                      ? "hsl(var(--primary))"
                      : "inherit",
                  }}>
                  <item.icon
                    className={`h-5 w-5 flex-shrink-0 ${
                      isActive(item.url)
                        ? "[filter:invert(66%)_sepia(39%)_saturate(4331%)_hue-rotate(359deg)_brightness(98%)_contrast(98%)]"
                        : ""
                    }`}
                  />
                  {!collapsed && <span className="truncate">{item.title}</span>}
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );

  return (
    <Sidebar
      className={`${
        collapsed ? "w-14" : "w-60"
      } bg-gradient-to-b from-muted/50 to-background border-r border-border/50`}
      collapsible="icon">
      <SidebarContent className="bg-gradient-to-b from-background via-muted/20 to-background">
        <div className="p-4  border-border/50">
          <div className="flex items-center gap-3">
            {/* Brand logo */}
            <img
              src="/assets/images/Group.svg"
              alt="JobTrek Logo"
              className={`${
                collapsed ? "h-6 w-6" : "h-8 w-8"
              } transition-all duration-200`}
            />
            {/* Wordmark when expanded */}
            {!collapsed && (
              <img
                src="/assets/images/Group1.svg"
                alt="JobTrek"
                className="h-5"
              />
            )}
          </div>
        </div>

        {user?.role !== 'va_admin' ? (
          <>
            {renderMenuGroup("Main Menu", menuItems)}
            {renderMenuGroup("Team Management", teamManagementItems)}
            {renderMenuGroup("Task Management", taskManagementItems)}
            {renderMenuGroup("Billing & Invoicing", billingItems)}
            {renderMenuGroup("Reports & Analytics", reportsItems)}
            {renderMenuGroup("Settings & Controls", settingsItems)}
          </>
        ) : (
          renderMenuGroup("Settings", [
            { title: "Settings", url: "/dashboard/settings", icon: IconSettings },
          ])
        )}

        {/* <SidebarGroup className="px-2 mt-4">
          <SidebarGroupLabel className="text-xs font-semibold text-muted-foreground/80 mb-2 px-2">
            VA Portal
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1">
              {vaMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      className={`${getNavCls(
                        isActive(item.url),
                      )} rounded-lg mx-2 px-3 py-2.5 flex items-center gap-3 text-sm font-medium transition-all duration-200 hover-scale`}>
                      <item.icon className="h-5 w-5 flex-shrink-0" />
                      {!collapsed && (
                        <span className="truncate">{item.title}</span>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup> */}
      </SidebarContent>
    </Sidebar>
  );
}
