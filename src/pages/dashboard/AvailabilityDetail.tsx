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
  contractor: {
    user: {
      email: string;
      profile: {
        firstName: string;
        lastName: string;
        logoUrl?: string;
      };
    };
  };
}

export default function AvailabilityDetail() {
  const { toast } = useToast();
  const { availabilityId } = useParams<{ availabilityId: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [availability, setAvailability] = useState<AvailabilityData | null>(null);
  const [currentWeek, setCurrentWeek] = useState<Date>(new Date());
  const [weekLoading, setWeekLoading] = useState(false);

  const loadAvailabilityData = useCallback(async (weekDate: Date) => {
    if (!availability) return;

    try {
      setWeekLoading(true);

      // Get the week start date (Monday) - improved logic
      const weekStart = new Date(weekDate);
      const dayOfWeek = weekStart.getDay();
      const diff = weekStart.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
      weekStart.setDate(diff);
      
      // Calculate the actual week end date (Sunday)
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);

      console.log('Week calculation:', {
        inputDate: weekDate.toISOString(),
        weekStart: weekStart.toISOString(),
        weekEnd: weekEnd.toISOString(),
        dayOfWeek: dayOfWeek
      });

      // Get all months that the week spans across
      const monthsToFetch = new Set();
      const currentDate = new Date(weekStart);

      // Add all months that the week spans
      for (let i = 0; i < 7; i++) {
        const month = currentDate.getMonth() + 1;
        const year = currentDate.getFullYear();
        monthsToFetch.add(`${year}-${month}`);
        currentDate.setDate(currentDate.getDate() + 1);
      }

      console.log('Months to fetch:', Array.from(monthsToFetch));

      // Fetch data for all months that the week spans
      const fetchPromises = Array.from(monthsToFetch).map(monthYear => {
        const [year, month] = (monthYear as string).split('-');
        return api.get(`/availability/admin/all?month=${month}&year=${year}&status=approved`);
      });

      const responses = await Promise.all(fetchPromises);

      // Combine all responses
      const allData = responses.reduce((acc, response) => {
        if (response.data.success) {
          return [...acc, ...response.data.data];
        }
        return acc;
      }, []);

      console.log('Combined data count:', allData.length);

      // Find the availability for the specific contractor and week
      let contractorAvailability = allData.find((item: AvailabilityData) => {
        const itemWeekStart = new Date(item.weekStart);
        const itemDate = new Date(itemWeekStart.getFullYear(), itemWeekStart.getMonth(), itemWeekStart.getDate());
        const targetDate = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate());

        return itemDate.getTime() === targetDate.getTime() &&
          item.contractor?.user?.email === availability.contractor?.user?.email;
      });

      // If not found with approved status, try without status filter
      if (!contractorAvailability) {
        console.log('Not found with approved status, trying without status filter...');

        const fetchPromisesNoStatus = Array.from(monthsToFetch).map(monthYear => {
          const [year, month] = (monthYear as string).split('-');
          return api.get(`/availability/admin/all?month=${month}&year=${year}`);
        });

        const responsesNoStatus = await Promise.all(fetchPromisesNoStatus);

        const allDataNoStatus = responsesNoStatus.reduce((acc, response) => {
          if (response.data.success) {
            return [...acc, ...response.data.data];
          }
          return acc;
        }, []);

        contractorAvailability = allDataNoStatus.find((item: AvailabilityData) => {
          const itemWeekStart = new Date(item.weekStart);
          const itemDate = new Date(itemWeekStart.getFullYear(), itemWeekStart.getMonth(), itemWeekStart.getDate());
          const targetDate = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate());

          return itemDate.getTime() === targetDate.getTime() &&
            item.contractor?.user?.email === availability.contractor?.user?.email;
        });
      }

      if (contractorAvailability) {
        setAvailability(contractorAvailability);
        console.log('Found availability for week:', contractorAvailability);
      } else {
        console.log('No availability found for week:', {
          targetWeek: weekStart.toISOString(),
          weekEnd: weekEnd.toISOString(),
          contractorEmail: availability.contractor?.user?.email,
          availableData: allData.map(item => ({
            id: item.id,
            weekStart: item.weekStart,
            contractorEmail: item.contractor?.user?.email,
            status: item.status
          }))
        });

        // Create empty availability data for the week to show the daily grid
        const emptyAvailability: AvailabilityData = {
          id: `empty-${weekStart.getTime()}`,
          weekStart: weekStart.toISOString(),
          weekEnd: new Date(weekStart.getTime() + 6 * 24 * 60 * 60 * 1000).toISOString(),
          availability: {
            monday: { selected: false, from: "09:00", to: "17:00" },
            tuesday: { selected: false, from: "09:00", to: "17:00" },
            wednesday: { selected: false, from: "09:00", to: "17:00" },
            thursday: { selected: false, from: "09:00", to: "17:00" },
            friday: { selected: false, from: "09:00", to: "17:00" },
            saturday: { selected: false, from: "09:00", to: "17:00" },
            sunday: { selected: false, from: "09:00", to: "17:00" }
          },
          totalHours: 0,
          workingDays: 0,
          status: "not_set",
          contractor: availability.contractor
        };

        setAvailability(emptyAvailability);
      }
    } catch (error) {
      console.error('Error loading week data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load availability data for this week',
        variant: 'destructive'
      });
    } finally {
      setWeekLoading(false);
    }
  }, [availability, toast]);

  const loadInitialData = useCallback(async () => {
    if (!availabilityId) {
      navigate('/dashboard/contractor-availability');
      return;
    }

    try {
      setLoading(true);

      // Use the new dedicated endpoint to fetch availability by ID
      const response = await api.get(`/availability/admin/${availabilityId}`);

      if (response.data.success) {
        const foundAvailability = response.data.data;
        console.log('Found availability:', foundAvailability);
        setAvailability(foundAvailability);
        setCurrentWeek(new Date(foundAvailability.weekStart));
      } else {
        console.log('Availability record not found with ID:', availabilityId);
        toast({
          title: 'Not Found',
          description: 'Availability record not found',
          variant: 'destructive'
        });
        navigate('/dashboard/contractor-availability');
      }
    } catch (error) {
      console.error('Error loading availability data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load availability data',
        variant: 'destructive'
      });
      navigate('/dashboard/contractor-availability');
    } finally {
      setLoading(false);
    }
  }, [availabilityId, navigate, toast]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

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

  const handleWeekNavigation = (direction: 'prev' | 'next') => {
    const newWeek = new Date(currentWeek);
    if (direction === 'prev') {
      newWeek.setDate(newWeek.getDate() - 7);
    } else {
      newWeek.setDate(newWeek.getDate() + 7);
    }
    setCurrentWeek(newWeek);
    loadAvailabilityData(newWeek);
  };

  const handleMonthNavigation = (direction: 'prev' | 'next') => {
    const newMonth = new Date(currentWeek);
    if (direction === 'prev') {
      newMonth.setMonth(newMonth.getMonth() - 1);
    } else {
      newMonth.setMonth(newMonth.getMonth() + 1);
    }
    setCurrentWeek(newMonth);
    loadAvailabilityData(newMonth);
  };

  if (loading) {
    return (
      <div className="mx-auto p-6 bg-gray-50 min-h-screen">
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center gap-3">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            <span className="text-lg text-gray-600">Loading availability details...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!availability) {
    return (
      <div className="mx-auto p-6 bg-gray-50 min-h-screen">
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Availability Not Found</h2>
          <p className="text-gray-600 mb-6">The requested availability record could not be found.</p>
          <button
            onClick={() => navigate('/dashboard/contractor-availability')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Availability List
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
            <span>Back to List</span>
          </button>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Availability Details</h1>
            <p className="text-gray-600">View and navigate contractor availability</p>
          </div>
        </div>
        <div className="p-4 bg-blue-50 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleWeekNavigation('prev')}
                  disabled={weekLoading}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm text-blue-600 border border-blue-300 rounded hover:bg-blue-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {weekLoading ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <ChevronLeft className="w-3 h-3" />
                  )}
                  <span>Prev</span>
                </button>
                <div className="text-sm text-blue-700">
                  {currentWeek.toLocaleDateString('en-US', {
                    month: 'long',
                    year: 'numeric',
                    day: 'numeric'
                  })}
                </div>
                <button
                  onClick={() => handleWeekNavigation('next')}
                  disabled={weekLoading}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm text-blue-600 border border-blue-300 rounded hover:bg-blue-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>Next</span>
                  {weekLoading ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <ChevronRight className="w-3 h-3" />
                  )}
                </button>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleMonthNavigation('prev')}
                  disabled={weekLoading}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm text-green-600 border border-green-300 rounded hover:bg-green-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {weekLoading ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <ChevronLeft className="w-3 h-3" />
                  )}
                  <span>Prev Month</span>
                </button>
                <button
                  onClick={() => handleMonthNavigation('next')}
                  disabled={weekLoading}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm text-green-600 border border-green-300 rounded hover:bg-green-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>Next Month</span>
                  {weekLoading ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <ChevronRight className="w-3 h-3" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contractor Info */}
      <div className="mb-6 p-4 bg-white rounded-lg shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gray-200 p-0.5 rounded-full flex items-center justify-center overflow-hidden">
            {availability.contractor?.user?.profile?.logoUrl ? (
              <img
                src={availability.contractor.user.profile.logoUrl}
                alt={`${availability.contractor.user.profile.firstName} ${availability.contractor.user.profile.lastName}`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  const nextElement = e.currentTarget.nextElementSibling as HTMLElement;
                  if (nextElement) nextElement.style.display = 'flex';
                }}
              />
            ) : null}
            <span
              className="text-white font-medium text-sm bg-blue-500 w-full h-full rounded-full flex items-center justify-center"
              style={{ display: availability.contractor?.user?.profile?.logoUrl ? 'none' : 'flex' }}
            >
              {availability.contractor?.user?.profile?.firstName?.[0]}{availability.contractor?.user?.profile?.lastName?.[0]}
            </span>
          </div>
          <div>
            <h3 className="font-medium text-gray-900">
              {availability.contractor?.user?.profile?.firstName} {availability.contractor?.user?.profile?.lastName}
            </h3>
            <p className="text-sm text-gray-600">{availability.contractor?.user?.email}</p>
          </div>
        </div>
      </div>

      {/* Week Information */}
      <div className="mb-6 p-4 bg-white rounded-lg shadow-sm">
        <h3 className="font-medium text-gray-900 mb-2">Week Information</h3>
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-blue-900">
                Full Week: {new Date(availability.weekStart).toLocaleDateString('en-US', { 
                  month: 'short', 
                  day: 'numeric' 
                })} - {new Date(availability.weekEnd).toLocaleDateString('en-US', { 
                  month: 'short', 
                  day: 'numeric',
                  year: 'numeric'
                })}
              </h4>
              <p className="text-sm text-blue-700">
                {availability.workingDays} working days • {availability.totalHours} total hours
              </p>
            </div>
            <div className="text-right">
              <span className={`text-sm px-3 py-1 rounded-full ${
                availability.status === "approved" ? 'bg-green-100 text-green-800' :
                availability.status === "submitted" ? 'bg-blue-100 text-blue-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {availability.status === "approved" ? "Approved" :
                 availability.status === "submitted" ? "Submitted" :
                 "Not Set"}
              </span>
            </div>
          </div>
        </div>
      </div>
    
      <div className="mb-6 p-4 bg-white rounded-lg shadow-sm">
        <h3 className="font-medium text-gray-900 mb-3">Availability Summary</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {Object.values(availability.availability).filter(schedule =>
                schedule && schedule.selected
              ).length}
            </div>
            <div className="text-sm text-gray-600">Available Days</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {availability.totalHours}
            </div>
            <div className="text-sm text-gray-600">Total Hours</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {availability.workingDays}
            </div>
            <div className="text-sm text-gray-600">Working Days</div>
          </div>
        </div>
      </div>



      {/* Daily Availability */}
      <div className="mb-6 p-4 bg-white rounded-lg shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-medium text-gray-900">Daily Availability</h3>
          {availability.status === "not_set" && (
            <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
              No data set for this week
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {(() => {
            // Calculate the actual week start and end dates
            const weekStartDate = new Date(availability.weekStart);
            const weekEndDate = new Date(availability.weekEnd);
            
            const daysToShow = [];
            
            // Show all 7 days of the week that fall within the actual week range
            for (let i = 0; i < 7; i++) {
              const dayDate = new Date(weekStartDate);
              dayDate.setDate(weekStartDate.getDate() + i);
              
              // Only include days that are within the week range
              if (dayDate >= weekStartDate && dayDate <= weekEndDate) {
                const dayNames = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
                const dayName = dayNames[i];
                const schedule = availability.availability[dayName];
                
                daysToShow.push({
                  day: dayName,
                  schedule,
                  dayDate,
                  index: i
                });
              }
            }
            
            console.log('Days to show:', daysToShow.map(d => ({
              day: d.day,
              date: d.dayDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
              hasData: !!d.schedule
            })));

            return daysToShow.map(({ day, schedule, dayDate }) => {
              const isAvailable = schedule && schedule.selected;

              return (
                <div key={day} className={`flex items-center justify-between p-4 border rounded-lg ${isAvailable ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'
                  }`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isAvailable ? 'bg-green-100' : 'bg-gray-100'
                      }`}>
                      <span className={`text-sm font-medium capitalize ${isAvailable ? 'text-green-600' : 'text-gray-500'
                        }`}>
                        {day.substring(0, 3)}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-900 capitalize">{day}</span>
                      <p className="text-xs text-gray-500">
                        {dayDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </p>
                      {isAvailable && schedule.from && schedule.to && (
                        <p className="text-xs text-gray-500">
                          {formatTime(schedule.from)} - {formatTime(schedule.to)}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    {isAvailable ? (
                      <div>
                        {schedule.from && schedule.to ? (
                          <div>
                            <p className="text-sm text-green-600 font-medium">Available</p>
                            <p className="text-xs text-gray-500">
                              {(() => {
                                const startTime = new Date(`2000-01-01T${schedule.from}`);
                                const endTime = new Date(`2000-01-01T${schedule.to}`);
                                const hours = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60);
                                return `${hours} hours`;
                              })()}
                            </p>
                          </div>
                        ) : (
                          <span className="text-sm text-green-600 font-medium">Available (Full Day)</span>
                        )}
                      </div>
                    ) : (
                      <div>
                        <span className="text-sm text-red-500 font-medium">Not Available</span>
                        {availability.status === "not_set" && (
                          <p className="text-xs text-gray-400">No data set</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            });
          })()}
        </div>
      </div>
    </div>
  );
}
