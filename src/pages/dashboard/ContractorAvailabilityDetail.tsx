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

      // Get availability data for the contractor
      const [currentResponse, prevResponse, nextResponse] = await Promise.all([
        api.get(`/availability/admin/all?month=${month}&year=${year}&contractorId=${contractorId}`),
        api.get(`/availability/admin/all?month=${month === 1 ? 12 : month - 1}&year=${month === 1 ? year - 1 : year}&contractorId=${contractorId}`),
        api.get(`/availability/admin/all?month=${month === 12 ? 1 : month + 1}&year=${month === 12 ? year + 1 : year}&contractorId=${contractorId}`)
      ]);

      // Combine all responses
      const allData = [
        ...(currentResponse.data.success ? currentResponse.data.data : []),
        ...(prevResponse.data.success ? prevResponse.data.data : []),
        ...(nextResponse.data.success ? nextResponse.data.data : [])
      ];

      // Filter to only show weeks that have at least one day in the current month
      const filteredData = allData.filter((availability: AvailabilityData) => {
        const weekStart = new Date(availability.weekStart);
        const weekEnd = new Date(availability.weekEnd);
        const currentMonthStart = new Date(year, month - 1, 1);
        const currentMonthEnd = new Date(year, month, 0);

        return weekStart <= currentMonthEnd && weekEnd >= currentMonthStart;
      });

      setAvailabilityData(filteredData);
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

  const handleMonthNavigation = async (direction: 'prev' | 'next') => {
    setMonthNavigationLoading(true);
    
    try {
      if (direction === 'prev') {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
      } else {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
      }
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
        ) : (
          <div className="divide-y divide-gray-100">
            {availabilityData.map((availability) => (
              <div key={availability.id} className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-medium text-gray-900">
                      Week of {formatDate(availability.weekStart)}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {formatDate(availability.weekStart)} - {formatDate(availability.weekEnd)}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Total Hours</p>
                      <p className="font-medium text-gray-900">{availability.totalHours} hours</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Working Days</p>
                      <p className="font-medium text-gray-900">{availability.workingDays} days</p>
                    </div>
                    <span className={`text-xs px-3 py-1 rounded-full ${
                      availability.status === 'approved' ? 'bg-green-100 text-green-800' :
                      availability.status === 'submitted' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {availability.status === 'approved' ? 'Approved' :
                       availability.status === 'submitted' ? 'Submitted' :
                       'Pending'}
                    </span>
                  </div>
                </div>

                {/* Daily Schedule */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {Object.entries(availability.availability).map(([day, schedule]) => {
                    const isAvailable = schedule.selected;
                    return (
                      <div key={day} className={`flex items-center justify-between p-3 border rounded-lg ${
                        isAvailable ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'
                      }`}>
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            isAvailable ? 'bg-green-100' : 'bg-gray-100'
                          }`}>
                            <span className={`text-xs font-medium capitalize ${
                              isAvailable ? 'text-green-600' : 'text-gray-500'
                            }`}>
                              {day.substring(0, 3)}
                            </span>
                          </div>
                          <div>
                            <span className="font-medium text-gray-900 capitalize">{day}</span>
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
                              <p className="text-sm text-green-600 font-medium">Available</p>
                              {schedule.from && schedule.to && (
                                <p className="text-xs text-gray-500">
                                  {(() => {
                                    const startTime = new Date(`2000-01-01T${schedule.from}`);
                                    const endTime = new Date(`2000-01-01T${schedule.to}`);
                                    const hours = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60);
                                    return `${hours} hours`;
                                  })()}
                                </p>
                              )}
                            </div>
                          ) : (
                            <span className="text-sm text-red-500 font-medium">Not Available</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
