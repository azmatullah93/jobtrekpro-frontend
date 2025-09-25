import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Check, Star, Shield, CreditCard, Users, Clock } from "lucide-react";
import { Link } from "react-router-dom";

const Pricing = () => {
  const [isAnnual, setIsAnnual] = useState(false);

  const plans = [
    {
      name: "Solo Pro",
      price: { monthly: 65, annual: 65 * 12 * 0.83 }, // ~17% discount
      icon: "🐝",
      description: "For solo operators running lean",
      features: [
        "1 user",
        "Unlimited jobs & clients",
        "Job scheduling",
        "Invoicing & payments",
        "Basic reports",
        "Mobile access",
        "Email + chat support"
      ],
      cta: "Start Free Trial",
      popular: false,
      vaAccess: false
    },
    {
      name: "Team Pro",
      price: { monthly: 150, annual: 150 * 12 * 0.83 },
      icon: "🐝",
      description: "For small, efficient teams",
      features: [
        "Up to 5 users",
        "Everything in Solo Pro",
        "Job assignment to techs",
        "Tech performance reports",
        "Role-based permissions",
        "QuickBooks integration",
        "Priority support",
        "VA/Admin Portal access"
      ],
      cta: "Start Free Trial",
      popular: false,
      vaAccess: true
    },
    {
      name: "Power Pro",
      price: { monthly: 249, annual: 249 * 12 * 0.83 },
      icon: "🐝",
      description: "For growing service companies",
      features: [
        "Up to 15 users",
        "Everything in Team Pro",
        "Real-time job updates",
        "Advanced reports",
        "Route optimization",
        "Branded client portal",
        "Review request automation",
        "VA/Admin Portal access"
      ],
      cta: "Start Free Trial",
      popular: true,
      vaAccess: true
    },
    {
      name: "Enterprise Pro",
      price: { monthly: 348, annual: 348 * 12 * 0.83 },
      icon: "🐝",
      description: "For large teams scaling fast",
      features: [
        "Up to 25 users",
        "Everything in Power Pro",
        "Advanced automations",
        "Affiliate/referral tracking",
        "White-label options",
        "Dedicated success manager",
        "VA/Admin Portal access"
      ],
      cta: "Start Free Trial",
      popular: false,
      vaAccess: true
    }
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      company: "Elite Cleaning Co.",
      text: "FieldTrek Pro increased our booking efficiency by 40% and reduced no-shows dramatically.",
      rating: 5
    },
    {
      name: "Mike Rodriguez",
      company: "Rodriguez HVAC",
      text: "The mobile app is incredible. My techs can update jobs in real-time from anywhere.",
      rating: 5
    },
    {
      name: "Jennifer Chen",
      company: "GreenThumb Landscaping",
      text: "Best investment we made. Our revenue increased 25% in the first 6 months.",
      rating: 5
    }
  ];

  const faqs = [
    {
      question: "What happens after my 14-day free trial?",
      answer: "Your credit card will be automatically charged unless you cancel before the trial ends. You can cancel anytime during the trial with no charges."
    },
    {
      question: "Can I change plans later?",
      answer: "Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately and are prorated."
    },
    {
      question: "Is there a setup fee?",
      answer: "No setup fees, no contracts. Just pure value from day one."
    },
    {
      question: "What's included in the VA/Admin Portal?",
      answer: "The VA/Admin Portal includes advanced user management, detailed analytics, task assignment, and administrative controls available on Team Pro and above."
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
      {/* Header */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <Link to="/" className="flex items-center space-x-2 hover-scale transition-transform">
            <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center shadow-glow">
              <span className="text-white font-bold">F</span>
            </div>
            <span className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">FieldTrek Pro</span>
          </Link>
          <Link to="/auth">
            <Button variant="outline" className="hover-scale">Sign In</Button>
          </Link>
        </div>

        {/* Hero Section */}
        <div className="text-center mb-16 animate-fade-in">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-4">
            Choose Your Perfect Plan
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Scale your service business with powerful tools designed for growth. 
            Start your 14-day free trial today.
          </p>
          
          {/* Billing Toggle */}
          <div className="flex items-center justify-center space-x-4 mb-8">
            <span className={`text-sm font-medium ${!isAnnual ? 'text-primary' : 'text-muted-foreground'}`}>
              Monthly
            </span>
            <Switch
              checked={isAnnual}
              onCheckedChange={setIsAnnual}
              className="data-[state=checked]:bg-primary"
            />
            <span className={`text-sm font-medium ${isAnnual ? 'text-primary' : 'text-muted-foreground'}`}>
              Annual
            </span>
            <Badge variant="secondary" className="ml-2 hover-scale">Save 17%</Badge>
          </div>
        </div>

        {/* Pricing Plans */}
        <div className="flex flex-col lg:flex-row gap-6 mb-16 justify-center">
          {plans.map((plan, index) => (
            <Card key={index} className={`relative glass-card border-border/50 ${plan.popular ? 'ring-2 ring-primary shadow-glow scale-105' : ''} hover-scale transition-all duration-300 animate-fade-in`} style={{ animationDelay: `${index * 0.1}s` }}>
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-gradient-primary text-white shadow-glow">Most Popular</Badge>
                </div>
              )}
              
              <CardHeader className="text-center pb-4">
                <div className="text-3xl mb-2">{plan.icon}</div>
                <CardTitle className="text-xl mb-2">{plan.name}</CardTitle>
                <p className="text-sm text-muted-foreground mb-4">{plan.description}</p>
                
                <div className="mb-4">
                  <span className="text-3xl font-bold">
                    ${Math.round(isAnnual ? plan.price.annual / 12 : plan.price.monthly)}
                  </span>
                  <span className="text-sm text-muted-foreground">/month</span>
                  {isAnnual && (
                    <div className="text-xs text-muted-foreground">
                      Billed annually (${Math.round(plan.price.annual)})
                    </div>
                  )}
                </div>
                
                <Button className="w-full bg-gradient-primary hover:opacity-90 shadow-glow hover-scale text-black hover:text-white font-semibold transition-colors" size="lg">
                  {plan.cta}
                </Button>
              </CardHeader>
              
              <CardContent>
                <ul className="space-y-3">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start space-x-2">
                      <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                
                {plan.vaAccess && (
                  <div className="mt-4 p-3 bg-gradient-subtle rounded-lg border border-primary/20">
                    <div className="flex items-center space-x-2">
                      <Users className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium text-primary">VA/Admin Portal Included</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Trust Indicators */}
        <div className="text-center mb-16 animate-fade-in">
          <div className="flex justify-center items-center space-x-8 mb-8 flex-wrap gap-4">
            <div className="flex items-center space-x-2 hover-scale transition-transform">
              <Clock className="w-5 h-5 text-primary" />
              <span className="text-sm font-medium">14-day free trial</span>
            </div>
            <div className="flex items-center space-x-2 hover-scale transition-transform">
              <Shield className="w-5 h-5 text-primary" />
              <span className="text-sm font-medium">No contracts</span>
            </div>
            <div className="flex items-center space-x-2 hover-scale transition-transform">
              <CreditCard className="w-5 h-5 text-primary" />
              <span className="text-sm font-medium">Secure billing</span>
            </div>
          </div>
          
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            🔐 Credit card required to start trial. Cancel anytime before trial ends with no charges.
          </p>
        </div>

        {/* Testimonials */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-8 animate-fade-in">What Our Customers Say</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="glass-card border-border/50 hover-scale hover:shadow-glow transition-all duration-300 animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm mb-4 italic">"{testimonial.text}"</p>
                  <div>
                    <p className="font-semibold text-sm">{testimonial.name}</p>
                    <p className="text-xs text-muted-foreground">{testimonial.company}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-8 animate-fade-in">Frequently Asked Questions</h2>
          <div className="max-w-3xl mx-auto">
            <div className="grid gap-6">
              {faqs.map((faq, index) => (
                <Card key={index} className="glass-card border-border/50 hover:shadow-glow transition-all duration-300 animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                  <CardContent className="p-6">
                    <h3 className="font-semibold mb-2">{faq.question}</h3>
                    <p className="text-sm text-muted-foreground">{faq.answer}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* Final CTA */}
        <div className="text-center animate-fade-in">
          <Card className="max-w-2xl mx-auto bg-primary border-primary shadow-glow">
            <CardContent className="p-8">
              <h2 className="text-3xl font-bold text-primary-foreground mb-4">
                Ready to Transform Your Business?
              </h2>
              <p className="text-primary-foreground/90 mb-6">
                Join thousands of service professionals who've already made the switch.
              </p>
              <Button size="lg" variant="secondary" className="bg-background text-foreground hover:bg-background/90 hover-scale shadow-glow">
                Start Your Free Trial Today
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Pricing;
