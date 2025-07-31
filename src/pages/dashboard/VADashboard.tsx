import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckSquare, Clock, AlertCircle, Plus } from "lucide-react";

export default function VADashboard() {
  const stats = [
    {
      title: "Active Tasks",
      value: "12",
      icon: CheckSquare,
      color: "bg-blue-500",
    },
    {
      title: "Pending Review",
      value: "3",
      icon: Clock,
      color: "bg-yellow-500",
    },
    {
      title: "Overdue",
      value: "1",
      icon: AlertCircle,
      color: "bg-red-500",
    },
  ];

  const recentTasks = [
    {
      id: 1,
      title: "Update client database",
      priority: "high",
      dueDate: "2024-01-15",
      status: "in_progress",
    },
    {
      id: 2,
      title: "Process invoices",
      priority: "medium",
      dueDate: "2024-01-16",
      status: "todo",
    },
    {
      id: 3,
      title: "Schedule appointments",
      priority: "low",
      dueDate: "2024-01-17",
      status: "completed",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-700 p-8 text-white shadow-xl-custom">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative z-10 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">
              VA Dashboard 🎯
            </h1>
            <p className="text-white/90 text-lg">
              Manage tasks and support operations efficiently
            </p>
          </div>
          <Button 
            className="bg-white/20 backdrop-blur-sm border border-white/30 hover:bg-white/30 text-white transition-all duration-300 hover:scale-105"
            size="lg"
          >
            <Plus className="h-5 w-5 mr-2" />
            New Task
          </Button>
        </div>
        <div className="absolute -top-4 -right-4 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
        <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-white/10 rounded-full blur-lg"></div>
      </div>

      {/* Enhanced Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat, index) => (
          <Card key={stat.title} className="card-hover group relative overflow-hidden border-0 shadow-card">
            <div className={`absolute inset-0 ${
              index === 0 ? 'bg-gradient-to-br from-blue-400 to-blue-600' :
              index === 1 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600' :
              'bg-gradient-to-br from-red-400 to-red-600'
            } opacity-10`}></div>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
              <div className={`p-2 rounded-lg ${
                index === 0 ? 'bg-gradient-to-br from-blue-400 to-blue-600' :
                index === 1 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600' :
                'bg-gradient-to-br from-red-400 to-red-600'
              }`}>
                <stat.icon className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold text-foreground mb-1 animate-scale-pulse">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                {index === 0 ? 'Tasks in progress' : index === 1 ? 'Awaiting approval' : 'Need attention'}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Enhanced Cards Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="card-hover border-0 shadow-card overflow-hidden">
          <div className="absolute inset-0 bg-gradient-card opacity-30"></div>
          <CardHeader className="relative z-10 bg-gradient-accent rounded-t-lg">
            <CardTitle className="flex items-center gap-2">
              <div className="p-2 bg-blue-500 rounded-lg">
                <CheckSquare className="h-5 w-5 text-white" />
              </div>
              Recent Tasks
            </CardTitle>
            <CardDescription>Your latest assignments and progress</CardDescription>
          </CardHeader>
          <CardContent className="relative z-10 p-6">
            <div className="space-y-4">
              {recentTasks.map((task, index) => (
                <div 
                  key={task.id} 
                  className="flex items-center justify-between p-4 border rounded-xl hover:shadow-card transition-all duration-200 hover:border-primary/20 group"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform ${
                      task.status === 'completed' ? 'bg-gradient-to-br from-green-400 to-green-600' :
                      task.status === 'in_progress' ? 'bg-gradient-to-br from-blue-400 to-blue-600' :
                      'bg-gradient-to-br from-gray-400 to-gray-600'
                    }`}>
                      <CheckSquare className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground">{task.title}</h3>
                      <p className="text-sm text-muted-foreground">Due: {task.dueDate}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge 
                      variant={task.priority === 'high' ? 'destructive' : task.priority === 'medium' ? 'default' : 'secondary'}
                      className="capitalize"
                    >
                      {task.priority}
                    </Badge>
                    <Badge 
                      variant={task.status === 'completed' ? 'default' : 'outline'}
                      className={`capitalize ${
                        task.status === 'completed' ? 'status-success' :
                        task.status === 'in_progress' ? 'status-info' :
                        'status-warning'
                      }`}
                    >
                      {task.status.replace('_', ' ')}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover border-0 shadow-card overflow-hidden">
          <div className="absolute inset-0 bg-gradient-card opacity-30"></div>
          <CardHeader className="relative z-10 bg-gradient-accent rounded-t-lg">
            <CardTitle className="flex items-center gap-2">
              <div className="p-2 bg-purple-500 rounded-lg">
                <Clock className="h-5 w-5 text-white" />
              </div>
              Quick Actions
            </CardTitle>
            <CardDescription>Common tasks and shortcuts</CardDescription>
          </CardHeader>
          <CardContent className="relative z-10 p-6">
            <div className="space-y-3">
              <Button 
                variant="outline" 
                className="w-full justify-start h-auto p-4 hover:shadow-card transition-all duration-200 hover:scale-105 border-0 shadow-sm bg-gradient-to-r from-green-50 to-green-100 hover:from-green-100 hover:to-green-200"
              >
                <div className="p-2 bg-green-500 rounded-lg mr-3">
                  <CheckSquare className="h-4 w-4 text-white" />
                </div>
                <div className="text-left">
                  <div className="font-medium">Create New Task</div>
                  <div className="text-sm text-muted-foreground">Add a new task to your workflow</div>
                </div>
              </Button>
              
              <Button 
                variant="outline" 
                className="w-full justify-start h-auto p-4 hover:shadow-card transition-all duration-200 hover:scale-105 border-0 shadow-sm bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200"
              >
                <div className="p-2 bg-blue-500 rounded-lg mr-3">
                  <Clock className="h-4 w-4 text-white" />
                </div>
                <div className="text-left">
                  <div className="font-medium">View All Tasks</div>
                  <div className="text-sm text-muted-foreground">See your complete task list</div>
                </div>
              </Button>
              
              <Button 
                variant="outline" 
                className="w-full justify-start h-auto p-4 hover:shadow-card transition-all duration-200 hover:scale-105 border-0 shadow-sm bg-gradient-to-r from-orange-50 to-orange-100 hover:from-orange-100 hover:to-orange-200"
              >
                <div className="p-2 bg-orange-500 rounded-lg mr-3">
                  <AlertCircle className="h-4 w-4 text-white" />
                </div>
                <div className="text-left">
                  <div className="font-medium">Report Issue</div>
                  <div className="text-sm text-muted-foreground">Get help with any problems</div>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}