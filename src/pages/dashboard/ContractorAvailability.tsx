import { useToast } from '@/hooks/use-toast';
import api from '@/lib/axios';
import { ChevronLeft, ChevronRight, Loader2, Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ContractorAvailability() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [contractorsData, setContractorsData] = useState<Array<{
    id: string;

    user: {
      email: string;
      profile: {
        firstName: string;
        lastName: string;
        logoUrl?: string;
      };
    };
    availabilityCount: number;
    totalHours: number;
    lastAvailabilityDate?: string;
    specializations: string[];
    status: string;
  }>>([]);
  const [monthNavigationLoading, setMonthNavigationLoading] = useState(false);

  // Helper function to generate weeks for a month
  const generateWeeksForMonth = (month: number, year: number) => {
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);

    const weeksList = [];
    let weekNumber = 1;

    // Find the Monday of the first week that contains the first day of the month
    const firstDayOfWeek = new Date(firstDay);
    const dayOfWeek = firstDay.getDay();
    const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    firstDayOfWeek.setDate(firstDay.getDate() - daysToMonday);

    // Start from the Monday of the first week
    let currentDate = new Date(firstDayOfWeek);

    // Continue until we've covered all weeks that have at least one day in the current month
    const extendedLastDay = new Date(lastDay.getTime() + 6 * 24 * 60 * 60 * 1000);

    while (currentDate <= extendedLastDay) {
      const weekStart = new Date(currentDate);
      const weekEnd = new Date(currentDate);
      weekEnd.setDate(currentDate.getDate() + 6);

      // Include all days of the week
      const daysInWeek = [];
      for (let d = new Date(weekStart); d <= weekEnd; d.setDate(d.getDate() + 1)) {
        daysInWeek.push(new Date(d));
      }

      // Only include days that are actually in the current month
      const daysInMonth = daysInWeek.filter(d => d.getMonth() === month - 1);

      // Only create a week if it has at least one day in the current month
      if (daysInMonth.length > 0) {
        weeksList.push({
          weekNumber: weekNumber,
          startDate: weekStart,
          endDate: weekEnd,
          daysInMonth: daysInMonth,
          daysInWeek: daysInWeek
        });
        weekNumber++;
      }

      // Move to the next week
      currentDate = new Date(currentDate.getTime() + 7 * 24 * 60 * 60 * 1000);
    }

    return weeksList;
  };

  const loadAllAvailabilityData = useCallback(async () => {
    try {
      setLoading(true);
      const month = currentMonth.getMonth() + 1; // JavaScript months are 0-based
      const year = currentMonth.getFullYear();

      // First, get all approved contractors
      const contractorsResponse = await api.get('/availability/admin/contractors');
      const allContractors = contractorsResponse.data.success ? contractorsResponse.data.data : [];

      console.log('Fetched contractors:', allContractors.map((c: any) => ({
        id: c.id,
        name: `${c.user?.profile?.firstName} ${c.user?.profile?.lastName}`,
        email: c.user?.email,
        status: c.status
      })));

      // Additional safety filter to ensure only approved contractors are shown
      const approvedContractors = allContractors.filter((contractor: any) => contractor.status === 'approved');
      console.log('Approved contractors only:', approvedContractors.length);

      // Also fetch data from previous and next months to get full weeks that span across months
      const prevMonth = month === 1 ? 12 : month - 1;
      const prevYear = month === 1 ? year - 1 : year;
      const nextMonth = month === 12 ? 1 : month + 1;
      const nextYear = month === 12 ? year + 1 : year;

      // Fetch availability data for current month and adjacent months (all statuses)
      const [currentResponse, prevResponse, nextResponse] = await Promise.all([
        api.get(`/availability/admin/all?month=${month}&year=${year}`),
        api.get(`/availability/admin/all?month=${prevMonth}&year=${prevYear}`),
        api.get(`/availability/admin/all?month=${nextMonth}&year=${nextYear}`)
      ]);

      // Combine all availability responses
      const allAvailabilityData = [
        ...(currentResponse.data.success ? currentResponse.data.data : []),
        ...(prevResponse.data.success ? prevResponse.data.data : []),
        ...(nextResponse.data.success ? nextResponse.data.data : [])
      ];

      // Filter availability data to only show weeks that have at least one day in the current month
      const filteredAvailabilityData = allAvailabilityData.filter((availability: any) => {
        const weekStart = new Date(availability.weekStart);
        const weekEnd = new Date(availability.weekEnd);
        const currentMonthStart = new Date(year, month - 1, 1);
        const currentMonthEnd = new Date(year, month, 0);

        // Check if the week overlaps with the current month
        return weekStart <= currentMonthEnd && weekEnd >= currentMonthStart;
      });

      // Create a map of contractor availability for easy lookup
      const contractorAvailabilityMap = new Map();
      filteredAvailabilityData.forEach((availability: any) => {
        const contractorId = availability.contractorId;
        if (!contractorAvailabilityMap.has(contractorId)) {
          contractorAvailabilityMap.set(contractorId, []);
        }
        contractorAvailabilityMap.get(contractorId).push(availability);
      });

      // Generate weeks for the current month
      const weeks = generateWeeksForMonth(month, year);

      // Create final data structure showing contractors with their availability summary
      const finalData = [];

      approvedContractors.forEach((contractor: any) => {
        const contractorId = contractor.id;
        const contractorAvailability = contractorAvailabilityMap.get(contractorId) || [];

        // Only show contractors who have actual availability records
        if (contractorAvailability.length > 0) {
          // Calculate summary statistics for this contractor
          const totalHours = contractorAvailability.reduce((sum: number, availability: any) => sum + (availability.totalHours || 0), 0);
          const lastAvailability = contractorAvailability.sort((a: any, b: any) =>
            new Date(b.weekStart).getTime() - new Date(a.weekStart).getTime()
          )[0];

          finalData.push({
            id: contractor.id,
            user: contractor.user,
            availabilityCount: contractorAvailability.length,
            totalHours: totalHours,
            lastAvailabilityDate: lastAvailability?.weekStart,
            specializations: contractor.specializations || [],
            status: 'Has Availability'
          });
        }
      });

      setContractorsData(finalData);
    } catch (error) {
      console.error('Error loading availability data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load availability data',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  }, [currentMonth, toast]);

  useEffect(() => {
    loadAllAvailabilityData();
  }, [currentMonth, loadAllAvailabilityData]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const handleViewDetails = (contractor: {
    id: string;
    user: {
      email: string;
      profile: {
        firstName: string;
        lastName: string;
        logoUrl?: string;
      };
    };
    availabilityCount: number;
    totalHours: number;
    lastAvailabilityDate?: string;
    specializations: string[];
    status: string;
  }) => {
    // Navigate to the contractor's availability details page
    navigate(`/dashboard/contractor-availability-detail/${contractor.id}`);
  };

  const handleMonthNavigation = async (direction: 'prev' | 'next') => {
    setMonthNavigationLoading(true);

    try {
      if (direction === 'prev') {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
      } else {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
      }
    } finally {
      // Add a small delay to show the loading state
      setTimeout(() => {
        setMonthNavigationLoading(false);
      }, 500);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto p-6 bg-gray-50 min-h-screen">
        {/* Header Skeleton */}
        <div className="mb-8">
          <div className="flex items-center gap-6">
            <div>
              <div className="h-8 w-64 bg-gray-200 rounded animate-pulse mb-2"></div>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-10 w-24 bg-gray-200 rounded-lg animate-pulse"></div>
              <div className="h-10 w-32 bg-gray-200 rounded-lg animate-pulse"></div>
              <div className="h-10 w-20 bg-gray-200 rounded-lg animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* List Skeleton */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <div className="h-6 w-48 bg-gray-200 rounded animate-pulse"></div>
          </div>

          {/* Week rows skeleton */}
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex w-full p-6 border-b border-gray-100">
              <div className="flex items-center gap-2 min-w-fit">
                <div className="w-12 h-12 bg-gray-200 rounded-full animate-pulse"></div>
                <div className="h-4 w-32 bg-gray-200 rounded animate-pulse"></div>
              </div>
              <div className="flex items-center pl-20 justify-between w-full">
                <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-4 w-28 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-6 w-24 bg-gray-200 rounded animate-pulse"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (contractorsData.length === 0 && !loading) {
    return (
      <div className="mx-auto p-6 bg-gray-50 min-h-screen">
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">No Availability Data</h2>
          <p className="text-gray-600">No contractor availability records found for {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
          <p className="text-sm text-gray-500 mt-2">Only contractors who have set their availability will appear here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-6">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">Contractor Availability</h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleMonthNavigation('prev')}
              disabled={monthNavigationLoading}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {monthNavigationLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
              <span>Previous</span>
            </button>

            <div className="px-4 py-2 bg-blue-50 border border-blue-200 rounded-lg">
              <span className="text-blue-700 font-semibold">
                {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </span>
            </div>
            <button
              onClick={() => handleMonthNavigation('next')}
              disabled={monthNavigationLoading}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>Next</span>
              {monthNavigationLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* List Header with Search */}
      <div className="bg-white rounded-lg shadow-sm">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-4 bg-blue-500 rounded-sm"></div>
            <h2 className="text-lg font-medium text-gray-900">Contractors with Availability - {currentMonth.toLocaleDateString('en-US', { day: '2-digit', month: 'long', year: 'numeric' })}</h2>
          </div>
          <div className="flex items-center space-x-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search by contractor name or email"
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none w-64"
              />
            </div>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Search
            </button>
          </div>
        </div>

        {/* Contractors List */}
        <div className="divide-y divide-gray-100">
          {contractorsData.map((contractor) => (
            <div key={contractor.id} className="flex w-full p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-2 min-w-fit">
                {/* Avatar */}
                <div className="w-12 h-12 bg-gray-200 p-0.5 rounded-full flex items-center justify-center overflow-hidden">
                  {contractor.user?.profile?.logoUrl ? (
                    <img
                      src={contractor.user.profile.logoUrl}
                      alt={`${contractor.user.profile.firstName} ${contractor.user.profile.lastName}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-white font-medium text-sm bg-blue-500 w-full h-full rounded-full flex items-center justify-center">
                      {contractor.user?.profile?.firstName?.[0]}{contractor.user?.profile?.lastName?.[0]}
                    </span>
                  )}
                </div>

                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">
                    {contractor.user?.profile?.firstName} {contractor.user?.profile?.lastName}
                  </h3>
                </div>
              </div>

              <div className="flex items-center pl-20 justify-between w-full">
                {/* Email */}
                <div className="text-left">
                  <p className="text-xs text-gray-500 tracking-wide font-medium mb-1">Email</p>
                  <p className="text-sm text-gray-900">{contractor.user?.email || 'N/A'}</p>
                </div>

                {/* Availability Count */}
                <div className="text-left">
                  <p className="text-xs text-gray-500 tracking-wide font-medium mb-1">Availability Records</p>
                  <p className="text-sm text-gray-900">{contractor.availabilityCount} weeks</p>
                </div>

                {/* Total Hours */}
                <div className="text-left">
                  <p className="text-xs text-gray-500 tracking-wide font-medium mb-1">Total Hours</p>
                  <p className="text-sm text-gray-900">{contractor.totalHours} hours</p>
                </div>

                {/* Specialization */}
                <div className="text-left">
                  <p className="text-xs text-gray-500 tracking-wide font-medium mb-1">Service Type</p>
                  <div className="flex flex-wrap gap-1">
                    {contractor.specializations && contractor.specializations.length > 0 ? (
                      contractor.specializations.map((spec, index) => (
                        <span
                          key={index}
                          className="text-xs px-2 py-1 rounded text-blue-600 bg-blue-50 capitalize"
                        >
                          {spec}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-gray-500">N/A</span>
                    )}
                  </div>
                </div>

                {/* Status */}
                <div className="text-left">
                  <p className="text-xs text-gray-500 tracking-wide font-medium mb-1">Status</p>
                  <span className="text-xs px-2 py-1 rounded text-blue-600 bg-blue-50">
                    Active
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleViewDetails(contractor)}
                    className="px-4 py-2 bg-blue-500 text-white text-sm font-medium rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
                  >
                    View Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-center space-x-2 p-6 border-t border-gray-200">
          <button
            onClick={() => handleMonthNavigation('prev')}
            disabled={monthNavigationLoading}
            className="flex items-center space-x-2 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {monthNavigationLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
            <span>Back</span>
          </button>
          <button
            onClick={() => handleMonthNavigation('next')}
            disabled={monthNavigationLoading}
            className="flex items-center space-x-2 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span>Next</span>
            {monthNavigationLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}