import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import api from "@/lib/axios";
import {
  Bell,
  Briefcase,
  Calendar,
  Clock,
  DollarSign,
  MapPin,
  Settings,
  Star
} from "lucide-react";
import { useEffect, useState } from "react";

export default function ContractorPortal() {
  const [contractorData, setContractorData] = useState<any>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    specializations: [],
    skillLevel: "",
    yearsExperience: 0,
    hourlyRate: 0,
    homeBaseAddress: "",
    serviceRadius: 25,
    hasVehicle: false,
    vehicleType: "",
    ownsTools: false,
    totalJobs: 0,
    completedJobs: 0,
    avgRating: 0,
    earnings: {
      thisMonth: 0,
      lastMonth: 0,
      total: 0
    },
    availability: {
      monday: { available: true, startTime: "08:00", endTime: "17:00" },
      tuesday: { available: true, startTime: "08:00", endTime: "17:00" },
      wednesday: { available: true, startTime: "08:00", endTime: "17:00" },
      thursday: { available: true, startTime: "08:00", endTime: "17:00" },
      friday: { available: true, startTime: "08:00", endTime: "17:00" },
      saturday: { available: false, startTime: "09:00", endTime: "15:00" },
      sunday: { available: false, startTime: "09:00", endTime: "15:00" }
    }
  });

  useEffect(() => {
    const loadMyProfile = async () => {
      try {
        const res = await api.get("/contractors/me");
        const c = res.data.data;
        setContractorData((prev: any) => ({
          ...prev,
          firstName: c.first_name || "",
          lastName: c.last_name || "",
          email: c.email || "",
          phone: c.phone || "",
          specializations: c.specializations || [],
          skillLevel: c.skill_level || "",
          yearsExperience: c.years_experience || 0,
          hourlyRate: c.hourly_rate || 0,
          homeBaseAddress: c.home_base_address || "",
          serviceRadius: c.service_radius || 25,
          hasVehicle: c.has_vehicle || false,
          vehicleType: c.vehicle_type || "",
          ownsTools: c.owns_tools || false,
        }));
      } catch (e) {
        // ignore for now
      }
    };
    loadMyProfile();
  }, []);

  const [upcomingJobs, setUpcomingJobs] = useState([
    {
      id: 1,
      title: "House Cleaning - 3BR/2BA",
      client: "Sarah Williams",
      address: "456 Oak Ave, City, State",
      date: "2024-01-22",
      time: "10:00 AM",
      duration: "3 hours",
      payment: "$150",
      status: "confirmed"
    },
    {
      id: 2,
      title: "Office Cleaning - Weekly",
      client: "Downtown Corp",
      address: "789 Business Blvd, City, State",
      date: "2024-01-23",
      time: "6:00 PM",
      duration: "2 hours",
      payment: "$120",
      status: "pending"
    },
    {
      id: 3,
      title: "Deep Cleaning - Move-out",
      client: "Michael Chen",
      address: "321 Elm St, City, State",
      date: "2024-01-24",
      time: "9:00 AM",
      duration: "5 hours",
      payment: "$300",
      status: "confirmed"
    }
  ]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <Badge variant="default" className="bg-green-100 text-green-800 border-green-300">Confirmed</Badge>;
      case 'pending':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 border-yellow-300">Pending</Badge>;
      case 'completed':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-300">Completed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Contractor Portal</h1>
          <p className="text-muted-foreground">Welcome back, {contractorData.firstName}!</p>
        </div>
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="icon">
            <Bell className="h-4 w-4" />
          </Button>
          <Avatar>
            <AvatarImage src="/placeholder-avatar.jpg" alt="Profile" />
            <AvatarFallback>
              {contractorData.firstName[0]}{contractorData.lastName[0]}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>

      <Tabs defaultValue="dashboard" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="jobs">Jobs</TabsTrigger>
          <TabsTrigger value="schedule">Schedule</TabsTrigger>
          <TabsTrigger value="earnings">Earnings</TabsTrigger>
          <TabsTrigger value="profile">Profile</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Jobs</CardTitle>
                <Briefcase className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{contractorData.totalJobs}</div>
                <p className="text-xs text-muted-foreground">
                  {contractorData.completedJobs} completed
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{contractorData.avgRating}</div>
                <p className="text-xs text-muted-foreground">
                  Based on {contractorData.completedJobs} reviews
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">This Month</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${contractorData.earnings.thisMonth}</div>
                <p className="text-xs text-muted-foreground">
                  +{Math.round(((contractorData.earnings.thisMonth - contractorData.earnings.lastMonth) / contractorData.earnings.lastMonth) * 100)}% from last month
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Upcoming Jobs</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{upcomingJobs.length}</div>
                <p className="text-xs text-muted-foreground">
                  Next 7 days
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Upcoming Jobs</CardTitle>
                <CardDescription>Your scheduled work for the next few days</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {upcomingJobs.slice(0, 3).map((job) => (
                    <div key={job.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="space-y-1">
                        <p className="font-medium">{job.title}</p>
                        <p className="text-sm text-muted-foreground">{job.client}</p>
                        <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                          <div className="flex items-center">
                            <Calendar className="h-3 w-3 mr-1" />
                            {job.date} at {job.time}
                          </div>
                          <div className="flex items-center">
                            <Clock className="h-3 w-3 mr-1" />
                            {job.duration}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-green-600">{job.payment}</p>
                        {getStatusBadge(job.status)}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common tasks and updates</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start">
                  <MapPin className="h-4 w-4 mr-2" />
                  Update Current Location
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Clock className="h-4 w-4 mr-2" />
                  Update Availability
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Star className="h-4 w-4 mr-2" />
                  View Reviews
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Settings className="h-4 w-4 mr-2" />
                  Account Settings
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="jobs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>All Jobs</CardTitle>
              <CardDescription>View and manage your job assignments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {upcomingJobs.map((job) => (
                  <Card key={job.id} className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <h4 className="font-semibold">{job.title}</h4>
                        <p className="text-sm text-muted-foreground">{job.client}</p>
                        <div className="flex items-center space-x-4 text-sm">
                          <div className="flex items-center">
                            <MapPin className="h-3 w-3 mr-1" />
                            {job.address}
                          </div>
                          <div className="flex items-center">
                            <Calendar className="h-3 w-3 mr-1" />
                            {job.date} at {job.time}
                          </div>
                          <div className="flex items-center">
                            <Clock className="h-3 w-3 mr-1" />
                            {job.duration}
                          </div>
                        </div>
                      </div>
                      <div className="text-right space-y-2">
                        <p className="font-semibold text-green-600">{job.payment}</p>
                        {getStatusBadge(job.status)}
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline">View Details</Button>
                          {job.status === 'pending' && (
                            <Button size="sm">Accept</Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedule" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Availability Schedule</CardTitle>
              <CardDescription>Manage your work schedule and availability</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {days.map((day) => (
                  <div key={day} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-20">
                        <p className="font-medium capitalize">{day}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={contractorData.availability[day as keyof typeof contractorData.availability].available}
                          onChange={(e) => {
                            setContractorData(prev => ({
                              ...prev,
                              availability: {
                                ...prev.availability,
                                [day]: {
                                  ...prev.availability[day as keyof typeof prev.availability],
                                  available: e.target.checked
                                }
                              }
                            }));
                          }}
                          className="rounded"
                        />
                        <span className="text-sm">Available</span>
                      </div>
                    </div>
                    {contractorData.availability[day as keyof typeof contractorData.availability].available && (
                      <div className="flex items-center space-x-2">
                        <Input
                          type="time"
                          value={contractorData.availability[day as keyof typeof contractorData.availability].startTime}
                          onChange={(e) => {
                            setContractorData(prev => ({
                              ...prev,
                              availability: {
                                ...prev.availability,
                                [day]: {
                                  ...prev.availability[day as keyof typeof prev.availability],
                                  startTime: e.target.value
                                }
                              }
                            }));
                          }}
                          className="w-24"
                        />
                        <span>to</span>
                        <Input
                          type="time"
                          value={contractorData.availability[day as keyof typeof contractorData.availability].endTime}
                          onChange={(e) => {
                            setContractorData(prev => ({
                              ...prev,
                              availability: {
                                ...prev.availability,
                                [day]: {
                                  ...prev.availability[day as keyof typeof prev.availability],
                                  endTime: e.target.value
                                }
                              }
                            }));
                          }}
                          className="w-24"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div className="pt-4">
                <Button>Save Schedule</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="earnings" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">This Month</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${contractorData.earnings.thisMonth}</div>
                <p className="text-xs text-muted-foreground">
                  +{Math.round(((contractorData.earnings.thisMonth - contractorData.earnings.lastMonth) / contractorData.earnings.lastMonth) * 100)}% from last month
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Last Month</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${contractorData.earnings.lastMonth}</div>
                <p className="text-xs text-muted-foreground">
                  Previous month earnings
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Total Earnings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${contractorData.earnings.total.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  All time earnings
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Payment History</CardTitle>
              <CardDescription>Recent payments and transactions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {upcomingJobs.slice(0, 5).map((job) => (
                  <div key={job.id} className="flex items-center justify-between p-3 border rounded">
                    <div>
                      <p className="font-medium">{job.title}</p>
                      <p className="text-sm text-muted-foreground">{job.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-green-600">{job.payment}</p>
                      <p className="text-xs text-muted-foreground">Paid</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="profile" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Update your professional profile</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    value={contractorData.firstName}
                    onChange={(e) => setContractorData(prev => ({ ...prev, firstName: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    value={contractorData.lastName}
                    onChange={(e) => setContractorData(prev => ({ ...prev, lastName: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={contractorData.email}
                  onChange={(e) => setContractorData(prev => ({ ...prev, email: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={contractorData.phone}
                  onChange={(e) => setContractorData(prev => ({ ...prev, phone: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="homeBaseAddress">Home Base Address</Label>
                <Input
                  id="homeBaseAddress"
                  value={contractorData.homeBaseAddress}
                  onChange={(e) => setContractorData(prev => ({ ...prev, homeBaseAddress: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="serviceRadius">Service Radius (miles)</Label>
                <Input
                  id="serviceRadius"
                  type="number"
                  value={contractorData.serviceRadius}
                  onChange={(e) => setContractorData(prev => ({ ...prev, serviceRadius: parseInt(e.target.value) || 25 }))}
                />
              </div>
              <div>
                <Label htmlFor="hourlyRate">Hourly Rate ($)</Label>
                <Input
                  id="hourlyRate"
                  type="number"
                  value={contractorData.hourlyRate}
                  onChange={(e) => setContractorData(prev => ({ ...prev, hourlyRate: parseInt(e.target.value) || 0 }))}
                />
              </div>
              <div className="pt-4">
                <Button>Save Profile</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}