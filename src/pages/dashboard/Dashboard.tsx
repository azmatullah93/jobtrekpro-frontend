import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import api from '@/lib/axios';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { format, isToday, addDays, isBefore, isAfter } from 'date-fns';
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
  MapPin
} from 'lucide-react';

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
      const [jobsResponse, clientsResponse, invoicesResponse] = await Promise.all([
        api.get('/jobs'),
        api.get('/clients'),
        api.get('/invoices')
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

      const completedJobs = jobs.filter((job: any) => job.status === 'completed').length;
      const pendingJobs = jobs.filter((job: any) => job.status === 'scheduled').length;
      
      const totalRevenue = jobs.reduce((sum: number, job: any) => {
        return sum + (job.status === 'completed' ? (job.total_amount || 0) : 0);
      }, 0);

      // Monthly revenue
      const monthlyRevenue = jobs.filter((job: any) => {
        if (!job.created_at) return false;
        const jobDate = new Date(job.created_at);
        return jobDate >= thisMonthStart && job.status === 'completed';
      }).reduce((sum: number, job: any) => sum + (job.total_amount || 0), 0);

      // New clients this week
      const weeklyNewClients = clients.filter((client: any) => {
        if (!client.created_at) return false;
        const clientDate = new Date(client.created_at);
        return clientDate >= thisWeekStart;
      }).length;

      // Open invoices (pending jobs with amounts)
      const openInvoices = jobs.filter((job: any) => 
        job.status === 'scheduled' && job.total_amount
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
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Revenue This Month',
      value: `$${stats.monthlyRevenue.toLocaleString()}`,
      icon: DollarSign,
      description: 'Current month earnings',
      color: 'text-emerald-600',
    },
    {
      title: 'New Clients This Week',
      value: stats.weeklyNewClients,
      icon: Users,
      description: 'Recently added',
      color: 'text-blue-600',
    },
    {
      title: 'Today\'s Jobs',
      value: stats.todayJobs,
      icon: Calendar,
      description: 'Scheduled for today',
      color: 'text-orange-600',
    },
    {
      title: 'Open Invoices',
      value: stats.openInvoices,
      icon: FileText,
      description: 'Pending payments',
      color: 'text-red-600',
    },
  ];

  const getClientName = (clientId: string | null) => {
    if (!clientId) return 'No Client';
    const client = clients.find(c => c.id === clientId);
    return client?.name || 'Unknown Client';
  };

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-primary p-8 text-white shadow-xl-custom">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative z-10">
          <h2 className="text-4xl font-bold tracking-tight mb-2">
            Welcome back! 👋
          </h2>
          <p className="text-white/90 text-lg">
            Here's an overview of your business performance today.
          </p>
        </div>
        <div className="absolute -top-4 -right-4 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
        <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-white/10 rounded-full blur-lg"></div>
      </div>

      {/* Enhanced Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, index) => (
          <Card key={stat.title} className="card-hover group relative overflow-hidden border-0 shadow-card">
            <div className="absolute inset-0 bg-gradient-card opacity-50"></div>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-lg bg-gradient-to-br ${
                index === 0 ? 'from-emerald-400 to-emerald-600' :
                index === 1 ? 'from-blue-400 to-blue-600' :
                index === 2 ? 'from-orange-400 to-orange-600' :
                'from-red-400 to-red-600'
              }`}>
                <stat.icon className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold text-foreground mb-1">
                {loading ? (
                  <div className="animate-pulse bg-muted rounded h-8 w-20"></div>
                ) : (
                  <span className="animate-scale-pulse">{stat.value}</span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Enhanced Job Cards */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="card-hover border-0 shadow-card">
          <CardHeader className="bg-gradient-accent rounded-t-lg">
            <CardTitle className="flex items-center gap-2 text-foreground">
              <div className="p-2 bg-orange-500 rounded-lg">
                <Calendar className="h-5 w-5 text-white" />
              </div>
              Today's Jobs
            </CardTitle>
            <CardDescription>
              {stats.todayJobs} jobs scheduled for today
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="animate-pulse flex items-center space-x-4">
                    <div className="rounded-full bg-muted h-10 w-10"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-muted rounded w-3/4"></div>
                      <div className="h-3 bg-muted rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : todayJobs.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                <p className="text-muted-foreground">No jobs scheduled for today</p>
                <p className="text-sm text-muted-foreground">Enjoy your free day!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {todayJobs.slice(0, 5).map((job, index) => (
                  <div 
                    key={job.id} 
                    className="flex items-center justify-between p-4 border rounded-xl hover:shadow-card transition-all duration-200 hover:border-primary/20 group"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Briefcase className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{job.title}</p>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {getClientName(job.client_id)}
                        </p>
                        {job.scheduled_date && (
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {format(new Date(job.scheduled_date), 'h:mm a')}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                        job.status === 'completed' ? 'status-success' :
                        job.status === 'scheduled' ? 'status-info' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {job.status}
                      </span>
                      {job.total_amount && (
                        <p className="text-sm font-bold mt-1 text-green-600">
                          ${parseFloat(job.total_amount.toString()).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Enhanced Upcoming Jobs */}
        <Card className="card-hover border-0 shadow-card">
          <CardHeader className="bg-gradient-accent rounded-t-lg">
            <CardTitle className="flex items-center gap-2 text-foreground">
              <div className="p-2 bg-blue-500 rounded-lg">
                <Clock className="h-5 w-5 text-white" />
              </div>
              Upcoming Jobs
            </CardTitle>
            <CardDescription>
              Next 3 days ({upcomingJobs.length} jobs)
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="animate-pulse flex items-center space-x-4">
                    <div className="rounded-full bg-muted h-10 w-10"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-muted rounded w-3/4"></div>
                      <div className="h-3 bg-muted rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : upcomingJobs.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                <p className="text-muted-foreground">No upcoming jobs in the next 3 days</p>
                <p className="text-sm text-muted-foreground">Time to book more appointments!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingJobs.slice(0, 5).map((job, index) => (
                  <div 
                    key={job.id} 
                    className="flex items-center justify-between p-4 border rounded-xl hover:shadow-card transition-all duration-200 hover:border-primary/20 group"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Briefcase className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{job.title}</p>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {getClientName(job.client_id)}
                        </p>
                        {job.scheduled_date && (
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(job.scheduled_date), 'MMM dd, h:mm a')}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                        job.status === 'completed' ? 'status-success' :
                        job.status === 'scheduled' ? 'status-info' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {job.status}
                      </span>
                      {job.total_amount && (
                        <p className="text-sm font-bold mt-1 text-green-600">
                          ${parseFloat(job.total_amount.toString()).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Quick Actions */}
      <Card className="card-hover border-0 shadow-card overflow-hidden">
        <div className="absolute inset-0 bg-gradient-card opacity-30"></div>
        <CardHeader className="relative z-10">
          <CardTitle className="text-2xl">Quick Actions</CardTitle>
          <CardDescription>
            Get started with these common tasks to grow your business
          </CardDescription>
        </CardHeader>
        <CardContent className="relative z-10">
          <div className="grid gap-6 md:grid-cols-3">
            <Button 
              onClick={() => navigate('/dashboard/calendar')}
              className="h-auto p-6 flex flex-col items-center gap-4 bg-gradient-to-br from-green-400 to-green-600 hover:from-green-500 hover:to-green-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            >
              <div className="p-3 bg-white/20 rounded-xl">
                <Plus className="h-8 w-8" />
              </div>
              <div className="text-center">
                <h3 className="font-semibold text-lg">New Booking</h3>
                <p className="text-sm text-white/90">Schedule a service appointment</p>
              </div>
            </Button>
            
            <Button 
              onClick={() => navigate('/dashboard/clients')}
              className="h-auto p-6 flex flex-col items-center gap-4 bg-gradient-to-br from-blue-400 to-blue-600 hover:from-blue-500 hover:to-blue-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            >
              <div className="p-3 bg-white/20 rounded-xl">
                <Users className="h-8 w-8" />
              </div>
              <div className="text-center">
                <h3 className="font-semibold text-lg">Add Client</h3>
                <p className="text-sm text-white/90">Grow your customer base</p>
              </div>
            </Button>
            
            <Button 
              onClick={() => navigate('/dashboard/reports')}
              className="h-auto p-6 flex flex-col items-center gap-4 bg-gradient-to-br from-purple-400 to-purple-600 hover:from-purple-500 hover:to-purple-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            >
              <div className="p-3 bg-white/20 rounded-xl">
                <TrendingUp className="h-8 w-8" />
              </div>
              <div className="text-center">
                <h3 className="font-semibold text-lg">View Reports</h3>
                <p className="text-sm text-white/90">Track your performance</p>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;