import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import api from "@/lib/axios";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { format, isToday, addDays, isBefore, isAfter } from "date-fns";
import {
  Calendar,
  Users,
  Briefcase,
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  Plus,
  FileText,
  MapPin,
} from "lucide-react";

interface DashboardStats {
  totalJobs: number;
  totalClients: number;
  todayJobs: number;
  completedJobs: number;
  pendingJobs: number;
  totalRevenue: number;
  monthlyRevenue: number;
  weeklyNewClients: number;
  openInvoices: number;
}

interface Job {
  id: string;
  title: string;
  status: string;
  scheduled_date: string | null;
  total_amount: number | null;
  client_id: string | null;
  created_at: string;
}

interface Client {
  id: string;
  name: string;
  created_at: string;
}

interface StatCard {
  title: string;
  value: string | number;
  description: string;
  icon: React.ElementType;
  link?: string;
  change?: string;
  changeColor?: string;
}

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    totalJobs: 0,
    totalClients: 0,
    todayJobs: 0,
    completedJobs: 0,
    pendingJobs: 0,
    totalRevenue: 0,
    monthlyRevenue: 0,
    weeklyNewClients: 0,
    openInvoices: 0,
  });
  const [todayJobs, setTodayJobs] = useState<Job[]>([]);
  const [upcomingJobs, setUpcomingJobs] = useState<Job[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Always fetch data for development mode
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      // Fetch data from backend API
      const [jobsResponse, clientsResponse, invoicesResponse] =
        await Promise.all([
          api.get("/jobs"),
          api.get("/clients"),
          api.get("/invoices"),
        ]);

      const jobs = jobsResponse.data.data || [];
      const clients = clientsResponse.data.data || [];
      const invoices = invoicesResponse.data.data || [];

      setClients(clients);

      const today = new Date();
      const thisWeekStart = new Date(today);
      thisWeekStart.setDate(today.getDate() - 7);
      const thisMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
      const threeDaysFromNow = addDays(today, 3);

      // Filter today's jobs
      const todayJobsList = jobs.filter((job: any) => {
        if (!job.scheduled_date) return false;
        return isToday(new Date(job.scheduled_date));
      });

      // Filter upcoming jobs (next 3 days, excluding today)
      const upcomingJobsList = jobs.filter((job: any) => {
        if (!job.scheduled_date) return false;
        const jobDate = new Date(job.scheduled_date);
        return isAfter(jobDate, today) && isBefore(jobDate, threeDaysFromNow);
      });

      setTodayJobs(todayJobsList);
      setUpcomingJobs(upcomingJobsList);

      const completedJobs = jobs.filter(
        (job: any) => job.status === "completed",
      ).length;
      const pendingJobs = jobs.filter(
        (job: any) => job.status === "scheduled",
      ).length;

      const totalRevenue = jobs.reduce((sum: number, job: any) => {
        return sum + (job.status === "completed" ? job.total_amount || 0 : 0);
      }, 0);

      // Monthly revenue
      const monthlyRevenue = jobs
        .filter((job: any) => {
          if (!job.created_at) return false;
          const jobDate = new Date(job.created_at);
          return jobDate >= thisMonthStart && job.status === "completed";
        })
        .reduce((sum: number, job: any) => sum + (job.total_amount || 0), 0);

      // New clients this week
      const weeklyNewClients = clients.filter((client: any) => {
        if (!client.created_at) return false;
        const clientDate = new Date(client.created_at);
        return clientDate >= thisWeekStart;
      }).length;

      // Open invoices (pending jobs with amounts)
      const openInvoices = jobs.filter(
        (job: any) => job.status === "scheduled" && job.total_amount,
      ).length;

      setStats({
        totalJobs: jobs.length,
        totalClients: clients.length,
        todayJobs: todayJobsList.length,
        completedJobs,
        pendingJobs,
        totalRevenue,
        monthlyRevenue,
        weeklyNewClients,
        openInvoices,
      });
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const getClientName = (clientId: string | null) => {
    if (!clientId) return "No Client";
    const client = clients.find((c) => c.id === clientId);
    return client?.name || "Unknown Client";
  };

  const statCards: StatCard[] = [
    {
      title: "Revenue this Month",
      value: `$${(stats.monthlyRevenue / 1000).toFixed(0)}K`,
      description: "Current month earnings",
      icon: FileText,
      change: "9%",
      changeColor: "text-green-500",
    },
    {
      title: "New Clients this Week",
      value: stats.weeklyNewClients,
      description: "Recently Added",
      icon: Users,
      change: "3%",
      changeColor: "text-green-500",
    },
    {
      title: "Today's Jobs",
      value: stats.todayJobs.toString().padStart(2, "0"),
      description: "Scheduled for today",
      icon: Briefcase,
      link: "/dashboard/jobs",
    },
    {
      title: "Open Invoices",
      value: stats.openInvoices.toString().padStart(2, "0"),
      description: "Pending payments",
      icon: Clock,
      link: "/dashboard/invoices",
    },
  ];

  return (
    // <div className="space-y-8">
    //   {/* Hero Section */}
    //   <div className="relative overflow-hidden rounded-2xl bg-gradient-primary p-8 text-muted-foreground">
    //     <div className="absolute inset-0 bg-gray-100"></div>
    //     <div className="relative z-10">
    //       <h2 className="text-[30px] font-bold tracking-tight text-[#000000] mb-2">
    //         Welcome {user?.firstName || "back"}! 👋
    //       </h2>
    //       <p className="font-regular text-[#6B7280] text-[14px]">
    //         Here's an overview of your business performance today.
    //       </p>
    //     </div>
    //     <div className="absolute -top-4 -right-4 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
    //     <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-white/10 rounded-full blur-lg"></div>
    //   </div>

    //   {/* Enhanced Stats Grid */}
    //   <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
    //     {statCards.map((stat) => (
    //       <Card key={stat.title} className="bg-white shadow-sm rounded-2xl p-6">
    //         <CardHeader className="p-0 flex flex-row items-center justify-between">
    //           <CardTitle className="text-[14px] font-semibold text-[#000000]">
    //             {stat.title}
    //           </CardTitle>
    //           {stat.link && (
    //             <Button
    //               variant="link"
    //               className="p-0 h-auto font-bold text-[#0051FE] text-[14px]"
    //               // onClick={() => navigate(stat.link)}
    //             >
    //               View Now &gt;
    //             </Button>
    //           )}
    //         </CardHeader>
    //         <CardContent className="p-0 mt-4">
    //           <div className="flex items-center gap-4">
    //             <div className="p-3 bg-blue-500 rounded-lg">
    //               <stat.icon className="h-6 w-6 text-white" />
    //             </div>
    //             <div className="text-[32px] text-[#000000] font-bold">
    //               {stat.value}
    //             </div>
    //             {stat.change && (
    //               <div
    //                 className={`text-xs font-semibold px-2 py-1 rounded-md bg-green-100 ${stat.changeColor}`}>
    //                 {stat.change}
    //               </div>
    //             )}
    //           </div>
    //           <p className="text-[12px] text-[#6B7280] font-medium mt-2 text-center justify-center">
    //             {stat.description}
    //           </p>
    //         </CardContent>
    //       </Card>
    //     ))}
    //   </div>
    //   <div className="grid gap-6 lg:grid-cols-2">
    //     <Card className="card-hover border-0 shadow-card">
    //       <CardHeader className="bg-gradient-accent rounded-t-lg">
    //         <CardTitle className="flex items-center gap-2 text-[#000000] font-semibold text-[24px]">
    //           <img
    //             src="./assets/images/todays-jobs.png"
    //             alt=""
    //             className="h-[22.86px] w-[22.86px]"
    //           />
    //           Today's Jobs
    //         </CardTitle>
    //         <CardDescription className="text-[14px] text-[#6B7280] font-regular">
    //           {stats.todayJobs} jobs scheduled for today
    //         </CardDescription>
    //       </CardHeader>
    //       <CardContent className="p-6">
    //         {loading ? (
    //           <div className="space-y-4">
    //             {[1, 2, 3].map((i) => (
    //               <div
    //                 key={i}
    //                 className="animate-pulse flex items-center space-x-4">
    //                 <div className="rounded-full bg-muted h-10 w-10"></div>
    //                 <div className="flex-1 space-y-2">
    //                   <div className="h-4 bg-muted rounded w-3/4"></div>
    //                   <div className="h-3 bg-muted rounded w-1/2"></div>
    //                 </div>
    //               </div>
    //             ))}
    //           </div>
    //         ) : todayJobs.length === 0 ? (
    //           <div className="text-center py-8">
    //             <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
    //             <p className="text-muted-foreground">
    //               No jobs scheduled for today
    //             </p>
    //             <p className="text-sm text-muted-foreground">
    //               Enjoy your free day!
    //             </p>
    //           </div>
    //         ) : (
    //           <div className="space-y-4">
    //             {todayJobs.slice(0, 5).map((job, index) => (
    //               <div
    //                 key={job.id}
    //                 className="flex items-center justify-between p-4 border rounded-xl hover:shadow-card transition-all duration-200 hover:border-primary/20 group"
    //                 style={{ animationDelay: `${index * 100}ms` }}>
    //                 <div className="flex items-center gap-3">
    //                   <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
    //                     <Briefcase className="h-5 w-5 text-white" />
    //                   </div>
    //                   <div>
    //                     <p className="font-semibold text-foreground">
    //                       {job.title}
    //                     </p>
    //                     <p className="text-sm text-muted-foreground flex items-center gap-1">
    //                       <Users className="h-3 w-3" />
    //                       {getClientName(job.client_id)}
    //                     </p>
    //                     {job.scheduled_date && (
    //                       <p className="text-sm text-muted-foreground flex items-center gap-1">
    //                         <Clock className="h-3 w-3" />
    //                         {format(new Date(job.scheduled_date), "h:mm a")}
    //                       </p>
    //                     )}
    //                   </div>
    //                 </div>
    //                 <div className="text-right">
    //                   <span
    //                     className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
    //                       job.status === "completed"
    //                         ? "status-success"
    //                         : job.status === "scheduled"
    //                         ? "status-info"
    //                         : "bg-gray-100 text-gray-800"
    //                     }`}>
    //                     {job.status}
    //                   </span>
    //                   {job.total_amount && (
    //                     <p className="text-sm font-bold mt-1 text-green-600">
    //                       $
    //                       {parseFloat(
    //                         job.total_amount.toString(),
    //                       ).toLocaleString()}
    //                     </p>
    //                   )}
    //                 </div>
    //               </div>
    //             ))}
    //           </div>
    //         )}
    //       </CardContent>
    //     </Card>
    //     <Card className="card-hover border-0 shadow-card">
    //       <CardHeader className="bg-gradient-accent rounded-t-lg">
    //         <CardTitle className="flex items-center gap-2 text-[#000000] font-semibold text-[24px]">
    //           <img
    //             src="./assets/images/upcoming-jobs.png"
    //             alt="upcoming jobs"
    //             className="h-[22.86px] w-[22.86px]"
    //           />
    //           Upcoming Jobs
    //         </CardTitle>
    //         <CardDescription className="text-[14px] text-[#6B7280] font-regular">
    //           Next 3 days ({upcomingJobs.length} jobs)
    //         </CardDescription>
    //       </CardHeader>
    //       <CardContent className="p-6">
    //         {loading ? (
    //           <div className="space-y-4">
    //             {[1, 2, 3].map((i) => (
    //               <div
    //                 key={i}
    //                 className="animate-pulse flex items-center space-x-4">
    //                 <div className="rounded-full bg-muted h-10 w-10"></div>
    //                 <div className="flex-1 space-y-2">
    //                   <div className="h-4 bg-muted rounded w-3/4"></div>
    //                   <div className="h-3 bg-muted rounded w-1/2"></div>
    //                 </div>
    //               </div>
    //             ))}
    //           </div>
    //         ) : upcomingJobs.length === 0 ? (
    //           <div className="text-center py-8">
    //             <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
    //             <p className="text-muted-foreground">
    //               No upcoming jobs in the next 3 days
    //             </p>
    //             <p className="text-sm text-muted-foreground">
    //               Time to book more appointments!
    //             </p>
    //           </div>
    //         ) : (
    //           <div className="space-y-4">
    //             {upcomingJobs.slice(0, 5).map((job, index) => (
    //               <div
    //                 key={job.id}
    //                 className="flex items-center justify-between p-4 border rounded-xl hover:shadow-card transition-all duration-200 hover:border-primary/20 group"
    //                 style={{ animationDelay: `${index * 100}ms` }}>
    //                 <div className="flex items-center gap-3">
    //                   <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
    //                     <Briefcase className="h-5 w-5 text-white" />
    //                   </div>
    //                   <div>
    //                     <p className="font-semibold text-foreground">
    //                       {job.title}
    //                     </p>
    //                     <p className="text-sm text-muted-foreground flex items-center gap-1">
    //                       <Users className="h-3 w-3" />
    //                       {getClientName(job.client_id)}
    //                     </p>
    //                     {job.scheduled_date && (
    //                       <p className="text-sm text-muted-foreground">
    //                         {format(
    //                           new Date(job.scheduled_date),
    //                           "MMM dd, h:mm a",
    //                         )}
    //                       </p>
    //                     )}
    //                   </div>
    //                 </div>
    //                 <div className="text-right">
    //                   <span
    //                     className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
    //                       job.status === "completed"
    //                         ? "status-success"
    //                         : job.status === "scheduled"
    //                         ? "status-info"
    //                         : "bg-gray-100 text-gray-800"
    //                     }`}>
    //                     {job.status}
    //                   </span>
    //                   {job.total_amount && (
    //                     <p className="text-sm font-bold mt-1 text-green-600">
    //                       $
    //                       {parseFloat(
    //                         job.total_amount.toString(),
    //                       ).toLocaleString()}
    //                     </p>
    //                   )}
    //                 </div>
    //               </div>
    //             ))}
    //           </div>
    //         )}
    //       </CardContent>
    //     </Card>
    //   </div>

    //   {/* Quick Actions Section */}
    //   <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
    //     <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
    //       <div className="w-full sm:w-auto sm:min-w-[200px]">
    //         <h2 className="flex items-center gap-2 text-[24px] font-semibold text-[#000000]">
    //           <img
    //             src="./assets/images/quick-actions.png"
    //             alt="quick actions"
    //             className="h-[22.86px] w-[22.86px]"
    //           />
    //           Quick Actions
    //         </h2>
    //         <p className="text-[14px] text-[#6B7280] font-regular ml-8">
    //           Get started with these common
    //           <br />
    //           tasks to grow your business
    //         </p>
    //       </div>

    //       <div className="flex-1 flex flex-col sm:flex-row gap-4 ml-16">
    //         {/* New Booking Card */}
    //         <div
    //           onClick={() => navigate("/dashboard/calendar")}
    //           className=" w-[251px] h-[71px] flex items-center p-4 transition-all duration-200 bg-[#c4d2f1] border-2 rounded-sm cursor-pointer group border-[#5485ee] hover:shadow-md ">
    //           <div className="text-left">
    //             <h3 className="font-semibold text-[14px] text-[#000000]">
    //               New Booking
    //             </h3>
    //             <p className="text-[12px] text-[#000000] font-regular">
    //               Schedule a service appointment
    //             </p>
    //           </div>
    //           <div className="flex-shrink-0 flex items-center justify-center w-[28px] h-[28px] rounded-sm bg-white transition-colors ml-auto mb-auto">
    //             <Plus className="w-5 h-5 text-[#0051FE]" />
    //           </div>
    //         </div>

    //         {/* Add Client Card */}
    //         <div
    //           onClick={() => navigate("/dashboard/clients")}
    //           className="w-[251px] h-[71px] flex items-center p-4 transition-all duration-200 bg-[#ebcdb3] border-2 rounded-sm cursor-pointer group border-[#e78631] hover:shadow-md ">
    //           <div className="text-left">
    //             <h3 className="font-semibold text-[14px] text-[#000000]">
    //               Add Client
    //             </h3>
    //             <p className="text-[12px] text-[#000000] font-regular">
    //               Grow your customer base
    //             </p>
    //           </div>
    //           <div className="flex-shrink-0 flex items-center justify-center w-[28px] h-[28px] rounded-sm bg-white transition-colors ml-auto mb-auto">
    //             <Users className="w-5 h-5 text-[#FA7E16]" />
    //           </div>
    //         </div>

    //         {/* Create Invoice Card */}
    //         <div
    //           onClick={() => navigate("/dashboard/reports")}
    //           className="w-[251px] h-[71px] flex items-center p-4 transition-all duration-200 bg-[#f8e9bc] border-2 rounded-sm cursor-pointer group border-[#f1be24] hover:shadow-md">
    //           <div className="text-left">
    //             <h3 className="font-semibold text-[14px] text-[#000000]">
    //               View Reports
    //             </h3>
    //             <p className="text-[12px] text-[#000000] font-regular">
    //               Track your performance
    //             </p>
    //           </div>
    //           <div className="flex-shrink-0 flex items-center justify-center w-[28px] h-[28px] rounded-sm bg-white transition-colors ml-auto mb-auto">
    //             <TrendingUp className="w-5 h-5 text-[#FABE15]" />
    //           </div>
    //         </div>
    //       </div>
    //     </div>
    //   </div>
    // </div>

    <div className="flex-1 flex items-center justify-center min-h-[80vh] w-full">
      <div className="text-center p-8">
        <h2 className="text-4xl font-bold text-gray-800 mb-4">Coming Soon</h2>
        <p className="text-xl text-gray-600">
          We're working on something awesome!
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
