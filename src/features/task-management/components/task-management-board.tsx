// components/task-management-board.tsx
import { Button } from '@/components/ui/button'
import { Droppable } from '@hello-pangea/dnd'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Task } from '../schemas/task-management.schema'
import TaskCard from './task-management-card'

interface Column {
    id: string
    title: string
    status: Task['status']
    count: number
}

interface TaskBoardProps {
    columns: Column[]
    tasks: Task[]
    onTaskClick: (task: Task) => void
    isLoading?: boolean
}

export default function TaskBoard({ columns, tasks, onTaskClick }: TaskBoardProps) {
    const [showScrollIndicator, setShowScrollIndicator] = useState(true)
    const [isScrolledToEnd, setIsScrolledToEnd] = useState(false)
    const [isScrolledFromStart, setIsScrolledFromStart] = useState(false)
    const scrollContainerRef = useRef<HTMLDivElement>(null)
    const CARDS_PER_PAGE = 3
    const PLACEHOLDER_MIN_HEIGHT = 212 // px: approximate min height of a TaskCard to reserve space
    const [page, setPage] = useState(1)

    const getTasksByStatus = (status: Task['status']) => {
        return tasks.filter((task) => task.status === status)
    }

    // Compute total pages across rendered columns and clamp page when tasks change
    const computeTotalPages = () => {
        const statuses = columns.map((c) => c.status)
        const maxPages = statuses.reduce((max, status) => {
            const len = getTasksByStatus(status).length
            const pages = Math.max(1, Math.ceil(len / CARDS_PER_PAGE))
            return Math.max(max, pages)
        }, 1)
        return maxPages
    }

    useEffect(() => {
        const totalPages = computeTotalPages()
        setPage((prev) => Math.min(Math.max(1, prev), totalPages))
    }, [tasks, columns])

    const changePage = (delta: number) => {
        const totalPages = computeTotalPages()
        setPage((prev) => Math.min(Math.max(1, prev + delta), totalPages))
    }

    // Separate visible columns (first 3) and cancelled column
    const visibleColumns = columns.filter(
        (col) => col.status === 'todo' || col.status === 'in_progress' || col.status === 'completed'
    )
    const cancelledColumn = columns.find((col) => col.status === 'cancelled')

    // Handle scroll events
    useEffect(() => {
        const handleScroll = () => {
            if (scrollContainerRef.current) {
                const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current
                const isAtEnd = scrollLeft + clientWidth >= scrollWidth - 10 // 10px tolerance
                const isAtStart = scrollLeft <= 10 // 10px tolerance
                setIsScrolledToEnd(isAtEnd)
                setIsScrolledFromStart(!isAtStart)
            }
        }

        const scrollContainer = scrollContainerRef.current
        if (scrollContainer) {
            scrollContainer.addEventListener('scroll', handleScroll)
            handleScroll() // Initial check
        }

        return () => {
            if (scrollContainer) {
                scrollContainer.removeEventListener('scroll', handleScroll)
            }
        }
    }, [])

    // Check if cancelled column has tasks to show indicator
    useEffect(() => {
        const cancelledTasks = getTasksByStatus('cancelled')
        setShowScrollIndicator(cancelledTasks.length > 0 && !isScrolledToEnd)
    }, [tasks, isScrolledToEnd])

    const scrollToEnd = () => {
        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTo({
                left: scrollContainerRef.current.scrollWidth,
                behavior: 'smooth'
            })
        }
    }

    const scrollToStart = () => {
        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTo({
                left: 0,
                behavior: 'smooth'
            })
        }
    }

    return (
        <div className="relative">
            {/* Custom styles for hiding scrollbar */}
            <style
                dangerouslySetInnerHTML={{
                    __html: `
          .scrollbar-hide {
            scrollbar-width: none; /* Firefox */
            -ms-overflow-style: none; /* Internet Explorer 10+ */
          }
          .scrollbar-hide::-webkit-scrollbar {
            display: none; /* WebKit */
          }
        `
                }}
            />

            {/* Right scroll arrow - visible when cancelled column exists and not scrolled to end */}
            {cancelledColumn && !isScrolledToEnd && (
                <div className="absolute right-2 top-1/2 transform -translate-y-1/2 z-10 hidden lg:block">
                    <button
                        onClick={scrollToEnd}
                        className="bg-gray-500 hover:bg-gray-600 text-white rounded-full p-2 shadow-lg transition-all duration-200 hover:shadow-xl"
                        title={`View cancelled tasks ${cancelledColumn.count > 0 ? `(${cancelledColumn.count})` : '(0)'}`}
                    >
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Left scroll arrow - visible when scrolled away from start */}
            {isScrolledFromStart && (
                <div className="absolute left-2 top-1/2 transform -translate-y-1/2 z-10 hidden lg:block">
                    <button
                        onClick={scrollToStart}
                        className="bg-gray-500 hover:bg-gray-600 text-white rounded-full p-2 shadow-lg transition-all duration-200 hover:shadow-xl"
                        title="Back to main tasks"
                    >
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                </div>
            )}
            <div
                ref={scrollContainerRef}
                className="flex overflow-x-auto pb-4 scroll-smooth scrollbar-hide snap-x snap-mandatory lg:snap-none"
            >
                {/* Main visible columns */}
                {visibleColumns.map((column) => (
                    <div key={column.id} className="w-[84%] lg:w-1/3 px-3 flex-shrink-0 snap-start">
                        <Droppable droppableId={column.status}>
                            {(provided, snapshot) => (
                                <div
                                    ref={provided.innerRef}
                                    {...provided.droppableProps}
                                    className={`bg-white rounded-lg p-4 min-h-96 border-none transition-colors ${
                                        snapshot.isDraggingOver ? 'border-blue-300 bg-blue-50' : 'border-gray-200'
                                    }`}
                                >
                                    <div className="flex justify-between items-center mb-4">
                                        <div className="flex items-center gap-2">
                                            <div className="flex items-center border-[0.95px] border-[#D1D5DB] rounded-[3.81px]">
                                                <img
                                                    src="../../assets/images/to-do.svg"
                                                    alt=""
                                                    className="w-[18px] h-[18px]"
                                                />
                                            </div>
                                            <h2 className="font-semibold text-semibold text-[24px] text-[#000000]">
                                                {column.title}
                                            </h2>
                                        </div>
                                        <span className="bg-gray-200 text-gray-600 text-xs px-2 py-1 rounded-full">
                                            {column.count}
                                        </span>
                                    </div>

                                    {(() => {
                                        const allTasks = getTasksByStatus(column.status)
                                        const totalPages = computeTotalPages()
                                        const safePage = Math.min(Math.max(1, page), totalPages)
                                        const start = (safePage - 1) * CARDS_PER_PAGE
                                        const paginated = allTasks.slice(start, start + CARDS_PER_PAGE)
                                        const placeholders = Math.max(0, CARDS_PER_PAGE - paginated.length)
                                        return (
                                            <>
                                                <div className="space-y-2">
                                                    {paginated.map((task, index) => (
                                                        <TaskCard
                                                            key={task.id}
                                                            task={task}
                                                            index={start + index}
                                                            onClick={onTaskClick}
                                                        />
                                                    ))}
                                                    {Array.from({ length: placeholders }).map((_, i) => (
                                                        <div
                                                            key={`placeholder-${i}`}
                                                            className="rounded-[7.619px] border border-transparent"
                                                            style={{ minHeight: PLACEHOLDER_MIN_HEIGHT }}
                                                        />
                                                    ))}
                                                    {provided.placeholder}
                                                </div>
                                            </>
                                        )
                                    })()}
                                </div>
                            )}
                        </Droppable>
                    </div>
                ))}

                {/* Cancelled column - hidden by default, visible on scroll */}
                {cancelledColumn && (
                    <div className="w-full lg:w-1/3 px-3 flex-shrink-0 snap-start">
                        <Droppable droppableId={cancelledColumn.status}>
                            {(provided, snapshot) => (
                                <div
                                    ref={provided.innerRef}
                                    {...provided.droppableProps}
                                    className={`bg-white rounded-lg p-4 min-h-96 border-2 transition-colors ${
                                        snapshot.isDraggingOver ? 'border-red-300 bg-red-50' : 'border-red-200'
                                    }`}
                                >
                                    <div className="flex justify-between items-center mb-4">
                                        <div className="flex items-center gap-2">
                                            <div className="flex items-center border-[0.95px] border-[#D1D5DB] rounded-[3.81px]">
                                                <img
                                                    src="../../assets/images/to-do.svg"
                                                    alt=""
                                                    className="w-[18px] h-[18px]"
                                                />
                                            </div>
                                            <h2 className="font-semibold text-semibold text-[24px] text-red-600">
                                                {cancelledColumn.title}
                                            </h2>
                                        </div>
                                        <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded-full">
                                            {cancelledColumn.count}
                                        </span>
                                    </div>

                                    {(() => {
                                        const allTasks = getTasksByStatus('cancelled')
                                        const totalPages = computeTotalPages()
                                        const safePage = Math.min(Math.max(1, page), totalPages)
                                        const start = (safePage - 1) * CARDS_PER_PAGE
                                        const paginated = allTasks.slice(start, start + CARDS_PER_PAGE)
                                        const placeholders = Math.max(0, CARDS_PER_PAGE - paginated.length)
                                        return (
                                            <>
                                                <div className="space-y-2">
                                                    {paginated.map((task, index) => (
                                                        <TaskCard
                                                            key={task.id}
                                                            task={task}
                                                            index={start + index}
                                                            onClick={onTaskClick}
                                                        />
                                                    ))}
                                                    {Array.from({ length: placeholders }).map((_, i) => (
                                                        <div
                                                            key={`cancelled-placeholder-${i}`}
                                                            className="rounded-[7.619px] border border-transparent"
                                                            style={{ minHeight: PLACEHOLDER_MIN_HEIGHT }}
                                                        />
                                                    ))}
                                                    {provided.placeholder}
                                                </div>
                                            </>
                                        )
                                    })()}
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

            {/* Global pagination controls (bottom-right, below columns) */}
            {(() => {
                const totalPages = computeTotalPages()
                if (totalPages <= 1) return null
                const safePage = Math.min(Math.max(1, page), totalPages)
                return (
                    <div className="mt-4 flex justify-end">
                        <div className="flex items-center gap-2">
                            {/* First page */}
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-[28px] min-w-[32px] px-2 rounded-lg"
                                onClick={() => setPage(1)}
                                disabled={safePage === 1}
                            >
                                1
                            </Button>
                            {/* Prev */}
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-[28px] w-[28px] rounded-lg text-[#0051FE]"
                                onClick={() => changePage(-1)}
                                disabled={safePage === 1}
                                aria-label="Previous page"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                            {/* Current */}
                            <Button
                                variant="default"
                                size="sm"
                                className="h-[28px] min-w-[32px] px-2 rounded-lg"
                                disabled
                            >
                                {safePage}
                            </Button>
                            {/* Next */}
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-[28px] w-[28px] rounded-lg text-[#0051FE]"
                                onClick={() => changePage(1)}
                                disabled={safePage === totalPages}
                                aria-label="Next page"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                            {/* Last page */}
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-[28px] min-w-[32px] px-2 rounded-lg"
                                onClick={() => setPage(totalPages)}
                                disabled={safePage === totalPages}
                            >
                                {totalPages}
                            </Button>
                        </div>
                    </div>
                )
            })()}
        </div>
    )
}
