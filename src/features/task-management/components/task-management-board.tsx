// components/task-management-board.tsx
import { Droppable } from '@hello-pangea/dnd';
import TaskCard from './task-management-card';
import { Task } from '../schemas/task-management.schema';
import { ChevronRight } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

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
  isLoading?: boolean;
}

export default function TaskBoard({ columns, tasks, onTaskClick }: TaskBoardProps) {
  const [showScrollIndicator, setShowScrollIndicator] = useState(true);
  const [isScrolledToEnd, setIsScrolledToEnd] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const getTasksByStatus = (status: Task['status']) => {
    return tasks.filter(task => task.status === status);
  };

  // Separate visible columns (first 3) and cancelled column
  const visibleColumns = columns.filter(col => 
    col.status === 'todo' || col.status === 'in_progress' || col.status === 'completed'
  );
  const cancelledColumn = columns.find(col => col.status === 'cancelled');

  // Handle scroll events
  useEffect(() => {
    const handleScroll = () => {
      if (scrollContainerRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
        const isAtEnd = scrollLeft + clientWidth >= scrollWidth - 10; // 10px tolerance
        setIsScrolledToEnd(isAtEnd);
      }
    };

    const scrollContainer = scrollContainerRef.current;
    if (scrollContainer) {
      scrollContainer.addEventListener('scroll', handleScroll);
      handleScroll(); // Initial check
    }

    return () => {
      if (scrollContainer) {
        scrollContainer.removeEventListener('scroll', handleScroll);
      }
    };
  }, []);

  // Check if cancelled column has tasks to show indicator
  useEffect(() => {
    const cancelledTasks = getTasksByStatus('cancelled');
    setShowScrollIndicator(cancelledTasks.length > 0 && !isScrolledToEnd);
  }, [tasks, isScrolledToEnd]);

  const scrollToEnd = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        left: scrollContainerRef.current.scrollWidth,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="relative">
      {/* Custom styles for hiding scrollbar */}
      <style dangerouslySetInnerHTML={{
        __html: `
          .scrollbar-hide {
            scrollbar-width: none; /* Firefox */
            -ms-overflow-style: none; /* Internet Explorer 10+ */
          }
          .scrollbar-hide::-webkit-scrollbar {
            display: none; /* WebKit */
          }
        `
      }} />

      {/* Simple scroll arrow - always visible when cancelled column exists */}
      {cancelledColumn && !isScrolledToEnd && (
        <div className="absolute right-2 top-1/2 transform -translate-y-1/2 z-10">
          <button
            onClick={scrollToEnd}
            className="bg-gray-500 hover:bg-gray-600 text-white rounded-full p-2 shadow-lg transition-all duration-200 hover:shadow-xl"
            title={`View cancelled tasks ${cancelledColumn.count > 0 ? `(${cancelledColumn.count})` : '(0)'}`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Original scroll indicator with dots (keeping as backup) */}
      {showScrollIndicator && false && (
        <div className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10 group">
          <div className="flex items-center space-x-2">
            {/* Visual hint with dots */}
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-red-300 rounded-full animate-pulse"></div>
              <div className="w-2 h-2 bg-red-300 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-2 h-2 bg-red-300 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
            </div>
            
            {/* Scroll button */}
            <button
              onClick={scrollToEnd}
              className="bg-white shadow-lg rounded-full p-2 border hover:bg-gray-50 transition-all duration-200 hover:shadow-xl"
              title="Scroll to see cancelled tasks"
            >
              <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-red-600 transition-colors" />
            </button>
          </div>
          
          {/* Tooltip/Label */}
          <div className="absolute top-full mt-2 right-0 bg-black text-white text-xs px-2 py-1 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            Cancelled Tasks ({cancelledColumn?.count || 0})
          </div>
        </div>
      )}

      {/* Scrollable container */}
      <div 
        ref={scrollContainerRef}
        className="flex overflow-x-auto pb-4 scroll-smooth scrollbar-hide"
      >
        {/* Main visible columns */}
        <div className="flex min-w-full ">
          {visibleColumns.map((column) => (
            <div 
              key={column.id} 
              className="w-1/3 px-3 flex-shrink-0"
            >
              <Droppable droppableId={column.status}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`bg-white rounded-lg p-4 min-h-96 border-2 transition-colors ${
                      snapshot.isDraggingOver 
                        ? 'border-blue-300 bg-blue-50'
                        : 'border-gray-200'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-4">
                      <h2 className="font-semibold text-gray-700">
                        {column.title}
                      </h2>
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
            </div>
          ))}
        </div>

        {/* Cancelled column - hidden by default, visible on scroll */}
        {cancelledColumn && (
          <div className="w-80 min-w-80 px-3 flex-shrink-0">
            <Droppable droppableId={cancelledColumn.status}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`bg-white rounded-lg p-4 min-h-96 border-2 transition-colors ${
                    snapshot.isDraggingOver 
                      ? 'border-red-300 bg-red-50'
                      : 'border-red-200'
                  }`}
                >
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="font-semibold text-red-600">
                      {cancelledColumn.title}
                    </h2>
                    <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded-full">
                      {cancelledColumn.count}
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    {getTasksByStatus('cancelled').map((task, index) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        index={index}
                        onClick={onTaskClick}
                      />
                    ))}
                    {provided.placeholder}
                  </div>

                  {/* Empty state for cancelled column */}
                  {getTasksByStatus('cancelled').length === 0 && (
                    <div className="text-center py-8 text-gray-400">
                      <div className="text-2xl mb-2">🗑️</div>
                      <p className="text-sm">No cancelled tasks</p>
                    </div>
                  )}
                </div>
              )}
            </Droppable>
          </div>
        )}
      </div>

      {/* Gradient fade effect on the right when cancelled column is hidden */}
      {showScrollIndicator && (
        <div className="absolute right-0 top-0 bottom-4 w-12 bg-gradient-to-l from-gray-50 via-gray-50/80 to-transparent pointer-events-none" />
      )}
    </div>
  );
}