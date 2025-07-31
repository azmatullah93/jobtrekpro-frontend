import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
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
  Hexagon,
  CreditCard,
} from 'lucide-react';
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
} from '@/components/ui/sidebar';

const menuItems = [
  { title: 'Dashboard', url: '/dashboard', icon: Home },
  { title: 'Calendar', url: '/dashboard/calendar', icon: Calendar },
  { title: 'Price Book', url: '/dashboard/price-book', icon: BookOpen },
  { title: 'Payouts', url: '/dashboard/payouts', icon: CreditCard },
  { title: 'Smart Routing', url: '/dashboard/smart-routing', icon: Route },
  { title: 'Contractors', url: '/dashboard/contractors', icon: HardHat },
  { title: 'Clients', url: '/dashboard/clients', icon: Users },
  { title: 'Reports', url: '/dashboard/reports', icon: TrendingUp },
  { title: 'Invoices', url: '/dashboard/invoices', icon: FileText },
  { title: 'Settings', url: '/dashboard/settings', icon: Settings },
];

const vaMenuItems = [
  { title: 'VA Dashboard', url: '/dashboard/va', icon: Home },
  { title: 'Task Management', url: '/dashboard/tasks', icon: CheckSquare },
  { title: 'User Management', url: '/dashboard/users', icon: UserCog },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  const currentPath = location.pathname;
  const collapsed = state === 'collapsed';

  const isActive = (path: string) => currentPath === path;
  const getNavCls = (isActive: boolean) =>
    isActive 
      ? 'bg-gradient-to-r from-primary/20 to-primary/10 text-primary font-semibold border-r-2 border-primary shadow-sm' 
      : 'hover:bg-gradient-to-r hover:from-primary/5 hover:to-primary/5 hover:text-primary transition-all duration-200';

  return (
    <Sidebar className={`${collapsed ? 'w-14' : 'w-60'} bg-gradient-to-b from-muted/50 to-background border-r border-border/50`} collapsible="icon">
      <SidebarContent className="bg-gradient-to-b from-background via-muted/20 to-background">
        <div className="p-4 border-b border-border/50">
          <div className="flex items-center gap-3">
            <div className={`bg-gradient-primary rounded-xl flex items-center justify-center shadow-glow transition-all duration-200 ${collapsed ? 'w-8 h-8' : 'w-10 h-10'}`}>
              <Hexagon className={`text-white fill-current transition-all duration-200 ${collapsed ? 'h-4 w-4' : 'h-6 w-6'}`} />
            </div>
            {!collapsed && (
              <h2 className="font-bold text-lg bg-gradient-primary bg-clip-text text-transparent">
                FieldTrek Pro
              </h2>
            )}
          </div>
        </div>
        
        <SidebarGroup className="px-2">
          <SidebarGroupLabel className="text-xs font-semibold text-muted-foreground/80 mb-2 px-2">Main Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1">
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={item.url} 
                      className={`${getNavCls(isActive(item.url))} rounded-lg mx-2 px-3 py-2.5 flex items-center gap-3 text-sm font-medium transition-all duration-200 hover-scale`}
                    >
                      <item.icon className="h-5 w-5 flex-shrink-0" />
                      {!collapsed && <span className="truncate">{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="px-2 mt-4">
          <SidebarGroupLabel className="text-xs font-semibold text-muted-foreground/80 mb-2 px-2">VA Portal</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1">
              {vaMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={item.url} 
                      className={`${getNavCls(isActive(item.url))} rounded-lg mx-2 px-3 py-2.5 flex items-center gap-3 text-sm font-medium transition-all duration-200 hover-scale`}
                    >
                      <item.icon className="h-5 w-5 flex-shrink-0" />
                      {!collapsed && <span className="truncate">{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}