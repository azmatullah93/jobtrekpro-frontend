import { Draggable } from '@hello-pangea/dnd';
import { Task } from '../schemas/task-management.schema';
import { User, Mail, Calendar } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  index: number;
  onClick: (task: Task) => void;
}

export default function TaskCard({ task, index, onClick }: TaskCardProps) {
  const priorityColors = {
    low: 'border-l-green-500',
    medium: 'border-l-yellow-500',
    high: 'border-l-orange-500',
    urgent: 'border-l-red-500',
  };

  const priorityBgColors = {
    low: 'bg-purple-500 text-white',
    medium: 'bg-blue-600 text-white',
    high: 'bg-red-700 text-white',
    urgent: 'bg-green-600 text-white'
  }

  const statusBgColors = {
    todo: 'bg-yellow-100 text-yellow-800',
    in_progress: 'bg-orange-100 text-orange-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800'
  }

  const formatDate = (date: Date | string | null) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <Draggable draggableId={task.id || ''} index={index}>
      {(provided) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`bg-gray-100 rounded-lg shadow-sm p-4 mb-3 border-l-4 ${priorityColors[task.priority]} hover:shadow-md transition-shadow cursor-pointer`}
          onClick={() => onClick(task)}
        >
          {/* Priority and Status Badges */}
          <div className='flex gap-2 mb-3 flex-wrap'>
            <div className={`px-3 py-1 rounded-sm text-sm font-medium ${priorityBgColors[task.priority]}`}>
              {task.priority}
            </div>
            <div className={`px-3 py-1 rounded-sm text-sm font-medium ${statusBgColors[task.status]}`}>
              {task.status.replace('_', ' ')}
            </div>
          </div>

          {/* Title */}
          <h3 className="font-bold text-gray-900 mb-2 line-clamp-2">{task.title}</h3>
          
          {/* Description */}
          {task.description && (
            <p className="text-sm text-gray-600 mb-3 line-clamp-2">{task.description}</p>
          )}

          {/* Assigned User */}
          {task.assignedUser && (
            <div className="flex items-center mb-2">
              <div className="flex items-center space-x-2">
                {task.assignedUser.avatar ? (
                  <img 
                    src={task.assignedUser.avatar} 
                    alt={task.assignedUser.name}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                )}
                <span className="text-sm text-black font-black">
                  {task.assignedUser.name}
                </span>
              </div>
            </div>
          )}

          {/* User section */}
          <div className='mb-4'>
            {/* Unassigned state */}
          {!task.assignedUser && task.assignedTo && (
            <div className="flex items-center text-sm text-black italic">
              <User className="w-4 h-4 mr-1" />
              <span>User loading...</span>
            </div>
          )}

          {/* No assignment */}
          {!task.assignedTo && (
            <div className="flex items-center text-sm text-black italic">
              <User className="w-4 h-4 mr-1" />
              <span>Unassigned</span>
            </div>
          )}
          </div>

          {/* Due Date */}
          {task.dueDate && (
            <div className="flex items-center text-sm text-black font-bold">
              <Calendar className="w-4 h-4 mr-1" />
              <span>{formatDate(task.dueDate)}</span>
            </div>
          )}

          
        </div>
      )}
    </Draggable>
  );
}