import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import heroImage from '@/assets/hero-dashboard.jpg';
import serviceProfessionalImage from '@/assets/service-professional.jpg';
import { 
  Calendar, 
  Users, 
  Briefcase, 
  BarChart3, 
  Zap, 
  Shield, 
  Clock, 
  CheckCircle, 
  Phone, 
  Star, 
  ArrowRight,
  Smartphone,
  Monitor,
  PlayCircle,
  CreditCard,
  Award,
  TrendingUp,
  MapPin,
  MessageSquare,
  Brain,
  Rocket,
  Target,
  Settings,
  Globe,
  Lightbulb,
  DollarSign,
  Hexagon
} from 'lucide-react';

const Index = () => {
  const [animatedStats, setAnimatedStats] = useState({
    users: 0,
    revenue: 0,
    rating: 0
  });

  useEffect(() => {
    const animateStats = () => {
      const duration = 2000;
      const steps = 60;
      const increment = duration / steps;

      let currentStep = 0;
      const timer = setInterval(() => {
        currentStep++;
        const progress = currentStep / steps;
        
        setAnimatedStats({
          users: Math.floor(50000 * progress),
          revenue: Math.floor(40 * progress),
          rating: parseFloat((4.8 * progress).toFixed(1))
        });

        if (currentStep >= steps) {
          clearInterval(timer);
        }
      }, increment);
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateStats();
          observer.unobserve(entry.target);
        }
      });
    });

    const statsElement = document.getElementById('stats-section');
    if (statsElement) {
      observer.observe(statsElement);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Navigation */}
      <nav className="bg-background/80 backdrop-blur-md border-b border-border/40 px-6 py-4 sticky top-0 z-50">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg md:rounded-xl flex items-center justify-center shadow-lg">
              <Hexagon className="h-4 w-4 md:h-6 md:w-6 text-white fill-current" />
            </div>
            <span className="text-base md:text-2xl font-bold text-foreground whitespace-nowrap">
              FieldTrek Pro
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <Link to="/features" className="text-foreground/80 hover:text-foreground transition-colors font-medium">
              Features
            </Link>
            <Link to="/pricing" className="text-foreground/80 hover:text-foreground transition-colors font-medium">
              Pricing
            </Link>
            <a href="#contact" className="text-foreground/80 hover:text-foreground transition-colors font-medium">
              Contact
            </a>
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            <Button variant="ghost" size="sm" asChild className="hover-scale text-sm md:text-base">
              <Link to="/auth">Log In</Link>
            </Button>
            <Button size="sm" asChild className="bg-blue-600 hover:bg-blue-700 transition-all hover-scale shadow-glow text-sm md:text-base px-3 md:px-4 text-white">
              <Link to="/auth">Start Trial</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-secondary/10" />
        
        {/* Trust indicators */}
        <div className="container mx-auto px-6 pt-8 relative">
          <div className="text-center mb-4">
            <div className="inline-flex items-center gap-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                <span>SOC 2 Compliant</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4" />
                <span>99.9% Uptime</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span>50,000+ Service Pros</span>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-6 py-6 relative">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left column - Content */}
            <div className="space-y-6 animate-fade-in max-w-2xl">
              <Badge className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 text-sm font-semibold">
                <Rocket className="h-4 w-4" />
                #1 AI-Powered Field Service Platform
              </Badge>
              
              <div className="space-y-3">
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.1] tracking-tight">
                  <div className="text-foreground mb-1">Turn Your</div>
                  <div className="text-foreground mb-1">
                    Service Business
                  </div>
                  <div className="text-foreground mb-1">Into a</div>
                  <div className="text-foreground text-2xl sm:text-3xl md:text-4xl font-normal">
                    Profit Machine
                  </div>
                </h1>
              </div>
              
              <p className="text-xl text-muted-foreground leading-relaxed max-w-xl">
                Stop losing money on inefficient routes, missed appointments, and manual paperwork. FieldTrek Pro helps you quote, schedule, invoice, and get paid—all in one place with AI-powered automation.
              </p>

              {/* Key benefits for service business owners */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 hover:shadow-lg transition-all">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                      <DollarSign className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-green-800">40% Revenue Boost</h3>
                      <p className="text-sm text-green-700">Average increase in first 3 months</p>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:shadow-lg transition-all">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                      <Clock className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-blue-800">20 Hours/Week Saved</h3>
                      <p className="text-sm text-blue-700">Automated scheduling & routing</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  size="lg" 
                  className="px-10 py-6 text-lg bg-blue-600 hover:bg-blue-700 transition-all hover-scale shadow-glow group text-white" 
                  asChild
                >
                  <Link to="/auth">
                    Start Free 14-Day Trial
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="px-4 py-4 text-sm border-2 hover-scale group"
                >
                  <PlayCircle className="mr-2 h-4 w-4 group-hover:scale-110 transition-transform" />
                  Watch 3-Min Demo
                </Button>
              </div>

              <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  <span>No credit card required</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  <span>Setup in 15 minutes</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  <span>24/7 support included</span>
                </div>
              </div>
            </div>
            
            {/* Right column - Hero image and dashboard preview */}
            <div className="relative animate-fade-in">
              <div className="absolute -inset-6 bg-gradient-primary rounded-3xl blur-2xl opacity-20" />
              
              {/* Phone mockup above laptop */}
              <div className="relative mb-8 flex justify-center">
                <div className="w-72 h-[580px] bg-gray-900 rounded-[2.5rem] p-2 shadow-2xl">
                  <div className="w-full h-full bg-background rounded-[2rem] overflow-hidden">
                    {/* Phone screen content */}
                    <div className="bg-gradient-to-br from-blue-600 to-blue-700 px-4 py-6 text-white">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <p className="text-sm opacity-90">Good morning, Mike</p>
                          <p className="text-lg font-semibold">FieldTrek Pro</p>
                        </div>
                        <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
                          <Hexagon className="h-4 w-4 text-white fill-current" />
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3 mb-4">
                        <div className="bg-white/10 rounded-lg p-3">
                          <p className="text-xs opacity-80">Today's Revenue</p>
                          <p className="text-xl font-bold">$3,240</p>
                        </div>
                        <div className="bg-white/10 rounded-lg p-3">
                          <p className="text-xs opacity-80">Jobs Completed</p>
                          <p className="text-xl font-bold">12</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-sm">Today's Schedule</h3>
                        <span className="text-xs text-muted-foreground">8 jobs</span>
                      </div>
                      
                      {/* Job cards */}
                      <div className="space-y-2">
                        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="text-xs font-medium text-green-800">Completed</span>
                          </div>
                          <p className="text-sm font-medium">HVAC Repair - Smith Home</p>
                          <p className="text-xs text-muted-foreground">2:30 PM • $450</p>
                        </div>
                        
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            <span className="text-xs font-medium text-blue-800">In Progress</span>
                          </div>
                          <p className="text-sm font-medium">Plumbing Fix - Johnson Apt</p>
                          <p className="text-xs text-muted-foreground">4:15 PM • $280</p>
                        </div>
                        
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                            <span className="text-xs font-medium text-yellow-800">Scheduled</span>
                          </div>
                          <p className="text-sm font-medium">Electrical - Davis Office</p>
                          <p className="text-xs text-muted-foreground">6:00 PM • $620</p>
                        </div>
                      </div>
                      
                      <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg p-3 mt-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-muted-foreground">Weekly Goal</p>
                            <p className="text-lg font-bold text-primary">$12,500</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">Progress</p>
                            <p className="text-sm font-semibold text-green-600">82%</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Main dashboard image */}
              <div className="relative bg-background/95 backdrop-blur-sm rounded-2xl shadow-2xl p-2 border border-border/50">
                <img 
                  src={heroImage} 
                  alt="FieldTrek Pro Dashboard"
                  className="w-full h-auto rounded-xl shadow-lg"
                />
              </div>

              {/* Floating cards for additional context */}
              <div className="absolute -bottom-4 -left-4 bg-background/90 backdrop-blur-sm rounded-xl shadow-lg p-4 border border-border/50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                    <TrendingUp className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Today's Revenue</p>
                    <p className="text-lg font-bold text-green-600">$2,840</p>
                  </div>
                </div>
              </div>

              <div className="absolute -top-4 -right-4 bg-background/90 backdrop-blur-sm rounded-xl shadow-lg p-4 border border-border/50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                    <Clock className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Time Saved</p>
                    <p className="text-lg font-bold text-blue-600">4.2 hrs</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Service professional image section */}
        <div className="container mx-auto px-6 pb-12 relative">
          <div className="bg-gradient-to-r from-primary/5 to-secondary/5 rounded-3xl p-8 md:p-12">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold mb-6 text-foreground">
                  Built by Service Pros, for Service Pros
                </h2>
                <p className="text-lg text-muted-foreground mb-6">
                  We understand the unique challenges of running a service business. That's why FieldTrek Pro is designed specifically for HVAC, plumbing, electrical, and home service professionals who want to scale without the chaos.
                </p>
                <div className="space-y-4">
                  {[
                    { icon: Brain, text: "Quote & schedule with AI optimization" },
                    { icon: MapPin, text: "Route optimization saves time & fuel" },
                    { icon: Smartphone, text: "Mobile invoicing for instant payments" },
                    { icon: CreditCard, text: "Get paid faster with automated billing" }
                  ].map((feature, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                        <feature.icon className="h-4 w-4 text-primary" />
                      </div>
                      <span className="text-foreground font-medium">{feature.text}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="relative">
                <img 
                  src={serviceProfessionalImage} 
                  alt="Professional service technician"
                  className="w-full h-auto rounded-2xl shadow-lg"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-2xl" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-primary/5" id="stats-section">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-8 text-center">
            <div className="space-y-2">
              <div className="text-5xl font-bold text-primary">
                {animatedStats.users.toLocaleString()}+
              </div>
              <div className="text-muted-foreground">Service professionals trust us</div>
            </div>
            <div className="space-y-2">
              <div className="text-5xl font-bold text-primary">
                {animatedStats.revenue}%
              </div>
              <div className="text-muted-foreground">Average revenue increase</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-14">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <Badge className="mb-4">Features</Badge>
            <h2 className="text-5xl font-bold mb-6">
              Everything you need to{' '}
              <span className="text-foreground">
                scale your business
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Powerful automation and AI tools designed specifically for modern field service professionals
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Brain,
                title: "Complete Business Flow",
                description: "Quote, schedule, invoice, and get paid—all in one AI-powered platform",
                color: "text-purple-600",
                bg: "bg-purple-50",
                border: "border-purple-200"
              },
              {
                icon: Target,
                title: "Smart Routing & Scheduling",
                description: "AI optimizes routes and schedules while you focus on quotes and invoicing",
                color: "text-blue-600",
                bg: "bg-blue-50",
                border: "border-blue-200"
              },
              {
                icon: MessageSquare,
                title: "Customer Portal",
                description: "Self-service portal for bookings, payments, and real-time updates",
                color: "text-green-600",
                bg: "bg-green-50",
                border: "border-green-200"
              },
              {
                icon: BarChart3,
                title: "Advanced Analytics",
                description: "Deep insights into performance, revenue, and growth opportunities",
                color: "text-orange-600",
                bg: "bg-orange-50",
                border: "border-orange-200"
              },
              {
                icon: CreditCard,
                title: "Quote to Payment",
                description: "Send quotes, schedule jobs, invoice automatically, and get paid faster",
                color: "text-pink-600",
                bg: "bg-pink-50",
                border: "border-pink-200"
              },
              {
                icon: MapPin,
                title: "Real-time Tracking",
                description: "Live GPS tracking and job updates for customers and managers",
                color: "text-indigo-600",
                bg: "bg-indigo-50",
                border: "border-indigo-200"
              }
            ].map((feature, index) => (
              <Card key={index} className={`${feature.bg} ${feature.border} hover:shadow-lg transition-all hover-scale`}>
                <CardHeader>
                  <div className={`w-12 h-12 rounded-lg bg-white flex items-center justify-center mb-4`}>
                    <feature.icon className={`h-6 w-6 ${feature.color}`} />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Section */}
      <section className="py-14 bg-muted/20">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <Badge className="mb-4">Comparison</Badge>
            <h2 className="text-5xl font-bold mb-6">
              Why choose{' '}
              <span className="text-foreground">
                FieldTrek Pro?
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Advanced AI automation and remote-first design that legacy platforms can't match
            </p>
          </div>

          <div className="max-w-5xl mx-auto">
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Housecall Pro */}
              <Card className="bg-background border-2">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                      <Users className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl text-foreground">Housecall Pro</CardTitle>
                      <Badge variant="secondary">Traditional</Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    'Basic scheduling',
                    'Manual routing',
                    'Limited automation',
                    'Basic reporting',
                    'Standard invoicing',
                    'Generic customer portal'
                  ].map((feature, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-muted-foreground" />
                      <span className="text-muted-foreground">{feature}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* FieldTrek Pro */}
              <div 
                className="fieldtrek-card shadow-lg relative overflow-hidden border rounded-lg"
                style={{
                  backgroundColor: '#2563eb !important',
                  color: 'white !important',
                  background: '#2563eb !important',
                  backgroundImage: 'none !important',
                  borderColor: '#2563eb !important'
                }}
                ref={(el) => {
                  if (el) {
                    el.style.setProperty('background-color', '#2563eb', 'important');
                    el.style.setProperty('color', 'white', 'important');
                  }
                }}
              >
                <div className="relative flex flex-col space-y-1.5 p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center shadow-lg">
                      <Hexagon className="h-6 w-6 text-white fill-current" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold leading-none tracking-tight" style={{color: 'white !important'}}>FieldTrek Pro</h3>
                      <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold mt-2" style={{backgroundColor: 'rgba(255, 255, 255, 0.3) !important', color: 'white !important', borderColor: 'rgba(255, 255, 255, 0.3) !important'}}>AI-Powered</div>
                    </div>
                  </div>
                </div>
                <div className="relative p-6 pt-0 space-y-4">
                  {[
                    'Quote, schedule, invoice & get paid—all in one place',
                    'AI-powered routing & scheduling optimization',
                    'Automated invoicing with payment processing',
                    'Real-time job tracking & customer updates',
                    'Professional quotes that convert faster',
                    'Complete business workflow automation'
                  ].map((feature, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5" style={{color: 'white !important'}} />
                      <span className="font-medium" style={{color: 'white !important'}}>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Jobber */}
              <Card className="bg-background border-2">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                      <Calendar className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl text-foreground">Jobber</CardTitle>
                      <Badge variant="secondary">Basic</Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    'Simple job management',
                    'Basic customer features',
                    'Limited integrations',
                    'Standard reporting',
                    'Basic mobile app',
                    'No AI features'
                  ].map((feature, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-muted-foreground" />
                      <span className="text-muted-foreground">{feature}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
            
            <div className="text-center mt-12">
              <Button 
                size="lg" 
                className="px-12 py-6 text-lg text-white shadow-glow group"
                style={{
                  backgroundColor: '#2563eb !important',
                  borderColor: '#2563eb !important'
                }}
                asChild
              >
                <Link 
                  to="/auth"
                  style={{
                    backgroundColor: '#2563eb !important',
                    color: 'white !important'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#2563eb';
                    e.currentTarget.style.color = 'white';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#2563eb';
                    e.currentTarget.style.color = 'white';
                  }}
                >
                  Try FieldTrek Pro - Free for 14 Days
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Who We Are Section */}
      <section className="py-14 bg-gradient-to-br from-muted/30 to-background">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <Badge className="mb-4">Who We Are</Badge>
            <h2 className="text-5xl font-bold mb-6">
              Built for the{' '}
              <span className="text-foreground">
                Modern Service Pro
              </span>
            </h2>
          </div>

          <div className="max-w-4xl mx-auto space-y-16">
            {/* Mission Statement */}
            <div className="text-center">
              <h3 className="text-3xl font-bold mb-6 text-foreground">Our Mission</h3>
              <p className="text-xl text-muted-foreground leading-relaxed">
                FieldTrek Pro helps modern field service professionals run lean, remote-first businesses by automating everything from quoting to payment collection — all from one powerful platform where you quote, schedule, invoice, and get paid seamlessly.
              </p>
            </div>

            {/* Our Story */}
            <div className="text-center">
              <h3 className="text-3xl font-bold mb-6 text-foreground">Our Story</h3>
              <p className="text-xl text-muted-foreground leading-relaxed">
                We built FieldTrek Pro for a new generation of contractors who were tired of bloated, outdated software. Today's operators want efficiency, automation, and freedom — not endless paperwork and micromanagement. We're here to give them the tools to scale like CEOs, not just survive as techs.
              </p>
            </div>

            {/* What Is Your Platform */}
            <div className="bg-gradient-to-r from-primary/5 to-secondary/5 rounded-3xl p-8 md:p-12">
              <div className="text-center mb-12">
                <h3 className="text-3xl font-bold mb-6 text-foreground">What Is Your Platform?</h3>
                <p className="text-xl text-muted-foreground leading-relaxed mb-8">
                  In FieldTrek Pro, your platform is your remote control center — where everything in your business works in sync.
                </p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {[
                  {
                    icon: Calendar,
                    title: "Scheduled & optimized jobs",
                    description: "AI-powered scheduling that maximizes efficiency"
                  },
                  {
                    icon: Users,
                    title: "A clean client CRM",
                    description: "Manage relationships and track customer history"
                  },
                  {
                    icon: Target,
                    title: "Technician + VA task systems",
                    description: "Seamless task management for your entire team"
                  },
                  {
                    icon: BarChart3,
                    title: "Real-time business metrics",
                    description: "Live dashboards with actionable insights"
                  },
                  {
                    icon: Zap,
                    title: "Automations that run your operations",
                    description: "Set it once, let it work for you forever"
                  },
                  {
                    icon: Settings,
                    title: "Integrated workflows",
                    description: "Everything connects for seamless operations"
                  }
                ].map((feature, index) => (
                  <Card key={index} className="bg-background/50 backdrop-blur-sm border-border/50 hover:shadow-lg transition-all hover-scale">
                    <CardContent className="p-6 text-center">
                      <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
                        <feature.icon className="h-6 w-6 text-primary" />
                      </div>
                      <h4 className="font-semibold mb-2">{feature.title}</h4>
                      <p className="text-sm text-muted-foreground">{feature.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="text-center">
                <div className="inline-flex items-center gap-3 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-6 py-3 rounded-full shadow-lg">
                  <Hexagon className="h-5 w-5 fill-current" />
                  <span className="font-semibold">Your platform is where your business runs itself — so you can focus on growth, not chaos.</span>
                </div>
              </div>
            </div>

            {/* Core Values */}
            <div className="text-center">
              <h3 className="text-3xl font-bold mb-12 text-foreground">Our Core Values</h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                {[
                  {
                    icon: Settings,
                    title: "Automation-First",
                    description: "Systems should handle the busy work",
                    color: "text-blue-600",
                    bg: "bg-blue-50",
                    border: "border-blue-200"
                  },
                  {
                    icon: Globe,
                    title: "Freedom-Based",
                    description: "Run your business from anywhere",
                    color: "text-green-600",
                    bg: "bg-green-50",
                    border: "border-green-200"
                  },
                  {
                    icon: Lightbulb,
                    title: "Smarter, Not Harder",
                    description: "Designed to help you scale sustainably",
                    color: "text-purple-600",
                    bg: "bg-purple-50",
                    border: "border-purple-200"
                  },
                  {
                    icon: DollarSign,
                    title: "Profit-Driven",
                    description: "Tools built to increase take-home, not just revenue",
                    color: "text-orange-600",
                    bg: "bg-orange-50",
                    border: "border-orange-200"
                  }
                ].map((value, index) => (
                  <Card key={index} className={`${value.bg} ${value.border} hover:shadow-lg transition-all hover-scale text-center`}>
                    <CardContent className="p-6">
                      <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 mx-auto shadow-md">
                        <value.icon className={`h-8 w-8 ${value.color}`} />
                      </div>
                      <h4 className="text-lg font-bold mb-2">{value.title}</h4>
                      <p className="text-sm text-muted-foreground">{value.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* Final CTA */}
      <section className="py-14 bg-gradient-primary text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-transparent" />
        <div className="container mx-auto px-6 text-center relative">
          <Badge className="mb-6 bg-white/20 text-white">Ready to scale?</Badge>
          <h2 className="text-5xl font-bold mb-6">
            Transform your field service business today
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto text-white/90">
            Join thousands of service professionals who've increased revenue by 40% with AI-powered automation
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button 
              size="lg" 
              className="px-12 py-6 text-lg bg-white text-primary hover:bg-white/90 transition-all hover-scale shadow-glow group" 
              asChild
            >
              <Link to="/auth">
                Start Free Trial
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="px-8 py-6 text-lg border-white text-white hover:bg-white hover:text-primary transition-all hover-scale"
            >
              <Phone className="mr-2 h-5 w-5" />
              Call 1-888-TREK-PRO
            </Button>
          </div>
          
          <div className="flex flex-wrap justify-center gap-8 text-sm text-white/75">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              <span>14-day free trial</span>
            </div>
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span>24/7 support included</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 bg-background border-t border-border">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center shadow-lg">
                  <Hexagon className="h-5 w-5 text-white fill-current" />
                </div>
                <span className="text-xl font-bold text-foreground">
                  FieldTrek Pro
                </span>
              </div>
              <p className="text-muted-foreground text-sm">
                AI-powered field service management for the modern professional.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <div className="space-y-2 text-sm">
                <Link to="/features" className="text-muted-foreground hover:text-foreground block">Features</Link>
                <Link to="/pricing" className="text-muted-foreground hover:text-foreground block">Pricing</Link>
                <a href="#" className="text-muted-foreground hover:text-foreground block">Integrations</a>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <div className="space-y-2 text-sm">
                <a href="#" className="text-muted-foreground hover:text-foreground block">About</a>
                <a href="#" className="text-muted-foreground hover:text-foreground block">Contact</a>
                <a href="#" className="text-muted-foreground hover:text-foreground block">Support</a>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Trust & Security</h4>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <Shield className="h-4 w-4" />
                <span>SOC 2 Compliant</span>
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
                <Award className="h-4 w-4" />
                <span>Industry Leading</span>
              </div>
            </div>
          </div>
          
          <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2024 FieldTrek Pro. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
