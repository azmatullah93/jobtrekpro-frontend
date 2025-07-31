import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { format, subDays, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
  CalendarIcon, Download, TrendingUp, TrendingDown, 
  Target, Users, Clock, DollarSign, Package 
} from 'lucide-react';

interface Job {
  id: string;
  title: string;
  status: string;
  total_amount: number | null;
  scheduled_date: string | null;
  created_at: string;
  client_id: string | null;
}

interface Client {
  id: string;
  name: string;
  created_at: string;
}

interface RevenueData {
  date: string;
  revenue: number;
  jobs: number;
}

interface ServiceData {
  service: string;
  count: number;
  revenue: number;
}

const Reports = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({ from: subDays(new Date(), 30), to: new Date() });
  const [selectedPeriod, setSelectedPeriod] = useState('30days');

  useEffect(() => {
    // Always fetch data for development mode
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Mock data for development - REMOVE BEFORE PRODUCTION
      const mockJobs = [
        { id: '1', title: 'HVAC Repair', status: 'completed', total_amount: 450, scheduled_date: '2024-01-14T09:00:00Z', created_at: '2024-01-14T09:00:00Z', client_id: '1' },
        { id: '2', title: 'Plumbing Installation', status: 'scheduled', total_amount: 280, scheduled_date: new Date().toISOString(), created_at: '2024-01-14T10:00:00Z', client_id: '2' },
        { id: '3', title: 'Electrical Inspection', status: 'completed', total_amount: 150, scheduled_date: '2024-01-13T14:00:00Z', created_at: '2024-01-13T14:00:00Z', client_id: '3' },
        { id: '4', title: 'Carpet Cleaning', status: 'scheduled', total_amount: 120, scheduled_date: '2024-01-15T11:00:00Z', created_at: '2024-01-14T11:00:00Z', client_id: '4' },
        { id: '5', title: 'Window Replacement', status: 'completed', total_amount: 890, scheduled_date: '2024-01-12T13:00:00Z', created_at: '2024-01-12T13:00:00Z', client_id: '5' },
        { id: '6', title: 'Appliance Repair', status: 'scheduled', total_amount: 200, scheduled_date: '2024-01-16T10:00:00Z', created_at: '2024-01-14T12:00:00Z', client_id: '1' },
        { id: '7', title: 'Bathroom Renovation', status: 'completed', total_amount: 2400, scheduled_date: '2024-01-11T10:00:00Z', created_at: '2024-01-11T10:00:00Z', client_id: '2' },
        { id: '8', title: 'Lawn Maintenance', status: 'completed', total_amount: 85, scheduled_date: '2024-01-10T13:00:00Z', created_at: '2024-01-10T13:00:00Z', client_id: '3' },
        { id: '9', title: 'Roof Inspection', status: 'completed', total_amount: 300, scheduled_date: '2024-01-09T09:00:00Z', created_at: '2024-01-09T09:00:00Z', client_id: '4' },
        { id: '10', title: 'Kitchen Repair', status: 'completed', total_amount: 650, scheduled_date: '2024-01-08T14:00:00Z', created_at: '2024-01-08T14:00:00Z', client_id: '5' },
      ];

      const mockClients = [
        { id: '1', name: 'Acme Corp', created_at: '2024-01-15T10:00:00Z' },
        { id: '2', name: 'Smith Residence', created_at: '2024-01-10T14:30:00Z' },
        { id: '3', name: 'Johnson Industries', created_at: '2024-01-08T09:15:00Z' },
        { id: '4', name: 'Brown Family', created_at: '2024-01-05T16:45:00Z' },
        { id: '5', name: 'Green Solutions', created_at: '2024-01-20T11:20:00Z' },
      ];

      setJobs(mockJobs);
      setClients(mockClients);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter jobs by date range
  const filteredJobs = jobs.filter(job => {
    if (!job.created_at) return false;
    const jobDate = new Date(job.created_at);
    return isWithinInterval(jobDate, { start: dateRange.from, end: dateRange.to });
  });

  // Revenue trend data
  const getRevenueData = (): RevenueData[] => {
    const data: { [key: string]: { revenue: number; jobs: number } } = {};
    
    filteredJobs.forEach(job => {
      const date = format(new Date(job.created_at), 'MMM dd');
      if (!data[date]) {
        data[date] = { revenue: 0, jobs: 0 };
      }
      data[date].jobs += 1;
      if (job.status === 'completed' && job.total_amount) {
        data[date].revenue += parseFloat(job.total_amount.toString());
      }
    });

    return Object.entries(data).map(([date, values]) => ({
      date,
      revenue: values.revenue,
      jobs: values.jobs
    }));
  };

  // Job completion rate
  const getCompletionStats = () => {
    const total = filteredJobs.length;
    const completed = filteredJobs.filter(job => job.status === 'completed').length;
    const cancelled = filteredJobs.filter(job => job.status === 'cancelled').length;
    const pending = filteredJobs.filter(job => job.status === 'scheduled').length;
    
    return {
      total,
      completed,
      cancelled,
      pending,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
    };
  };

  // Top services data
  const getTopServices = (): ServiceData[] => {
    const services: { [key: string]: { count: number; revenue: number } } = {};
    
    filteredJobs.forEach(job => {
      const service = job.title || 'Unknown Service';
      if (!services[service]) {
        services[service] = { count: 0, revenue: 0 };
      }
      services[service].count += 1;
      if (job.status === 'completed' && job.total_amount) {
        services[service].revenue += parseFloat(job.total_amount.toString());
      }
    });

    return Object.entries(services)
      .map(([service, data]) => ({ service, ...data }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  };

  // Top clients data
  const getTopClients = () => {
    const clientRevenue: { [key: string]: number } = {};
    const clientJobs: { [key: string]: number } = {};
    
    filteredJobs.forEach(job => {
      if (job.client_id) {
        const client = clients.find(c => c.id === job.client_id);
        const clientName = client?.name || 'Unknown Client';
        
        clientJobs[clientName] = (clientJobs[clientName] || 0) + 1;
        
        if (job.status === 'completed' && job.total_amount) {
          clientRevenue[clientName] = (clientRevenue[clientName] || 0) + 
            parseFloat(job.total_amount.toString());
        }
      }
    });

    return Object.entries(clientRevenue)
      .map(([name, revenue]) => ({ 
        name, 
        revenue, 
        jobs: clientJobs[name] || 0 
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  };

  const handlePeriodChange = (period: string) => {
    setSelectedPeriod(period);
    const now = new Date();
    
    switch (period) {
      case '7days':
        setDateRange({ from: subDays(now, 7), to: now });
        break;
      case '30days':
        setDateRange({ from: subDays(now, 30), to: now });
        break;
      case 'thisMonth':
        setDateRange({ from: startOfMonth(now), to: endOfMonth(now) });
        break;
      case '90days':
        setDateRange({ from: subDays(now, 90), to: now });
        break;
    }
  };

  const revenueData = getRevenueData();
  const completionStats = getCompletionStats();
  const topServices = getTopServices();
  const topClients = getTopClients();
  const totalRevenue = filteredJobs
    .filter(job => job.status === 'completed')
    .reduce((sum, job) => sum + (parseFloat(job.total_amount?.toString() || '0')), 0);

  const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))', '#8884d8', '#82ca9d'];

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-500 to-purple-700 p-8 text-white shadow-xl-custom">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-4xl font-bold tracking-tight mb-2">
              Reports & Analytics 📊
            </h2>
            <p className="text-white/90 text-lg">
              Insights into your business performance and growth
            </p>
          </div>
          
          <div className="flex gap-3">
            <Select value={selectedPeriod} onValueChange={handlePeriodChange}>
              <SelectTrigger className="w-40 bg-white/20 backdrop-blur-sm border-white/30 text-white">
                <SelectValue placeholder="Select period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7days">Last 7 days</SelectItem>
                <SelectItem value="30days">Last 30 days</SelectItem>
                <SelectItem value="thisMonth">This month</SelectItem>
                <SelectItem value="90days">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
            
            <Button 
              variant="outline" 
              className="bg-white/20 backdrop-blur-sm border border-white/30 hover:bg-white/30 text-white transition-all duration-300 hover:scale-105"
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
        <div className="absolute -top-4 -right-4 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
        <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-white/10 rounded-full blur-lg"></div>
      </div>

      {/* Enhanced Key Metrics */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="card-hover group relative overflow-hidden border-0 shadow-card">
          <div className="absolute inset-0 bg-gradient-success opacity-10"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
            <div className="p-2 bg-gradient-to-br from-green-400 to-green-600 rounded-lg">
              <DollarSign className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-3xl font-bold text-foreground mb-1 animate-scale-pulse">
              ${totalRevenue.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              From {filteredJobs.filter(j => j.status === 'completed').length} completed jobs
            </p>
          </CardContent>
        </Card>

        <Card className="card-hover group relative overflow-hidden border-0 shadow-card">
          <div className="absolute inset-0 bg-gradient-primary opacity-10"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completion Rate</CardTitle>
            <div className="p-2 bg-gradient-primary rounded-lg">
              <Target className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-3xl font-bold text-foreground mb-1 animate-scale-pulse">
              {completionStats.completionRate}%
            </div>
            <p className="text-xs text-muted-foreground">
              {completionStats.completed} of {completionStats.total} jobs
            </p>
          </CardContent>
        </Card>

        <Card className="card-hover group relative overflow-hidden border-0 shadow-card">
          <div className="absolute inset-0 bg-gradient-warning opacity-10"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="text-sm font-medium text-muted-foreground">Average Job Value</CardTitle>
            <div className="p-2 bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg">
              <TrendingUp className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-3xl font-bold text-foreground mb-1 animate-scale-pulse">
              ${completionStats.completed > 0 ? Math.round(totalRevenue / completionStats.completed) : 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Per completed job
            </p>
          </CardContent>
        </Card>

        <Card className="card-hover group relative overflow-hidden border-0 shadow-card">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-blue-600 opacity-10"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Jobs</CardTitle>
            <div className="p-2 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg">
              <Clock className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-3xl font-bold text-foreground mb-1 animate-scale-pulse">
              {completionStats.pending}
            </div>
            <p className="text-xs text-muted-foreground">
              Scheduled jobs
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Revenue Trend */}
        <Card className="card-hover border-0 shadow-card overflow-hidden">
          <div className="absolute inset-0 bg-gradient-card opacity-30"></div>
          <CardHeader className="relative z-10 bg-gradient-accent rounded-t-lg">
            <CardTitle className="flex items-center gap-2">
              <div className="p-2 bg-green-500 rounded-lg">
                <TrendingUp className="h-5 w-5 text-white" />
              </div>
              Revenue Trend
            </CardTitle>
            <CardDescription>Daily revenue over selected period</CardDescription>
          </CardHeader>
          <CardContent className="relative z-10 p-6">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip 
                  formatter={(value) => [`$${value}`, 'Revenue']}
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={3}
                  name="Revenue"
                  dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Job Status Distribution */}
        <Card className="card-hover border-0 shadow-card overflow-hidden">
          <div className="absolute inset-0 bg-gradient-card opacity-30"></div>
          <CardHeader className="relative z-10 bg-gradient-accent rounded-t-lg">
            <CardTitle className="flex items-center gap-2">
              <div className="p-2 bg-blue-500 rounded-lg">
                <Target className="h-5 w-5 text-white" />
              </div>
              Job Status Distribution
            </CardTitle>
            <CardDescription>Breakdown of job statuses</CardDescription>
          </CardHeader>
          <CardContent className="relative z-10 p-6">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'Completed', value: completionStats.completed, color: COLORS[0] },
                    { name: 'Pending', value: completionStats.pending, color: COLORS[1] },
                    { name: 'Cancelled', value: completionStats.cancelled, color: COLORS[2] }
                  ]}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {[{ name: 'Completed' }, { name: 'Pending' }, { name: 'Cancelled' }].map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Top Services and Clients */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="card-hover border-0 shadow-card overflow-hidden">
          <div className="absolute inset-0 bg-gradient-card opacity-30"></div>
          <CardHeader className="relative z-10 bg-gradient-accent rounded-t-lg">
            <CardTitle className="flex items-center gap-2">
              <div className="p-2 bg-purple-500 rounded-lg">
                <Package className="h-5 w-5 text-white" />
              </div>
              Top Services
            </CardTitle>
            <CardDescription>Most popular services by revenue</CardDescription>
          </CardHeader>
          <CardContent className="relative z-10 p-6">
            <div className="space-y-4">
              {topServices.map((service, index) => (
                <div key={service.service} className="flex items-center justify-between p-4 border rounded-xl hover:shadow-card transition-all duration-200 hover:border-primary/20 group">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold">
                      #{index + 1}
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{service.service}</p>
                      <p className="text-sm text-muted-foreground">{service.count} jobs completed</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600 text-lg">${service.revenue.toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover border-0 shadow-card overflow-hidden">
          <div className="absolute inset-0 bg-gradient-card opacity-30"></div>
          <CardHeader className="relative z-10 bg-gradient-accent rounded-t-lg">
            <CardTitle className="flex items-center gap-2">
              <div className="p-2 bg-orange-500 rounded-lg">
                <Users className="h-5 w-5 text-white" />
              </div>
              Top Clients
            </CardTitle>
            <CardDescription>Highest revenue generating clients</CardDescription>
          </CardHeader>
          <CardContent className="relative z-10 p-6">
            <div className="space-y-4">
              {topClients.map((client, index) => (
                <div key={client.name} className="flex items-center justify-between p-4 border rounded-xl hover:shadow-card transition-all duration-200 hover:border-primary/20 group">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg flex items-center justify-center text-white font-bold">
                      #{index + 1}
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{client.name}</p>
                      <p className="text-sm text-muted-foreground">{client.jobs} jobs completed</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600 text-lg">${client.revenue.toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Reports;