import { Badge } from '@/components/ui/badge'
import { Draggable } from '@hello-pangea/dnd'
import { User } from 'lucide-react'
import { Task } from '../schemas/task-management.schema'

interface TaskCardProps {
    task: Task
    index: number
    onClick: (task: Task) => void
}

export default function TaskCard({ task, index, onClick }: TaskCardProps) {
    const priorityBgColors = {
        low: 'bg-[#9F16FA] text-white',
        medium: 'bg-[#0051FE] text-white',
        high: 'bg-[#DA2323] text-white',
        urgent: 'bg-green-600 text-white'
    }

    const statusBgColors = {
        todo: 'bg-[#F9EECE] text-[#B99504]',
        in_progress: 'bg-[#FFECDB] text-[#FA7E16]',
        completed: 'bg-[#D0EEDB] text-[#0B9E59]',
        cancelled: 'bg-red-100 text-red-800'
    }

    const formatDate = (date: Date | string | null) => {
        if (!date) return ''
        return new Date(date).toLocaleDateString('en-US', {
            month: 'numeric',
            day: 'numeric',
            year: 'numeric'
        })
    }

    return (
        <Draggable draggableId={task.id || ''} index={index}>
            {(provided) => (
                <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    className={`bg-[#F6F7F9] border-[0.95px] border-[#D1D5DB] rounded-[7.619px] shadow-sm p-4 mb-3 hover:shadow-md transition-shadow cursor-pointer`}
                    onClick={() => onClick(task)}
                >
                    {/* Priority and Status Badges */}
                    <div className="flex gap-2 mb-3 flex-wrap">
                        <Badge
                            className={`rounded-[3.80px] text-xs font-medium capitalize ${priorityBgColors[task.priority]}`}
                        >
                            {task.priority}
                        </Badge>
                        <Badge
                            className={`rounded-[3.80px] text-xs font-medium capitalize ${statusBgColors[task.status]}`}
                        >
                            {task.status === 'todo' ? 'To Do' : task.status.replace('_', ' ')}
                        </Badge>
                    </div>

                    {/* Title */}
                    <h3 className="font-semibold text-[#000000] text-base mb-[7.62px] line-clamp-2">{task.title}</h3>

                    {/* Description */}
                    {task.description && (
                        <p className="text-xs font-regular text-[#6B7280] mb-[15.24px] line-clamp-2">
                            {task.description}
                        </p>
                    )}

                    {/* Assigned User */}
                    {task.assignedUser && (
                        <div className="flex items-center mb-2">
                            <div className="flex items-center space-x-[4.76px]">
                                {task.assignedUser.avatar ? (
                                    <img
                                        src={task.assignedUser.avatar}
                                        alt={task.assignedUser.name}
                                        className="w-[19.047px] h-[19.047px] rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="w-[19.047px] h-[19.047px] rounded-full bg-blue-500 flex items-center justify-center">
                                        <User className="w-[19.047px] h-[19.047px] text-white" />
                                    </div>
                                )}
                                <span className="text-sm text-black font-medium">{task.assignedUser.name}</span>
                            </div>
                        </div>
                    )}

                    {/* User section */}
                    <div className="mb-4">
                        {/* Unassigned state */}
                        {!task.assignedUser && task.assignedTo && (
                            <div className="flex items-center text-sm text-black italic">
                                <User className="w-[19.047px] h-[19.047px] mr-[4.76px]" />
                                <span className="text-sm text-black font-medium">User loading...</span>
                            </div>
                        )}

                        {/* No assignment */}
                        {!task.assignedTo && (
                            <div className="flex items-center text-sm text-black italic">
                                <User className="w-[19.047px] h-[19.047px] mr-[4.76px]" />
                                <span className="text-sm text-black font-medium">Unassigned</span>
                            </div>
                        )}
                    </div>

                    {/* Due Date */}
                    {task.dueDate && (
                        <>
                            <div className="flex items-center text-base text-black font-bold">
                                <img
                                    src="../assets/images/payment-history.png"
                                    alt=""
                                    className="w-[18px] h-[18px] mr-[8px]"
                                />
                                <span className="font-bold text-base text-[#000000]">{formatDate(task.dueDate)}</span>
                            </div>
                            <p className="text-xs font-regular mt-[4px] ml-7 text-[#6B7280]">Date</p>
                        </>
                    )}
                </div>
            )}
        </Draggable>
    )
}
