import AvailabilityModal from '@/components/contractor/availability/AvailabilityModal';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/axios';
import { ChevronLeft, ChevronRight, Edit, Loader2, Search, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function ContractorAvailability() {
  const { toast } = useToast();
  const [contractor, setContractor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [weeks, setWeeks] = useState<any[]>([]);
  const [showAvailabilityForm, setShowAvailabilityForm] = useState(false);
  const [selectedWeek, setSelectedWeek] = useState<any>(null);
  const [availabilityData, setAvailabilityData] = useState<any>({});
  const [isEditing, setIsEditing] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [loadingStates, setLoadingStates] = useState<{[key: string]: boolean}>({});
  const [monthNavigationLoading, setMonthNavigationLoading] = useState(false);

  // Helper functions for loading states
  const setLoadingState = (key: string, isLoading: boolean) => {
    setLoadingStates(prev => ({
      ...prev,
      [key]: isLoading
    }));
  };

  const isLoading = (key: string) => {
    return loadingStates[key] || false;
  };

  useEffect(() => {
    const fetchContractorData = async () => {
      try {
        setLoading(true);
        const response = await api.get('/contractors/me');
        if (response.data.success) {
          let contractorData = response.data.data;

          // Fetch user profile for avatar
          try {
            const userProfileResponse = await api.get('/profile');
            if (userProfileResponse.data.success) {
              const avatarUrl = userProfileResponse.data.data?.avatar_url;
              if (avatarUrl) {
                contractorData = { ...contractorData, avatar_url: avatarUrl };
              }
            }
          } catch (avatarError) {
            console.log('No user profile avatar found:', avatarError);
          }

          setContractor(contractorData);
        }
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchContractorData();
  }, []);

  // Load existing availability data when month changes
  useEffect(() => {
    const loadAvailabilityData = async () => {
      if (!contractor) return;

      try {
        const month = currentMonth.getMonth() + 1; // JavaScript months are 0-based
        const year = currentMonth.getFullYear();

        const response = await api.get(`/availability?month=${month}&year=${year}`);

        if (response.data.success) {
          const availabilityData = response.data.data;

          // Update weeks with existing availability data
          setWeeks(prevWeeks =>
            prevWeeks.map(week => {
              const existingAvailability = availabilityData.find((av: any) => {
                const avWeekStart = new Date(av.weekStart);
                return avWeekStart.getTime() === week.startDate.getTime();
              });

              if (existingAvailability) {
                return {
                  ...week,
                  status: 'set',
                  availability: existingAvailability.availability,
                  totalHours: existingAvailability.totalHours,
                  workingDays: existingAvailability.workingDays,
                  isFixed: true,
                  id: existingAvailability.id
                };
              }

              return week;
            })
          );
        }
      } catch (error) {
        console.error('Error loading availability data:', error);
      }
    };

    loadAvailabilityData();
  }, [currentMonth, contractor]);

  useEffect(() => {
    const generateWeeks = () => {
      const year = currentMonth.getFullYear();
      const month = currentMonth.getMonth();

      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);

      const weeksList = [];
      let weekNumber = 1;

      // Start from the first Monday of the month
      const currentDate = new Date(firstDay);
      const dayOfWeek = firstDay.getDay();
      const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      currentDate.setDate(firstDay.getDate() - daysToMonday);

      while (currentDate <= lastDay) {
        const weekStart = new Date(currentDate);
        const weekEnd = new Date(currentDate);
        weekEnd.setDate(currentDate.getDate() + 6);

        // Only include weeks that have at least one day in the current month
        if (weekEnd >= firstDay && weekStart <= lastDay) {
          // Calculate which days of this week are actually in the current month
          const daysInMonth = [];
          for (let d = new Date(weekStart); d <= weekEnd; d.setDate(d.getDate() + 1)) {
            if (d.getMonth() === month) {
              daysInMonth.push(new Date(d));
            }
          }

          weeksList.push({
            id: weekNumber,
            weekNumber: weekNumber,
            startDate: weekStart,
            endDate: weekEnd,
            daysInMonth: daysInMonth,
            status: 'Not Set',
            availability: null,
            totalHours: 0,
            workingDays: 0
          });
          weekNumber++;
        }

        currentDate.setDate(currentDate.getDate() + 7);
      }

      setWeeks(weeksList);
    };

    generateWeeks();
  }, [currentMonth]);

  const handleSetAvailability = async (week: any) => {
    // Prevent setting availability if already set
    if (week.status === 'set') {
      return;
    }

    const loadingKey = `set-${week.id}`;
    setLoadingState(loadingKey, true);
    try {
      const defaultAvailability: any = {};
      let workingDays = 0;
      let totalHours = 0;
      const daysInMonth = week.daysInMonth || [];
      const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
      daysInMonth.forEach(day => {
        const dayName = dayNames[day.getDay()];
        const isWeekday = day.getDay() >= 1 && day.getDay() <= 5; // Monday to Friday

        // Only include days that are in the current month
        defaultAvailability[dayName] = {
          selected: isWeekday, 
          from: '09:00',
          to: '17:00'
        };

        if (isWeekday) {
          workingDays++;
          totalHours += 8; 
        }
      });

      const response = await api.post('/availability', {
        weekStart: week.startDate.toISOString(),
        weekEnd: week.endDate.toISOString(),
        availability: defaultAvailability,
        totalHours: totalHours,
        workingDays: workingDays
      });

      if (response.data.success) {
        setWeeks(prevWeeks =>
          prevWeeks.map(w =>
            w.id === week.id
              ? {
                ...w,
                status: 'set',
                availability: defaultAvailability,
                totalHours: totalHours,
                workingDays: workingDays,
                isFixed: true, // Mark as fixed
                id: response.data.data.id // Store backend ID
              }
              : w
          )
        );
        toast({
          title: "Success",
          description: `Availability set for ${workingDays} working days (${totalHours} hours)`,
        });
      }
    } catch (error: any) {
      console.error('Error setting availability:', error);
      // Show error message in toast
      const errorMessage = error.response?.data?.message || 'Failed to set availability';
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoadingState(loadingKey, false);
    }
  };

  const handleEditAvailability = (week: any) => {
    // Check if the week is fixed (current week cannot be changed)
    const today = new Date();
    const weekStart = new Date(week.startDate);
    const weekEnd = new Date(week.endDate);

    // If it's the current week, don't allow editing
    if (today >= weekStart && today <= weekEnd) {
      toast({
        title: "Not Allowed",
        description: "Current week availability cannot be changed once set. It is fixed for the week.",
        variant: "destructive",
      });
      return;
    }

    setSelectedWeek(week);
    setAvailabilityData(week.availability || {});
    setShowAvailabilityForm(true);
    setIsEditing(true);
  };

  const handleDeleteAvailability = async (week: any) => {
    if (!week.id) return;

    // Check if it's the current week (cannot delete current week)
    const today = new Date();
    const weekStart = new Date(week.startDate);
    const weekEnd = new Date(week.endDate);

    if (today >= weekStart && today <= weekEnd) {
      toast({
        title: "Not Allowed",
        description: "Cannot delete availability for current week.",
        variant: "destructive",
      });
      return;
    }

    if (window.confirm('Are you sure you want to delete this availability?')) {
      const loadingKey = `delete-${week.id}`;
      setLoadingState(loadingKey, true);

      try {
        const response = await api.delete(`/availability/${week.id}`);

        if (response.data.success) {
          // Update the week to remove availability
          setWeeks(prevWeeks =>
            prevWeeks.map(w =>
              w.id === week.id
                ? {
                  ...w,
                  status: 'Not Set',
                  availability: null,
                  totalHours: 0,
                  workingDays: 0,
                  isFixed: false,
                  id: undefined
                }
                : w
            )
          );

          // Show success message
          toast({
            title: "Success",
            description: "Availability deleted successfully",
          });
        }
      } catch (error: any) {
        console.error('Error deleting availability:', error);
        // Show error message in toast
        const errorMessage = error.response?.data?.message || 'Failed to delete availability';
        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        });
      } finally {
        setLoadingState(loadingKey, false);
      }
    }
  };

  const handleDayToggle = (day: string) => {
    setAvailabilityData(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        selected: !prev[day].selected
      }
    }));
  };

  const handleTimeChange = (day: string, field: 'from' | 'to', value: string) => {
    setAvailabilityData(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: value
      }
    }));
  };

  const handleSubmitAvailability = async () => {
    const loadingKey = `submit-${selectedWeek?.id || 'new'}`;
    setLoadingState(loadingKey, true);

    try {
      // Calculate total hours and working days
      let totalHours = 0;
      let workingDays = 0;

      Object.values(availabilityData).forEach((day: any) => {
        if (day.selected) {
          workingDays++;
          const fromTime = new Date(`2000-01-01T${day.from}`);
          const toTime = new Date(`2000-01-01T${day.to}`);
          const hours = (toTime.getTime() - fromTime.getTime()) / (1000 * 60 * 60);
          totalHours += hours;
        }
      });

      if (isEditing && selectedWeek.id) {
        // Update existing availability
        const response = await api.put(`/availability/${selectedWeek.id}`, {
          availability: availabilityData,
          totalHours: Math.round(totalHours),
          workingDays: workingDays
        });

        if (response.data.success) {
          // Update the week with new availability data
          setWeeks(prevWeeks =>
            prevWeeks.map(week =>
              week.id === selectedWeek.id
                ? {
                  ...week,
                  status: 'set',
                  availability: availabilityData,
                  totalHours: Math.round(totalHours),
                  workingDays: workingDays,
                  isFixed: true
                }
                : week
            )
          );

          // Show success message
          toast({
            title: "Success",
            description: `Availability updated for ${workingDays} working days (${Math.round(totalHours)} hours)`,
          });
        }
      } else {
        // Create new availability (fallback)
        const response = await api.post('/availability', {
          weekStart: selectedWeek.startDate.toISOString(),
          weekEnd: selectedWeek.endDate.toISOString(),
          availability: availabilityData,
          totalHours: Math.round(totalHours),
          workingDays: workingDays
        });

        if (response.data.success) {
          // Update the week with new availability data
          setWeeks(prevWeeks =>
            prevWeeks.map(week =>
              week.id === selectedWeek.id
                ? {
                  ...week,
                  status: 'set',
                  availability: availabilityData,
                  totalHours: Math.round(totalHours),
                  workingDays: workingDays,
                  isFixed: true,
                  id: response.data.data.id
                }
                : week
            )
          );

          // Show success message
          toast({
            title: "Success",
            description: `Availability set for ${workingDays} working days (${Math.round(totalHours)} hours)`,
          });
        }
      }
    } catch (error: any) {
      console.error('Error submitting availability:', error);
      // Show error message in toast
      const errorMessage = error.response?.data?.message || 'Failed to update availability';
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoadingState(loadingKey, false);
      setShowAvailabilityForm(false);
      setSelectedWeek(null);
      setAvailabilityData({});
      setIsEditing(false);
    }
  };

  const formatTime = (time24: string) => {
    const [hours, minutes] = time24.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const generateTimeOptions = () => {
    const options = [];
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const time24 = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        const time12 = formatTime(time24);
        options.push({ value: time24, label: time12 });
      }
    }
    return options;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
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

  if (!contractor) {
    return <div className="text-center py-12">No contractor data found</div>;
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
            <h2 className="text-lg font-medium text-gray-900">List of Weeks - {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h2>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              {showDetails ? 'Hide Details' : 'Show Details'}
            </button>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search by week or date"
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none w-64"
              />
            </div>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Search
            </button>
          </div>
        </div>

        {/* Weeks List */}
        <div className="divide-y divide-gray-100">
          {weeks.map((week) => (
            <div key={week.id} className="flex w-full p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-2 min-w-fit">
                {/* Avatar */}
                <div className="w-12 h-12 bg-gray-200 p-0.5 rounded-full flex items-center justify-center overflow-hidden">
                  {contractor.avatar_url ? (
                    <img
                      src={contractor.avatar_url}
                      alt={`${contractor.first_name} ${contractor.last_name}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-white font-medium text-sm">
                      {contractor.first_name?.[0]}{contractor.last_name?.[0]}
                    </span>
                  )}
                </div>

                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">{contractor.first_name} {contractor.last_name}</h3>
                </div>
              </div>

              <div className="flex items-center pl-20 justify-between w-full">
                {/* Email */}
                <div className="text-left">
                  <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-1">Email</p>
                  <p className="text-sm text-gray-900">{contractor.email}</p>
                </div>

                {/* Phone Number */}
                <div className="text-left">
                  <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-1">Phone Number</p>
                  <p className="text-sm text-gray-900">{contractor.phone}</p>
                </div>

                {/* Service Type */}
                <div className="text-left">
                  <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-1">Service Type</p>
                  <p className="text-sm text-gray-900">{contractor.specializations?.join(', ') || 'General Services'}</p>
                </div>

                {/* Days and Hours (always show when availability is set) */}
                {week.status === 'set' && (
                  <>
                    <div className="text-left">
                      <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-1">Working Days</p>
                      <p className="text-sm text-gray-900">{week.workingDays || 0} days</p>
                    </div>
                    <div className="text-left">
                      <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-1">Total Hours</p>
                      <p className="text-sm text-gray-900">{week.totalHours || 0} hours</p>
                    </div>
                  </>
                )}

                {/* Status */}
                <div className="text-left">
                  <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-1">Status</p>
                  <span className={`text-xs px-2 py-1 rounded ${week.status === 'Not Set'
                    ? 'text-gray-600 bg-gray-100'
                    : 'text-blue-600 bg-blue-50'
                    }`}>
                    {week.status}
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleSetAvailability(week)}
                    disabled={isLoading(`set-${week.id}`) || week.status === 'set'}
                    className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {isLoading(`set-${week.id}`) ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Setting...
                      </>
                    ) : week.status === 'set' ? (
                      'Availability Set'
                    ) : (
                      'Set Availability'
                    )}
                  </button>
                  {week.status === 'set' && (
                    <>
                      <button
                        onClick={() => handleEditAvailability(week)}
                        className="px-3 py-2 bg-gray-600 text-white text-sm font-medium rounded-lg hover:bg-gray-700 transition-colors flex items-center gap-1"
                        title={(() => {
                          const today = new Date();
                          const weekStart = new Date(week.startDate);
                          const weekEnd = new Date(week.endDate);
                          if (today >= weekStart && today <= weekEnd) {
                            return 'Current week cannot be changed once set';
                          }
                          return 'Edit availability';
                        })()}
                      >
                        <Edit className="w-4 h-4" />
                        {/* Edit */}
                      </button>
                      <button
                        onClick={() => handleDeleteAvailability(week)}
                        disabled={isLoading(`delete-${week.id}`)}
                        className="py-2 px-3 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                        title={(() => {
                          const today = new Date();
                          const weekStart = new Date(week.startDate);
                          const weekEnd = new Date(week.endDate);
                          if (today >= weekStart && today <= weekEnd) {
                            return 'Cannot delete current week availability';
                          }
                          return 'Delete availability';
                        })()}
                      >
                        {isLoading(`delete-${week.id}`) ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                        {/* Delete */}
                      </button>
                    </>
                  )}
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

      {/* Availability Modal */}
      <AvailabilityModal
        isOpen={showAvailabilityForm}
        onClose={() => {
          setShowAvailabilityForm(false);
          setSelectedWeek(null);
          setAvailabilityData({});
          setIsEditing(false);
        }}
        week={selectedWeek}
        availabilityData={availabilityData}
        onDayToggle={handleDayToggle}
        onTimeChange={handleTimeChange}
        onSubmit={handleSubmitAvailability}
        isEditing={isEditing}
        timeOptions={generateTimeOptions().map(option => option.value)}
        isLoading={isLoading(`submit-${selectedWeek?.id || 'new'}`)}
      />
    </div>
  );
}