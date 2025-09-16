import { Droppable } from '@hello-pangea/dnd';
import TaskCard from './task-management-card';
import { Task } from '../schemas/task-management.schema';

interface Column {
  id: string;
  title: string;
  status: Task['status'];
  count: number;
}

interface TaskBoardProps {
  columns: Column[];
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  isLoading?: boolean   // ← add this
}

export default function TaskBoard({ columns, tasks, onTaskClick }: TaskBoardProps) {
  const getTasksByStatus = (status: Task['status']) => {
    return tasks.filter(task => task.status === status);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4">
      {columns.map((column) => (
        <Droppable key={column.id} droppableId={column.status}>
          {(provided) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className="bg-gray-50 rounded-lg p-4 min-h-96"
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="font-semibold text-gray-700">{column.title}</h2>
                <span className="bg-gray-200 text-gray-600 text-xs px-2 py-1 rounded-full">
                  {column.count}
                </span>
              </div>
              
              <div className="space-y-2">
                {getTasksByStatus(column.status).map((task, index) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    index={index}
                    onClick={onTaskClick}
                  />
                ))}
                {provided.placeholder}
              </div>
            </div>
          )}
        </Droppable>
      ))}
    </div>
  );
}