import React from 'react';
import { X, Clock, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface DayAvailability {
  selected: boolean;
  from: string;
  to: string;
}

interface AvailabilityData {
  [key: string]: DayAvailability;
}

interface AvailabilityModalProps {
  isOpen: boolean;
  onClose: () => void;
  week: any;
  availabilityData: AvailabilityData;
  onDayToggle: (day: string) => void;
  onTimeChange: (day: string, field: 'from' | 'to', value: string) => void;
  onSubmit: () => void;
  isEditing: boolean;
  timeOptions: string[];
  isLoading?: boolean;
}

const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const dayLabels = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function AvailabilityModal({
  isOpen,
  onClose,
  week,
  availabilityData,
  onDayToggle,
  onTimeChange,
  onSubmit,
  isEditing,
  timeOptions,
  isLoading = false
}: AvailabilityModalProps) {
  if (!isOpen) return null;

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const getWorkingDaysCount = () => {
    return Object.values(availabilityData).filter(day => day.selected).length;
  };

  const getTotalHours = () => {
    let total = 0;
    Object.values(availabilityData).forEach(day => {
      if (day.selected) {
        const fromTime = day.from.split(':');
        const toTime = day.to.split(':');
        const fromMinutes = parseInt(fromTime[0]) * 60 + parseInt(fromTime[1]);
        const toMinutes = parseInt(toTime[0]) * 60 + parseInt(toTime[1]);
        const hours = (toMinutes - fromMinutes) / 60;
        total += hours;
      }
    });
    return total;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-xl font-semibold">
            {isEditing ? 'Edit Availability' : 'Set Availability'}
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Week Info */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">
                  Week from {week?.startDate?.toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric' 
                  })} to {week?.endDate?.toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric' 
                  })}
                </h3>
                <p className="text-sm text-gray-600">
                  {week?.daysInMonth?.length || 0} days in current month
                </p>
              </div>
              <div className="text-right">
                <Badge variant="outline" className="mb-1">
                  {getWorkingDaysCount()} working days
                </Badge>
                <p className="text-sm text-gray-600">
                  {getTotalHours()} total hours
                </p>
              </div>
            </div>
          </div>

          {/* Availability Settings */}
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900">Set your availability for each day:</h4>
            
            {dayNames.map((dayName, index) => {
              const dayData = availabilityData[dayName];
              if (!dayData) return null;

              return (
                <div key={dayName} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        id={dayName}
                        checked={dayData.selected}
                        onChange={() => onDayToggle(dayName)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor={dayName} className="font-medium text-gray-900">
                        {dayLabels[index]}
                      </label>
                    </div>
                    {dayData.selected && (
                      <Badge variant="secondary" className="text-xs">
                        <Clock className="h-3 w-3 mr-1" />
                        {formatTime(dayData.from)} - {formatTime(dayData.to)}
                      </Badge>
                    )}
                  </div>

                  {dayData.selected && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          From
                        </label>
                        <select
                          value={dayData.from}
                          onChange={(e) => onTimeChange(dayName, 'from', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          {timeOptions.map(time => (
                            <option key={time} value={time}>
                              {formatTime(time)}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          To
                        </label>
                        <select
                          value={dayData.to}
                          onChange={(e) => onTimeChange(dayName, 'to', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          {timeOptions.map(time => (
                            <option key={time} value={time}>
                              {formatTime(time)}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Summary */}
          {getWorkingDaysCount() > 0 && (
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">Summary</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-blue-700">Working Days:</span>
                  <span className="ml-2 font-medium text-blue-900">{getWorkingDaysCount()}</span>
                </div>
                <div>
                  <span className="text-blue-700">Total Hours:</span>
                  <span className="ml-2 font-medium text-blue-900">{getTotalHours()}</span>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button variant="outline" onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button 
              onClick={onSubmit}
              disabled={getWorkingDaysCount() === 0 || isLoading}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  {isEditing ? 'Updating...' : 'Setting...'}
                </>
              ) : (
                isEditing ? 'Update Availability' : 'Set Availability'
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
