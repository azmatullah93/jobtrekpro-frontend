import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
  MapPin,
  CreditCard,
  FileText,
  Smartphone,
  Globe,
  Database,
  Bell,
  Settings
} from 'lucide-react';

const Features = () => {
  const coreFeatures = [
    {
      icon: Calendar,
      title: "Smart Scheduling",
      description: "AI-powered scheduling that automatically optimizes routes and maximizes your daily productivity.",
      features: ["Drag-and-drop calendar", "Automated route optimization", "Real-time schedule updates", "Customer notifications"]
    },
    {
      icon: Users,
      title: "Client Management",
      description: "Comprehensive CRM system to manage all your customer relationships and service history.",
      features: ["Customer profiles", "Service history tracking", "Communication logs", "Automated follow-ups"]
    },
    {
      icon: MapPin,
      title: "GPS Routing",
      description: "Intelligent routing system that finds the fastest, most fuel-efficient routes between jobs.",
      features: ["Real-time traffic updates", "Fuel cost optimization", "Turn-by-turn navigation", "Location tracking"]
    },
    {
      icon: FileText,
      title: "Digital Invoicing",
      description: "Create, send, and track professional invoices with automated payment reminders.",
      features: ["Custom invoice templates", "Online payment processing", "Automatic reminders", "Payment tracking"]
    },
    {
      icon: CreditCard,
      title: "Payment Processing",
      description: "Accept payments anywhere with integrated credit card processing and digital receipts.",
      features: ["Mobile payments", "Multiple payment methods", "Instant receipts", "Payment analytics"]
    },
    {
      icon: BarChart3,
      title: "Business Analytics",
      description: "Comprehensive reporting and analytics to track your business performance and growth.",
      features: ["Revenue tracking", "Performance metrics", "Custom reports", "Trend analysis"]
    }
  ];

  const additionalFeatures = [
    {
      icon: Smartphone,
      title: "Mobile App",
      description: "Full-featured mobile app for iOS and Android to manage your business on the go."
    },
    {
      icon: Globe,
      title: "Customer Portal",
      description: "Self-service portal where customers can book services, view estimates, and make payments."
    },
    {
      icon: Database,
      title: "Cloud Storage",
      description: "Secure cloud storage for all your business data with automatic backups and sync."
    },
    {
      icon: Bell,
      title: "Smart Notifications",
      description: "Automated notifications for appointments, payments, and important business updates."
    },
    {
      icon: Shield,
      title: "Enterprise Security",
      description: "Bank-level security with encrypted data transmission and secure cloud storage."
    },
    {
      icon: Settings,
      title: "Custom Workflows",
      description: "Customize workflows and automation rules to match your unique business processes."
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-sm border-b border-border/30 px-6 py-4 sticky top-0 z-50">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center shadow-glow">
              <Briefcase className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">FieldTrek Pro</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <Link to="/" className="story-link text-muted-foreground hover:text-primary transition-colors">Home</Link>
            <a href="#features" className="story-link text-muted-foreground hover:text-primary transition-colors">Features</a>
            <Link to="/pricing" className="story-link text-muted-foreground hover:text-primary transition-colors">Pricing</Link>
            <a href="#contact" className="story-link text-muted-foreground hover:text-primary transition-colors">Contact</a>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild className="hover-scale">
              <Link to="/auth">Log In</Link>
            </Button>
            <Button asChild className="bg-blue-600 text-white shadow-glow">
              <Link to="/auth">Start Free Trial</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-hero py-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-secondary/10" />
        <div className="container mx-auto px-6 text-center relative">
          <div className="animate-fade-in">
            <div className="inline-block px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-6 hover-scale">
              Comprehensive Feature Set
            </div>
            <h1 className="text-5xl lg:text-6xl font-bold text-foreground leading-tight mb-8">
              Everything You Need to Run Your Field Service Business
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto mb-8">
              FieldTrek Pro provides all the tools and features you need to streamline operations, 
              delight customers, and grow your field service business.
            </p>
            <Button size="lg" className="px-8 py-6 text-lg bg-blue-600 text-white shadow-glow" asChild>
              <Link to="/auth">Start Free Trial</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Core Features Section */}
      <section className="py-12 bg-gradient-secondary/30" id="features">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16 animate-fade-in">
            <h2 className="text-4xl font-bold mb-6">
              Core Features That Drive Results
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Our comprehensive suite of tools is designed specifically for field service businesses 
              to help you work smarter, not harder.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {coreFeatures.map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <Card key={index} className="glass-card hover:shadow-glow transition-all duration-300 border-border/50 hover-scale animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                  <CardHeader className="pb-4">
                    <div className="w-16 h-16 bg-primary rounded-xl flex items-center justify-center mb-4 shadow-glow">
                      <IconComponent className="h-8 w-8 text-primary-foreground" />
                    </div>
                    <CardTitle className="text-xl font-semibold">
                      {feature.title}
                    </CardTitle>
                    <CardDescription className="text-muted-foreground text-base">
                      {feature.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {feature.features.map((item, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                          <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Additional Features Grid */}
      <section className="py-12 bg-background">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16 animate-fade-in">
            <h2 className="text-4xl font-bold mb-6">
              Advanced Features for Growing Businesses
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Take your business to the next level with our advanced features designed 
              for scaling field service operations.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {additionalFeatures.map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <Card key={index} className="glass-card hover:shadow-glow transition-all duration-300 border-border/50 hover-scale animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                  <CardContent className="p-8">
                    <div className="w-16 h-16 bg-primary/10 border border-primary/20 rounded-xl flex items-center justify-center mb-6">
                      <IconComponent className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold mb-4">{feature.title}</h3>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-12 bg-gradient-secondary/30">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="animate-fade-in">
              <h2 className="text-4xl font-bold mb-8">
                Why Choose FieldTrek Pro?
              </h2>
              <div className="space-y-6">
                <div className="flex items-start gap-4 hover-scale transition-transform">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Increase Revenue by 40%</h3>
                    <p className="text-muted-foreground">Our users see an average 40% increase in revenue within the first 6 months of using FieldTrek Pro.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4 hover-scale transition-transform">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <Clock className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Save 2+ Hours Daily</h3>
                    <p className="text-muted-foreground">Automate administrative tasks and spend more time on what matters - serving your customers.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4 hover-scale transition-transform">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <Star className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Improve Customer Satisfaction</h3>
                    <p className="text-muted-foreground">Better communication and service delivery leads to happier customers and more referrals.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative animate-fade-in">
              <Card className="glass-card border-border/50 shadow-glow">
                <CardContent className="p-8 text-center">
                  <div className="w-24 h-24 bg-primary rounded-full flex items-center justify-center mx-auto mb-6 shadow-glow">
                    <Zap className="h-12 w-12 text-primary-foreground" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4">Ready to Get Started?</h3>
                  <p className="text-muted-foreground mb-6">
                    Join over 50,000 field service professionals who trust FieldTrek Pro to run their business.
                  </p>
                  <Button size="lg" className="px-8 bg-blue-600 text-white shadow-glow" asChild>
                    <Link to="/auth">Start Free Trial</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-12 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="container mx-auto px-6 text-center relative">
          <div className="animate-fade-in">
            <h2 className="text-4xl font-bold mb-6 text-primary-foreground">Ready to Transform Your Business?</h2>
            <p className="text-xl mb-8 max-w-2xl mx-auto text-primary-foreground/90">
              Start your free trial today and see why thousands of field service professionals choose FieldTrek Pro.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <Button size="lg" className="px-8 py-6 text-lg bg-blue-600 text-white shadow-glow" asChild>
                <Link to="/auth">Start Free Trial - No Credit Card Required</Link>
              </Button>
              <Button variant="outline" size="lg" className="px-8 py-6 text-lg bg-blue-600 text-white border-blue-600">
                <Phone className="mr-2 h-5 w-5" />
                Call 1-888-TREK-PRO
              </Button>
            </div>
            <div className="flex flex-wrap justify-center gap-8 text-sm text-primary-foreground/75">
              <div className="flex items-center gap-2 hover-scale transition-transform">
                <Shield className="h-4 w-4" />
                <span>30-day free trial</span>
              </div>
              <div className="flex items-center gap-2 hover-scale transition-transform">
                <Clock className="h-4 w-4" />
                <span>Setup in 5 minutes</span>
              </div>
              <div className="flex items-center gap-2 hover-scale transition-transform">
                <Users className="h-4 w-4" />
                <span>24/7 support included</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Features;