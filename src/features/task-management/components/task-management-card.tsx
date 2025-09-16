import { Draggable } from '@hello-pangea/dnd';
import { Task } from '../schemas/task-management.schema';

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

  return (
    <Draggable draggableId={task.id || ''} index={index}>
      {(provided) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`bg-white rounded-lg shadow-sm p-4 mb-2 border-l-4 ${priorityColors[task.priority]}`}
          onClick={() => onClick(task)}
        >
          <h3 className="font-medium text-sm text-gray-900">{task.title}</h3>
          {task.description && (
            <p className="text-xs text-gray-500 mt-1 line-clamp-2">{task.description}</p>
          )}
          {task.dueDate && (
            <div className="flex items-center mt-2 text-xs text-gray-400">
              <span>📅 {new Date(task.dueDate).toLocaleDateString()}</span>
            </div>
          )}
        </div>
      )}
    </Draggable>
  );
}