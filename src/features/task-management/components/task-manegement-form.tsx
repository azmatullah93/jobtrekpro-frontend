import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useVas } from '@/features/virtual-assistant/hooks'
import { VaModel } from '@/features/virtual-assistant/schemas'
import { zodResolver } from '@/lib/utils'
import { ChevronDown, User } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Task, taskSchema } from '../schemas/task-management.schema'

interface TaskFormProps {
  task?: Task
  onSubmit: (data: Omit<Task, 'id'>) => void
  onCancel: () => void
  isLoading?: boolean
}

export default function TaskForm({ task, onSubmit, onCancel, isLoading }: TaskFormProps) {
  const [showUserDropdown, setShowUserDropdown] = useState(false)
  const [showPriorityDropdown, setShowPriorityDropdown] = useState(false)
  const [showStatusDropdown, setShowStatusDropdown] = useState(false)
  const { data: vasData, isLoading: vasLoading } = useVas()
  // const { data: vasData, isLoading: vasLoading } = useVirtualAssistants()
  const virtualAssistants = vasData?.data || []

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset
  } = useForm<Task>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      status: 'todo',
      priority: 'medium',
      dueDate: undefined,
      notes: '',
      assignedTo: null,
      relatedJobId: null,
      relatedClientId: null,
      assignedUser: null
    }
  })

  // Reset form when task changes
  useEffect(() => {
    if (task) {
      console.log('Resetting form with task data:', task)
      reset({
        title: task.title || '',
        description: task.description || '',
        status: task.status || 'todo',
        priority: task.priority || 'medium',
        dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
        notes: task.notes || '',
        assignedTo: task.assignedTo || '',
        relatedJobId: task.relatedJobId || '',
        relatedClientId: task.relatedClientId || '',
        assignedUser: task.assignedUser || null
      })
    } else {
      reset({
        title: '',
        description: '',
        status: 'todo',
        priority: 'medium',
        dueDate: '',
        notes: '',
        assignedTo: '',
        relatedJobId: '',
        relatedClientId: '',
        assignedUser: null
      })
    }
  }, [task, reset])

  const assignedToValue = watch('assignedTo')
  const priorityValue = watch('priority')
  const statusValue = watch('status')

  const selectedVA = virtualAssistants.find((va) => va.userId === assignedToValue)

  // Process form data before submission
  // const handleFormSubmit = (data: Task) => {
  //   console.log('Form data before processing:', data)

  //   const processedData = {
  //     ...data,
  //     assignedTo: data.assignedTo === '' ? null : data.assignedTo,
  //     relatedJobId: data.relatedJobId === '' ? null : data.relatedJobId,
  //     relatedClientId: data.relatedClientId === '' ? null : data.relatedClientId,
  //     dueDate: data.dueDate === '' ? null : data.dueDate,
  //     description: data.description === '' ? null : data.description,
  //     notes: data.notes === '' ? null : data.notes,
  //     assignedUser: undefined // Remove assignedUser from submission
  //   }

  //   console.log('Form data after processing:', processedData)
  //   onSubmit(processedData)
  // }
  // Fixed handleFormSubmit in TaskForm
  const handleFormSubmit = (data: Task) => {
    console.log('Form data before processing:', data)

    const processedData = {
      title: data.title,
      description: data.description === '' ? null : data.description,
      status: data.status,
      priority: data.priority,
      dueDate: data.dueDate === '' ? null : data.dueDate,
      notes: data.notes === '' ? null : data.notes,
      assignedTo: data.assignedTo === '' || data.assignedTo === null ? null : data.assignedTo
      // relatedJobId: data.relatedJobId === '' || data.relatedJobId === null ? null : data.relatedJobId,
      // relatedClientId: data.relatedClientId === '' || data.relatedClientId === null ? null : data.relatedClientId
      // Explicitly exclude assignedUser from submission data
    }

    console.log('Form data after processing:', processedData)
    onSubmit(processedData)
  }

  // Update the user selection handler
  const handleUserSelect = (va: VaModel | null) => {
    if (va) {
      setValue('assignedTo', va.userId)
      setValue('assignedUser', {
        name: va.firstName + ' ' + va.lastName,
        email: va.email,
        id: va.userId,
        role: 'va_admin'
      })
    } else {
      setValue('assignedTo', null)
      setValue('assignedUser', null)
    }
    setShowUserDropdown(false)
  }

  const handlePrioritySelect = (priority: 'low' | 'medium' | 'high' | 'urgent') => {
    setValue('priority', priority)
    setShowPriorityDropdown(false)
  }

  // const handleStatusSelect = (status: 'todo' | 'in_progress' | 'completed' | 'cancelled') => {
  //   setValue('status', status)
  //   setShowStatusDropdown(false)
  // }

  const handleStatusSelect = (status: 'todo' | 'in_progress' | 'completed' | 'cancelled') => {
    console.log('Setting status to:', status)
    setValue('status', status, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true
    })
    setShowStatusDropdown(false)
  }

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'low':
        return 'Low'
      case 'medium':
        return 'Medium'
      case 'high':
        return 'High'
      case 'urgent':
        return 'Urgent'
      default:
        return 'Set Priority'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'todo':
        return 'To Do'
      case 'in_progress':
        return 'In Progress'
      case 'completed':
        return 'Completed'
      case 'cancelled':
        return 'Cancelled'
      default:
        return 'Select Status'
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        {/* Two Column Layout */}
        <div className="grid grid-cols-2 gap-6">
          {/* Title Field */}
          <div>
            <label className="block text-black text-[14px] font-semibold mb-[16px]">Title *</label>
            <Input
              {...register('title')}
              placeholder="Enter title"
              className="w-full h-[40px] border-[#D1D5DB] rounded-lg text-[14px] font-regular"
            />
            {errors.title?.message && <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>}
          </div>

          {/* Assigned to */}
          <div>
            <label className="block text-black text-[14px] font-semibold mb-[16px]">Assigned to</label>
            <div className="relative">
              <div
                className="flex h-[40px] w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-[14px] font-regular items-center justify-between cursor-pointer hover:border-gray-400 transition-colors"
                onClick={() => setShowUserDropdown(!showUserDropdown)}
              >
                {/* // In TaskForm component, update the user selection part: */}
                {selectedVA ? (
                  <div className="flex items-center space-x-3">
                    {selectedVA.user?.profile?.logoUrl ? (
                      <img
                        src={selectedVA.user?.profile?.logoUrl}
                        alt={selectedVA.user?.profile?.fullName}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center">
                        <User className="w-5 h-5 text-white" />
                      </div>
                    )}
                    <div className="text-left">
                      <div className="text-gray-900 font-medium">
                        {selectedVA.firstName} {selectedVA.lastName}
                      </div>
                      <div className="text-sm text-gray-500">{selectedVA.email}</div>
                    </div>
                  </div>
                ) : (
                  <span className="text-gray-500">Select Virtual Assistant</span>
                )}
                <ChevronDown className="w-5 h-5 text-gray-400" />
              </div>

              {showUserDropdown && (
                <div className="absolute z-20 w-full mt-1 bg-white border border-[#D1D5DB] rounded-lg shadow-lg max-h-60 overflow-auto">
                  <div
                    className="flex items-center px-4 py-3 hover:bg-gray-50 cursor-pointer text-base border-b border-[#D1D5DB]"
                    onClick={() => handleUserSelect(null)}
                  >
                    <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center mr-3">
                      <User className="w-4 h-4 text-gray-600" />
                    </div>
                    <span className="text-gray-700">Unassigned</span>
                  </div>
                  {/* // In your TaskForm component */}
                  {vasLoading ? (
                    <div className="px-4 py-3 text-center text-gray-500">Loading virtual assistants...</div>
                  ) : virtualAssistants.length === 0 ? (
                    <div className="px-4 py-3 text-center text-gray-500">
                      No virtual assistants found. Please create VAs first.
                    </div>
                  ) : (
                    virtualAssistants.map((va) => (
                      <div
                        key={va.id}
                        className="flex items-center px-4 py-3 hover:bg-gray-50 cursor-pointer text-base border-b border-[#D1D5DB] last:border-b-0"
                        onClick={() => handleUserSelect(va)}
                      >
                        {va.user?.profile?.logoUrl ? (
                          <img
                            src={va.user?.profile?.logoUrl}
                            alt={va.user?.profile?.fullName}
                            className="w-8 h-8 rounded-full object-cover mr-3"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center mr-3">
                            <User className="w-4 h-4 text-white" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="text-gray-900 font-medium truncate">
                            {va.firstName} {va.lastName}
                          </div>
                          <div className="text-sm text-gray-500 truncate">{va.email}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              <input type="hidden" {...register('assignedTo')} />
              {errors.assignedTo?.message && (
                <p className="text-red-500 text-sm mt-1">{errors.assignedTo.message as string}</p>
              )}
            </div>
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-2 gap-6">
          {/* Due Date */}
          <div>
            <label className="block text-black text-[14px] font-semibold mb-[16px]">Due Date</label>
            <div className="relative">
              <Input
                type="text"
                {...register('dueDate')}
                placeholder="Pick Date"
                onFocus={(e) => (e.target.type = 'date')}
                onBlur={(e) => {
                  if (!e.target.value) {
                    e.target.type = 'text'
                  }
                }}
                className="w-full h-[40px] border-[#D1D5DB] placeholder:text-[#000000] placeholder:text-[14px] text-black font-semibold rounded-lg text-[14px] pr-10"
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <Calendar className="w-5 h-5 text-[#0051FE]" />
              </div>
            </div>
            {errors.dueDate?.message && (
              <p className="text-red-500 text-sm mt-1">{errors.dueDate?.message as string}</p>
            )}
          </div>

          {/* Priority */}
          <div>
            <label className="block text-black text-[14px] font-semibold mb-[16px]">Priority</label>
            <div className="relative">
              <div
                className="flex h-[40px] w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-[14px] font-regular items-center justify-between cursor-pointer hover:border-[#6B7280] transition-colors"
                onClick={() => setShowPriorityDropdown(!showPriorityDropdown)}
              >
                <span className={priorityValue ? 'text-gray-900' : 'text-gray-500'}>
                  {getPriorityLabel(priorityValue)}
                </span>
                <ChevronDown className="w-5 h-5 text-[#0051FE]" />
              </div>

              {showPriorityDropdown && (
                <div className="absolute z-20 w-full mt-1 bg-white border border-[#D1D5DB] rounded-lg shadow-lg">
                  {(['low', 'medium', 'high', 'urgent'] as const).map((priority) => (
                    <div
                      key={priority}
                      className="px-4 py-3 hover:bg-gray-50 cursor-pointer text-base border-b border-[#D1D5DB] last:border-b-0"
                      onClick={() => handlePrioritySelect(priority)}
                    >
                      {getPriorityLabel(priority)}
                    </div>
                  ))}
                </div>
              )}

              <input type="hidden" {...register('priority')} />
              {errors.priority?.message && <p className="text-red-500 text-sm mt-1">{errors.priority.message}</p>}
            </div>
          </div>
        </div>

        {/* Status */}
        <div>
          <label className="block text-black text-[14px] font-semibold mb-[16px]">Status</label>
          <div className="relative">
            <div
              className="flex h-[40px] w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-[14px] font-regular items-center justify-between cursor-pointer hover:border-[#6B7280] transition-colors"
              onClick={() => setShowStatusDropdown(!showStatusDropdown)}
            >
              <span className="text-gray-900 font-medium">{getStatusLabel(statusValue)}</span>
              <ChevronDown className="w-5 h-5 text-gray-400" />
            </div>

            {/* {showStatusDropdown && (
      <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg">
        {(['todo', 'in_progress', 'completed', 'cancelled'] as const).map((status) => (
          <div
            key={status}
            className={`px-4 py-3 cursor-pointer text-base border-b border-gray-100 last:border-b-0 ${
              statusValue === status
                ? 'bg-blue-50 text-blue-700'
                : 'hover:bg-gray-50 text-gray-700'
            }`}
            onClick={() => {
              console.log('Selected status:', status);
              setValue('status', status, {
                shouldValidate: true,
                shouldDirty: true,
                shouldTouch: true
              });
              setShowStatusDropdown(false);
            }}
          >
            {getStatusLabel(status)}
          </div>
        ))}
      </div>
    )} */}
            {showStatusDropdown && (
              <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg">
                {(['todo', 'in_progress', 'completed', 'cancelled'] as const).map((status) => (
                  <div
                    key={status}
                    className={`px-4 py-3 cursor-pointer text-base border-b border-gray-100 last:border-b-0 ${
                      statusValue === status ? 'bg-blue-50 text-blue-700' : 'hover:bg-gray-50 text-gray-700'
                    }`}
                    onClick={() => handleStatusSelect(status)}
                  >
                    {getStatusLabel(status)}
                  </div>
                ))}
              </div>
            )}

            {/* This ensures the field is properly registered with React Hook Form */}
            <input type="hidden" {...register('status')} />

            {errors.status?.message && <p className="text-red-500 text-sm mt-1">{errors.status.message}</p>}
          </div>
        </div>
        {/* Description */}
        <div>
          <label className="block text-black text-[14px] font-semibold mb-[16px]">Description</label>
          <textarea
            {...register('description')}
            placeholder="Write task description here..."
            className="flex w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-3 text-[14px] resize-none focus:border-transparent"
            rows={4}
          />
          {errors.description?.message && <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>}
        </div>

        {/* Notes */}
        <div>
          <label className="block text-black text-[14px] font-semibold mb-[16px]">Notes</label>
          <textarea
            {...register('notes')}
            placeholder="Additional notes..."
            className="flex w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-3 text-[14px] resize-none focus:border-transparent"
            rows={3}
          />
          {errors.notes?.message && <p className="text-red-500 text-sm mt-1">{errors.notes.message}</p>}
        </div>

        {/* Hidden/Extra Fields */}
        <div style={{ display: 'none' }}>
          <input {...register('relatedJobId')} />
          <input {...register('relatedClientId')} />
          <input {...register('assignedUser')} />
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center space-x-3 pt-6 pb-10">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
            className="px-6 py-2 h-[41px] w-[139px] text-[14px] font-bold rounded-[8px] border-[1px] border-[#9CA3AF] text-[#000000] hover:bg-gray-50"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isLoading}
            className="px-6 py-2 h-[41px] font-bold text-[14px] bg-[#0051FE] hover:bg-blue-700 text-white rounded-[8px] "
          >
            {isLoading ? 'Loading...' : task ? 'Update Task' : 'Create Task'}
          </Button>
        </div>
      </form>
    </div>
  )
}

// Add missing Calendar component import
const Calendar = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 20 20">
    <path
      fillRule="evenodd"
      d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
      clipRule="evenodd"
    />
  </svg>
)
