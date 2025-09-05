import { useToast } from '@/hooks/use-toast';
import api from '@/lib/axios';
import { ArrowLeft, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

interface AvailabilityData {
  id: string;
  weekStart: string;
  weekEnd: string;
  availability: Record<string, { selected: boolean; from: string; to: string }>;
  totalHours: number;
  workingDays: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface ContractorData {
  id: string;
  user: {
    email: string;
    profile: {
      firstName: string;
      lastName: string;
      logoUrl?: string;
    };
  };
}

export default function ContractorAvailabilityDetail() {
  const { toast } = useToast();
  const { contractorId } = useParams<{ contractorId: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [contractor, setContractor] = useState<ContractorData | null>(null);
  const [availabilityData, setAvailabilityData] = useState<AvailabilityData[]>([]);
  const [currentWeekIndex, setCurrentWeekIndex] = useState(0);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [monthNavigationLoading, setMonthNavigationLoading] = useState(false);

  const loadContractorAvailability = useCallback(async () => {
    if (!contractorId) {
      navigate('/dashboard/contractor-availability');
      return;
    }

    try {
      setLoading(true);
      const month = currentMonth.getMonth() + 1;
      const year = currentMonth.getFullYear();

      // Get contractor details
      const contractorResponse = await api.get('/availability/admin/contractors');
      const contractors = contractorResponse.data.success ? contractorResponse.data.data : [];
      const foundContractor = contractors.find((c: ContractorData) => c.id === contractorId);

      if (!foundContractor) {
        toast({
          title: 'Not Found',
          description: 'Contractor not found',
          variant: 'destructive'
        });
        navigate('/dashboard/contractor-availability');
        return;
      }

      setContractor(foundContractor);

      // Get availability data for the contractor - get more months for better navigation
      const [currentResponse, prevResponse, nextResponse, nextNextResponse] = await Promise.all([
        api.get(`/availability/admin/all?month=${month}&year=${year}&contractorId=${contractorId}`),
        api.get(`/availability/admin/all?month=${month === 1 ? 12 : month - 1}&year=${month === 1 ? year - 1 : year}&contractorId=${contractorId}`),
        api.get(`/availability/admin/all?month=${month === 12 ? 1 : month + 1}&year=${month === 12 ? year + 1 : year}&contractorId=${contractorId}`),
        api.get(`/availability/admin/all?month=${month === 11 ? 1 : month === 12 ? 2 : month + 2}&year=${month === 11 || month === 12 ? year + 1 : year}&contractorId=${contractorId}`)
      ]);

      // Combine all responses
      const allData = [
        ...(currentResponse.data.success ? currentResponse.data.data : []),
        ...(prevResponse.data.success ? prevResponse.data.data : []),
        ...(nextResponse.data.success ? nextResponse.data.data : []),
        ...(nextNextResponse.data.success ? nextNextResponse.data.data : [])
      ];

      // Filter to show weeks that have at least one day in the current month
      const filteredData = allData.filter((availability: AvailabilityData) => {
        const weekStart = new Date(availability.weekStart);
        const weekEnd = new Date(availability.weekEnd);
        const currentMonthStart = new Date(year, month - 1, 1);
        const currentMonthEnd = new Date(year, month, 0);

        return weekStart <= currentMonthEnd && weekEnd >= currentMonthStart;
      });

      // Sort by week start date (chronological order)
      const sortedData = filteredData.sort((a: AvailabilityData, b: AvailabilityData) => 
        new Date(a.weekStart).getTime() - new Date(b.weekStart).getTime()
      );

      // Generate all weeks for the current month (including weeks with no data)
      const allWeeksForMonth = generateAllWeeksForMonth(year, month, sortedData);

      // Find current week or first week of current month
      const today = new Date();
      let newWeekIndex = 0;
      
      // Only auto-select current week if we're viewing the current month
      const isCurrentMonth = today.getMonth() === month - 1 && today.getFullYear() === year;
      
      if (isCurrentMonth) {
        // Find the week that contains today's date
        for (let i = 0; i < allWeeksForMonth.length; i++) {
          const weekStart = new Date(allWeeksForMonth[i].weekStart);
          const weekEnd = new Date(allWeeksForMonth[i].weekEnd);
          
          if (today >= weekStart && today <= weekEnd) {
            newWeekIndex = i;
            break;
          }
        }
      } else {
        // For other months, keep the current week index or set to 0
        newWeekIndex = currentWeekIndex < allWeeksForMonth.length ? currentWeekIndex : 0;
      }

      setAvailabilityData(allWeeksForMonth);
      setCurrentWeekIndex(newWeekIndex);
    } catch (error) {
      console.error('Error loading contractor availability:', error);
      toast({
        title: 'Error',
        description: 'Failed to load contractor availability data',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  }, [contractorId, currentMonth, navigate, toast]);

  useEffect(() => {
    loadContractorAvailability();
  }, [loadContractorAvailability]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (time24: string) => {
    const [hours, minutes] = time24.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  // Generate all weeks for a month (including placeholder weeks with no data)
  const generateAllWeeksForMonth = (year: number, month: number, existingData: AvailabilityData[]) => {
    const firstDayOfMonth = new Date(year, month - 1, 1);
    const lastDayOfMonth = new Date(year, month, 0);
    
    // Find the Monday of the first week that contains the first day of the month
    const firstMonday = new Date(firstDayOfMonth);
    const dayOfWeek = firstDayOfMonth.getDay();
    const daysToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Sunday = 0, Monday = 1
    firstMonday.setDate(firstDayOfMonth.getDate() + daysToMonday);
    
    const weeks = [];
    let currentWeekStart = new Date(firstMonday);
    
    // Generate weeks until we've covered the entire month
    while (currentWeekStart <= lastDayOfMonth) {
      const currentWeekEnd = new Date(currentWeekStart);
      currentWeekEnd.setDate(currentWeekStart.getDate() + 6);
      
      // Check if we have data for this week
      const existingWeek = existingData.find(week => {
        const weekStart = new Date(week.weekStart);
        return weekStart.getTime() === currentWeekStart.getTime();
      });
      
      if (existingWeek) {
        weeks.push(existingWeek);
      } else {
        // Create placeholder week with no availability
        const placeholderWeek: AvailabilityData = {
          id: `placeholder-${currentWeekStart.getTime()}`,
          weekStart: currentWeekStart.toISOString(),
          weekEnd: currentWeekEnd.toISOString(),
          availability: {
            monday: { selected: false, from: '09:00', to: '17:00' },
            tuesday: { selected: false, from: '09:00', to: '17:00' },
            wednesday: { selected: false, from: '09:00', to: '17:00' },
            thursday: { selected: false, from: '09:00', to: '17:00' },
            friday: { selected: false, from: '09:00', to: '17:00' },
            saturday: { selected: false, from: '09:00', to: '17:00' },
            sunday: { selected: false, from: '09:00', to: '17:00' }
          },
          totalHours: 0,
          workingDays: 0,
          status: 'Not Set',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        weeks.push(placeholderWeek);
      }
      
      // Move to next week
      currentWeekStart.setDate(currentWeekStart.getDate() + 7);
    }
    
    return weeks;
  };

  const handleWeekNavigation = async (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      if (currentWeekIndex > 0) {
        setCurrentWeekIndex(currentWeekIndex - 1);
      } else {
        // Go to previous month and set to last week
        const prevMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1);
        setCurrentMonth(prevMonth);
        setCurrentWeekIndex(0); // Will be updated after data loads
      }
    } else if (direction === 'next') {
      if (currentWeekIndex < availabilityData.length - 1) {
        setCurrentWeekIndex(currentWeekIndex + 1);
      } else {
        // Go to next month and set to first week
        const nextMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1);
        setCurrentMonth(nextMonth);
        setCurrentWeekIndex(0); // Will be updated after data loads
      }
    }
  };

  const getCurrentWeek = () => {
    return availabilityData[currentWeekIndex] || null;
  };

  const handleMonthNavigation = async (direction: 'prev' | 'next') => {
    setMonthNavigationLoading(true);
    
    try {
      if (direction === 'prev') {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
      } else {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
      }
      // Reset week index when changing months - will be updated after data loads
      setCurrentWeekIndex(0);
    } finally {
      setTimeout(() => {
        setMonthNavigationLoading(false);
      }, 500);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto p-6 bg-gray-50 min-h-screen">
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center gap-3">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            <span className="text-lg text-gray-600">Loading contractor availability...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!contractor) {
    return (
      <div className="mx-auto p-6 bg-gray-50 min-h-screen">
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Contractor Not Found</h2>
          <p className="text-gray-600 mb-6">The requested contractor could not be found.</p>
          <button
            onClick={() => navigate('/dashboard/contractor-availability')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Contractors List
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={() => navigate('/dashboard/contractor-availability')}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Contractors</span>
          </button>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Contractor Availability Details</h1>
            <p className="text-gray-600">View all availability records for this contractor</p>
          </div>
        </div>

        {/* Month Navigation */}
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

        {/* Week Navigation */}
        {availabilityData.length > 0 && (
          <div className="flex items-center justify-center gap-4 mt-4">
            <button
              onClick={() => handleWeekNavigation('prev')}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Week</span>
            </button>

            <div className="px-4 py-2 bg-green-50 border border-green-200 rounded-lg">
              <span className="text-green-700 font-semibold">
                Week {currentWeekIndex + 1} of {availabilityData.length}
              </span>
              {availabilityData.length > 0 && (
                <div className="text-xs text-green-600 mt-1">
                  {formatDate(availabilityData[currentWeekIndex]?.weekStart)} - {formatDate(availabilityData[currentWeekIndex]?.weekEnd)}
                </div>
              )}
            </div>
            
            <button
              onClick={() => handleWeekNavigation('next')}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <span>Next Week</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Contractor Info */}
      <div className="mb-6 p-4 bg-white rounded-lg shadow-sm">
        <div className="flex items-center gap-3">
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
          <div>
            <h3 className="font-medium text-gray-900">
              {contractor.user?.profile?.firstName} {contractor.user?.profile?.lastName}
            </h3>
            <p className="text-sm text-gray-600">{contractor.user?.email}</p>
          </div>
        </div>
      </div>

      {/* Availability Records */}
      <div className="bg-white rounded-lg shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">
            Availability Records - {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </h2>
        </div>

        {availabilityData.length === 0 ? (
          <div className="p-12 text-center">
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Availability Records</h3>
            <p className="text-gray-600">This contractor has no availability records for this month.</p>
          </div>
        ) : (() => {
          const currentWeek = getCurrentWeek();
          if (!currentWeek) {
            return (
              <div className="p-12 text-center">
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Week Selected</h3>
                <p className="text-gray-600">Please select a week to view details.</p>
              </div>
            );
          }

          return (
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Week of {formatDate(currentWeek.weekStart)}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {formatDate(currentWeek.weekStart)} - {formatDate(currentWeek.weekEnd)}
                  </p>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Total Hours <span className="font-semibold text-gray-900">{currentWeek.totalHours} hours</span></p>
                    <p className="text-sm text-gray-600">Working Days <span className="font-semibold text-gray-900">{currentWeek.workingDays} days</span></p>
                  </div>
                
                </div>
              </div>

              {/* Daily Availability Grid - Starting from Monday */}
              <div className="grid grid-cols-2 gap-4">
                {/* Left Column */}
                <div className="space-y-3">
                  {['monday', 'wednesday', 'friday', 'sunday'].map((day) => {
                    const dayData = currentWeek.availability[day];
                    const isAvailable = dayData?.selected;
                    return (
                      <div key={day} className={`p-4 rounded-lg border ${
                        isAvailable 
                          ? 'bg-green-50 border-green-200' 
                          : 'bg-gray-50 border-gray-200'
                      }`}>
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium text-gray-900 capitalize">{day}</h4>
                          <span className={`text-xs px-2 py-1 rounded ${
                            isAvailable 
                              ? 'text-green-700 bg-green-100' 
                              : 'text-gray-500 bg-gray-100'
                          }`}>
                            {isAvailable ? 'Available' : 'Not Available'}
                          </span>
                        </div>
                        {isAvailable && dayData.from && dayData.to && (
                          <div className="mt-2 text-sm text-gray-600">
                            <p>{formatTime(dayData.from)} - {formatTime(dayData.to)}</p>
                            <p className="font-medium text-gray-900">
                              {(() => {
                                const startTime = new Date(`2000-01-01T${dayData.from}`);
                                const endTime = new Date(`2000-01-01T${dayData.to}`);
                                const hours = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60);
                                return `${hours} hours`;
                              })()}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Right Column */}
                <div className="space-y-3">
                  {['tuesday', 'thursday', 'saturday'].map((day) => {
                    const dayData = currentWeek.availability[day];
                    const isAvailable = dayData?.selected;
                    return (
                      <div key={day} className={`p-4 rounded-lg border ${
                        isAvailable 
                          ? 'bg-green-50 border-green-200' 
                          : 'bg-gray-50 border-gray-200'
                      }`}>
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium text-gray-900 capitalize">{day}</h4>
                          <span className={`text-xs px-2 py-1 rounded ${
                            isAvailable 
                              ? 'text-green-700 bg-green-100' 
                              : 'text-gray-500 bg-gray-100'
                          }`}>
                            {isAvailable ? 'Available' : 'Not Available'}
                          </span>
                        </div>
                        {isAvailable && dayData.from && dayData.to && (
                          <div className="mt-2 text-sm text-gray-600">
                            <p>{formatTime(dayData.from)} - {formatTime(dayData.to)}</p>
                            <p className="font-medium text-gray-900">
                              {(() => {
                                const startTime = new Date(`2000-01-01T${dayData.from}`);
                                const endTime = new Date(`2000-01-01T${dayData.to}`);
                                const hours = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60);
                                return `${hours} hours`;
                              })()}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
