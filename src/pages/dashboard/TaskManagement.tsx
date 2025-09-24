import { AlertTriangle, CheckSquare, Clock } from 'lucide-react'
import { useState } from 'react'

export default function TaskManagement() {
  const [tasks, setTasks] = useState([
    {
      id: 1,
      title: 'Update client database',
      description: 'Review and update client contact information',
      priority: 'high',
      status: 'in_progress',
      dueDate: '2024-01-15',
      assignedTo: 'John Doe'
    },
    {
      id: 2,
      title: 'Process invoices',
      description: 'Generate and send monthly invoices to clients',
      priority: 'medium',
      status: 'todo',
      dueDate: '2024-01-16',
      assignedTo: 'Jane Smith'
    },
    {
      id: 3,
      title: 'Equipment maintenance',
      description: 'Perform routine maintenance on cleaning equipment',
      priority: 'low',
      status: 'completed',
      dueDate: '2024-01-14',
      assignedTo: 'Mike Johnson'
    }
  ])

  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium',
    status: 'todo',
    dueDate: '',
    assignedTo: ''
  })

  const [isOpen, setIsOpen] = useState(false)

  const handleCreateTask = () => {
    const task = {
      id: tasks.length + 1,
      ...newTask
    }
    setTasks([...tasks, task])
    setNewTask({
      title: '',
      description: '',
      priority: 'medium',
      status: 'todo',
      dueDate: '',
      assignedTo: ''
    })
    setIsOpen(false)
  }

  const handleStatusChange = (taskId: number, newStatus: string) => {
    setTasks(tasks.map((task) => (task.id === taskId ? { ...task, status: newStatus } : task)))
  }

  const handleDeleteTask = (taskId: number) => {
    setTasks(tasks.filter((task) => task.id !== taskId))
  }

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return { variant: 'destructive' as const, icon: AlertTriangle }
      case 'medium':
        return { variant: 'default' as const, icon: Clock }
      case 'low':
        return { variant: 'secondary' as const, icon: CheckSquare }
      default:
        return { variant: 'outline' as const, icon: Clock }
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return { variant: 'default' as const, color: 'text-green-600 bg-green-50' }
      case 'in_progress':
        return { variant: 'secondary' as const, color: 'text-blue-600 bg-blue-50' }
      case 'todo':
        return { variant: 'outline' as const, color: 'text-gray-600 bg-gray-50' }
      default:
        return { variant: 'outline' as const, color: 'text-gray-600 bg-gray-50' }
    }
  }

  const taskStats = {
    total: tasks.length,
    completed: tasks.filter((t) => t.status === 'completed').length,
    inProgress: tasks.filter((t) => t.status === 'in_progress').length,
    todo: tasks.filter((t) => t.status === 'todo').length
  }
 
  return (
    // <div className="min-h-screen bg-gradient-secondary/20">
    //   {/* Hero Section */}
    //   <div className="relative overflow-hidden bg-gradient-hero rounded-3xl mx-6 mb-8 shadow-hero">
    //     <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-transparent to-secondary/20" />
    //     <div className="relative p-8">
    //       <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
    //         <div className="flex items-center gap-4">
    //           <div className="w-14 h-14 bg-gradient-primary rounded-2xl flex items-center justify-center shadow-glow">
    //             <CheckSquare className="h-7 w-7 text-white" />
    //           </div>
    //           <div>
    //             <h1 className="text-3xl font-bold text-card-foreground">Task Management</h1>
    //             <p className="text-muted-foreground mt-1">Organize, assign, and track team tasks efficiently</p>
    //           </div>
    //         </div>

    //         <Dialog open={isOpen} onOpenChange={setIsOpen}>
    //           <DialogTrigger asChild>
    //             <Button className="bg-gradient-primary hover:opacity-90 transition-all hover-scale shadow-glow text-white">
    //               <Plus className="h-4 w-4 mr-2" />
    //               Create Task
    //             </Button>
    //           </DialogTrigger>
    //           <DialogContent className="sm:max-w-[425px]">
    //             <DialogHeader>
    //               <DialogTitle>Create New Task</DialogTitle>
    //             </DialogHeader>
    //             <div className="grid gap-4 py-4">
    //               <div className="grid gap-2">
    //                 <Label htmlFor="title">Title</Label>
    //                 <Input
    //                   id="title"
    //                   value={newTask.title}
    //                   onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
    //                   placeholder="Enter task title"
    //                 />
    //               </div>
    //               <div className="grid gap-2">
    //                 <Label htmlFor="description">Description</Label>
    //                 <Textarea
    //                   id="description"
    //                   value={newTask.description}
    //                   onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
    //                   placeholder="Enter task description"
    //                 />
    //               </div>
    //               <div className="grid grid-cols-2 gap-4">
    //                 <div className="grid gap-2">
    //                   <Label htmlFor="priority">Priority</Label>
    //                   <Select value={newTask.priority} onValueChange={(value) => setNewTask({ ...newTask, priority: value })}>
    //                     <SelectTrigger>
    //                       <SelectValue placeholder="Select priority" />
    //                     </SelectTrigger>
    //                     <SelectContent>
    //                       <SelectItem value="low">Low</SelectItem>
    //                       <SelectItem value="medium">Medium</SelectItem>
    //                       <SelectItem value="high">High</SelectItem>
    //                     </SelectContent>
    //                   </Select>
    //                 </div>
    //                 <div className="grid gap-2">
    //                   <Label htmlFor="dueDate">Due Date</Label>
    //                   <Input
    //                     id="dueDate"
    //                     type="date"
    //                     value={newTask.dueDate}
    //                     onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
    //                   />
    //                 </div>
    //               </div>
    //               <div className="grid gap-2">
    //                 <Label htmlFor="assignedTo">Assigned To</Label>
    //                 <Input
    //                   id="assignedTo"
    //                   value={newTask.assignedTo}
    //                   onChange={(e) => setNewTask({ ...newTask, assignedTo: e.target.value })}
    //                   placeholder="Enter assignee name"
    //                 />
    //               </div>
    //             </div>
    //             <Button onClick={handleCreateTask} className="w-full">
    //               Create Task
    //             </Button>
    //           </DialogContent>
    //         </Dialog>
    //       </div>
    //     </div>
    //   </div>

    //   <div className="animate-fade-in space-y-6 px-6">
    //     {/* Stats Cards */}
    //     <div className="grid gap-6 md:grid-cols-4">
    //       <Card className="glass-card hover:shadow-glow transition-all duration-300 border-border/50">
    //         <CardHeader className="pb-3">
    //           <CardTitle className="text-sm font-medium text-muted-foreground">Total Tasks</CardTitle>
    //         </CardHeader>
    //         <CardContent>
    //           <div className="text-2xl font-bold">{taskStats.total}</div>
    //         </CardContent>
    //       </Card>
    //       <Card className="glass-card hover:shadow-glow transition-all duration-300 border-border/50">
    //         <CardHeader className="pb-3">
    //           <CardTitle className="text-sm font-medium text-muted-foreground">Completed</CardTitle>
    //         </CardHeader>
    //         <CardContent>
    //           <div className="text-2xl font-bold text-green-600">{taskStats.completed}</div>
    //         </CardContent>
    //       </Card>
    //       <Card className="glass-card hover:shadow-glow transition-all duration-300 border-border/50">
    //         <CardHeader className="pb-3">
    //           <CardTitle className="text-sm font-medium text-muted-foreground">In Progress</CardTitle>
    //         </CardHeader>
    //         <CardContent>
    //           <div className="text-2xl font-bold text-blue-600">{taskStats.inProgress}</div>
    //         </CardContent>
    //       </Card>
    //       <Card className="glass-card hover:shadow-glow transition-all duration-300 border-border/50">
    //         <CardHeader className="pb-3">
    //           <CardTitle className="text-sm font-medium text-muted-foreground">To Do</CardTitle>
    //         </CardHeader>
    //         <CardContent>
    //           <div className="text-2xl font-bold text-gray-600">{taskStats.todo}</div>
    //         </CardContent>
    //       </Card>
    //     </div>

    //     {/* Tasks Grid */}
    //     <div className="grid gap-4">
    //       {tasks.map((task) => {
    //         const priorityBadge = getPriorityBadge(task.priority);
    //         const statusBadge = getStatusBadge(task.status);
    //         const PriorityIcon = priorityBadge.icon;

    //         return (
    //           <Card key={task.id} className="glass-card hover:shadow-glow transition-all duration-300 border-border/50 hover-scale">
    //             <CardHeader className="pb-4">
    //               <div className="flex items-center justify-between">
    //                 <div className="flex items-center space-x-3">
    //                   <CardTitle className="text-lg">{task.title}</CardTitle>
    //                   <Badge variant={priorityBadge.variant} className="flex items-center gap-1">
    //                     <PriorityIcon className="h-3 w-3" />
    //                     {task.priority}
    //                   </Badge>
    //                   <Badge className={statusBadge.color}>
    //                     {task.status.replace('_', ' ')}
    //                   </Badge>
    //                 </div>
    //                 <div className="flex items-center space-x-2">
    //                   <Select value={task.status} onValueChange={(value) => handleStatusChange(task.id, value)}>
    //                     <SelectTrigger className="w-32">
    //                       <SelectValue />
    //                     </SelectTrigger>
    //                     <SelectContent>
    //                       <SelectItem value="todo">To Do</SelectItem>
    //                       <SelectItem value="in_progress">In Progress</SelectItem>
    //                       <SelectItem value="completed">Completed</SelectItem>
    //                     </SelectContent>
    //                   </Select>
    //                   <Button variant="outline" size="sm" className="hover-scale">
    //                     <Edit className="h-4 w-4" />
    //                   </Button>
    //                   <Button variant="outline" size="sm" onClick={() => handleDeleteTask(task.id)} className="hover-scale hover:bg-destructive/10">
    //                     <Trash2 className="h-4 w-4" />
    //                   </Button>
    //                 </div>
    //               </div>
    //               <CardDescription className="text-base">{task.description}</CardDescription>
    //             </CardHeader>
    //             <CardContent>
    //               <div className="flex items-center justify-between text-sm">
    //                 <div className="flex items-center gap-4">
    //                   <div className="flex items-center gap-2 text-muted-foreground">
    //                     <User className="h-4 w-4" />
    //                     <span>{task.assignedTo}</span>
    //                   </div>
    //                   <div className="flex items-center gap-2 text-muted-foreground">
    //                     <Calendar className="h-4 w-4" />
    //                     <span>{task.dueDate}</span>
    //                   </div>
    //                 </div>
    //               </div>
    //             </CardContent>
    //           </Card>
    //         );
    //       })}
    //     </div>
    //   </div>
    // </div>

    <div className="flex-1 flex items-center justify-center min-h-[80vh] w-full">
      <div className="text-center p-8">
        <h2 className="text-4xl font-bold text-gray-800 mb-4">Coming Soon</h2>
        <p className="text-xl text-gray-600">We're working on something awesome!</p>
      </div>
    </div>
  )
}
