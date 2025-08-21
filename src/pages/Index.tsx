import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ArrowRight,
  ArrowLeft,
  Facebook,
  Instagram,
  Linkedin,
} from "lucide-react";

type Testimonial = {
  id: number;
  name: string;
  role: string;
  company: string;
  content: string;
  rating: number;
};

const testimonials: Testimonial[] = [
  {
    id: 1,
    name: "Sarah J",
    role: "CEO",
    company: "Elite Cleaning Co.",
    content:
      "JobTrek Pro increased our booking efficiency by 40% and reduced no-shows dramatically.",
    rating: 5,
  },
  {
    id: 2,
    name: "Mike Rodriguez",
    role: "Operations Manager",
    company: "Rodriguez HVAC",
    content:
      "The mobile app is incredible. My techs can update jobs in real time from anywhere.",
    rating: 5,
  },
  {
    id: 3,
    name: "Jennifer Chen",
    role: "Business Owner",
    company: "Landscaping",
    content:
      "Best investment we made. Our revenue grew 25% in the first 6 months.",
    rating: 5,
  },
  {
    id: 4,
    name: "David Kim",
    role: "Service Director",
    company: "AllStar Maintenance",
    content:
      "The reporting features give us incredible insights into our business performance. We've grown revenue by 30% since implementing JobTrek Pro.",
    rating: 5,
  },
];

const Index = () => {
  const [isNavbarVisible, setIsNavbarVisible] = useState(true);
  const [prevScrollPos, setPrevScrollPos] = useState(0);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollPos = window.pageYOffset;

      // Only show navbar at the very top of the page
      if (currentScrollPos < 10) {
        setIsNavbarVisible(true);
      } else {
        setIsNavbarVisible(false);
      }

      setPrevScrollPos(currentScrollPos);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [prevScrollPos]);

  const [animatedStats, setAnimatedStats] = useState({
    users: 0,
    revenue: 0,
    rating: 0,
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
          rating: parseFloat((4.8 * progress).toFixed(1)),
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

    const statsElement = document.getElementById("stats-section");
    if (statsElement) {
      observer.observe(statsElement);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Clean white background for the entire section */}
        <div className="absolute inset-0 bg-white" />

        {/* Background effects positioned to touch screen edges but only appear in lower portion */}
        <div className="absolute inset-x-0 top-0 h-full overflow-hidden z-0">
          {/* Left side blue effect */}
          <div
            className="absolute"
            style={{
              width: "711.26px",
              height: "590.26px",
              top: "235.57px",
              left: "-289.8px",
            }}>
            <img
              src="/assets/images/left.svg"
              alt=""
              className="absolute inset-0 w-full h-full object-contain opacity-60 blur-xl"
            />
          </div>
          <div
            className="absolute"
            style={{
              width: "1116.76px",
              height: "927px",
              top: "221px",
              left: "-403px",
            }}>
            <img
              src="/assets/images/left-top.png"
              alt=""
              className="absolute inset-0 w-full h-full object-contain opacity-60 blur-3xl"
            />
          </div>

          {/* Right side blue effect */}
          <div
            className="absolute"
            style={{
              width: "711.26px",
              height: "590.26px",
              top: "543.23px",
              left: "1072.3px",
            }}>
            <img
              src="/assets/images/right.png"
              alt=""
              className="absolute inset-0 w-[711.26PX] h-[590.26PX] object-fill opacity-70 blur-xl -rotate-180 "
            />
          </div>
          <div
            className="absolute"
            style={{
              width: "1116.76px",
              height: "927px",
              top: "221px",
              left: "720px",
            }}>
            <img
              src="/assets/images/right-top.png"
              alt=""
              className="absolute inset-0 w-[1116.76px] h-[927px] object-contain blur-3xl opacity-60 -rotate-180 "
            />
          </div>
        </div>

        <nav className="w-full bg-transparent/0 px-6 py-4 top-0 left-0 right-0 z-50 backdrop-blur-0 transition-transform duration-300">
          <div className="container mx-auto pt-4 flex justify-between items-center">
            <div className="flex items-center gap-2 ml-16 ">
              <img
                src="/assets/images/Group.svg"
                alt="JobTrek Logo Icon"
                className="h-[38px] w-[39.1px]"
              />
              <img
                src="/assets/images/Group1.svg"
                alt="JobTrek Wordmark"
                className="h-[17.57px] w-[90.29px] "
              />
            </div>
            <div className="flex items-center gap-2 mr-16">
              <Button
                size="sm"
                asChild
                className="bg-[#0051FE] transition-all hover-scale text-[14px] shadow-glow uppercase font-bold w-[173px] h-[45px] px-4 text-white rounded-[12px]">
                <Link to="/auth">
                  Login / Signup{" "}
                  <ArrowRight className="h-[17px] w-[17px] text-white" />
                </Link>
              </Button>
            </div>
          </div>
        </nav>
        <div className="container mx-auto px-6 py-2 relative min-h-[80vh] flex flex-col items-center justify-center text-center gap-12 z-10">
          {/* Text content */}
          <div className="animate-fade-in max-w-4xl pt-24 space-y-2 relative z-20">
            <p className="text-[#0051FE] text-[16px] font-semibold text-center">
              #1 AI-POWERED FIELD SERVICE PLATFORM
            </p>

            <div className="">
              <h1 className="text-[#000000] text-[60px] font-bold leading-[65px]">
                The First AI Platform Built for Home Service Pros By
                Contractors, Not Tech Nerds
              </h1>
            </div>

            <p className="text-[#575757] max-w-2xl mx-auto font-regular text-[18px] leading-normal text-center">
              Stop losing time and money on inefficient routes, missed
              appointments, and <br /> endless admin work. JobTrek helps you
              quote, schedule, invoice, and get paid <br /> — all in one
              powerful AI-driven platform.
            </p>

            <div className="flex flex-row justify-center items-center gap-5 pt-6">
              <Button
                size="lg"
                className="p-[18px,25px,18px,25px] text-[#FFFFFF] bg-[#0051FE] font-bold transition-all hover-scale shadow-glow group text-[16px] w-[276px] h-[56px]"
                asChild>
                <Link to="#">
                  Start Free 14-Day Trial
                  <ArrowRight className="ml-2 h-[20px] w-[20px] group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="p-[18px,25px,18px,25px] text-[#000000] bg-white hover:bg-white transition-all font-bold hover-scale shadow-glow group text-[16px] w-[238px] h-[56px] border-[1px] border-[#000000] uppercase">
                Watch 3-Min Demo
                <img
                  src="/assets/images/Video.png"
                  className="ml-2 h-[20px] w-[20px] group-hover:scale-110 transition-transform"
                />
              </Button>
            </div>
          </div>

          {/* Image content */}
          <div className="relative animate-fade-in w-[1154px] h-[607px] pt-3 z-20">
            {/* Main laptop image with transparent background */}
            <div className="relative z-10">
              <img
                src="/assets/images/hero-laptop.png"
                alt="JobTrek dashboard on laptop"
                className="w-full h-auto mx-auto"
                style={{
                  maxWidth: "1000px",
                  boxShadow: "none",
                  background: "transparent",
                  border: "none",
                  outline: "none",
                }}
              />
            </div>
          </div>
        </div>

        {/* Cut Card Section */}
        <div className="relative w-full">
          {/* Background with cut card */}
          <div className="absolute inset-0 w-full h-full overflow-hidden -z-10]">
            <img
              src="/assets/images/Rectangle2.png"
              alt="Background pattern"
              className="w-full h-full object-fill"
            />
          </div>

          {/* Content */}
          <div className="container mx-auto px-6 py-56 relative z-10">
            {/* First Section - Text Top Left, Image Right */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start mb-32">
              <div className="space-y-6 self-start ml-12">
                <h1 className="text-[45px] font-bold text-[#000000] leading-[1.1]">
                  Why JobTrek Pro Exists
                </h1>
                <h3 className="text-[30px] text-[#000000] font-semibold leading-[1.2]">
                  Built By Contractors, For Contractors
                </h3>
                <p className="text-[16px] text-[#575757] font-regular mb-6">
                  We've been in the field — HVAC, plumbing, electrical, and home
                  services — and know the headaches that slow you down. We
                  designed JobTrek Pro to cut the chaos and let you run your
                  business like a CEO, not just a technician.
                </p>
                <ul className="space-y-4 mb-12">
                  <li className="flex items-center">
                    <img
                      src="/assets/images/Ai-powered.png"
                      className="w-[48.06px] h-[45.91px] mr-4"
                    />
                    <span className="text-[20px] font-semibold text-[##000000]">
                      AI-powered quoting & scheduling
                    </span>
                  </li>
                  <li className="flex items-center">
                    <img
                      src="/assets/images/route-line.png"
                      className="w-[48.06px] h-[45.91px] mr-4"
                    />
                    <span className="text-[20px] font-semibold text-[##000000]">
                      Route optimization to save time & fuel
                    </span>
                  </li>
                  <li className="flex items-center">
                    <img
                      src="/assets/images/mobile-invoice.png"
                      className="w-[48.06px] h-[45.91px] mr-4"
                    />
                    <span className="text-[20px] font-semibold text-[##000000]">
                      Mobile invoicing for instant payments
                    </span>
                  </li>
                  <li className="flex items-center">
                    <img
                      src="/assets/images/automated-billing.png"
                      className="w-[48.06px] h-[45.91px] mr-4"
                    />
                    <span className="text-[20px] font-semibold text-[##000000]">
                      Automated billing so you get paid faster
                    </span>
                  </li>
                </ul>
                <Button className="bg-[#0051FE] w-[276px] h-[56px] text-[#FFFFFF] text-[16px] uppercase letter-spacing-[2%] font-bold rounded-lg transition-all">
                  Start Free 14-Day Trial
                  <ArrowRight className="ml-1 h-[12.04px] w-[14.51px] text-[#FFFFFF] group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>

              <div className="flex justify-end mr-12">
                <img
                  src="/assets/images/Frame1.png"
                  alt="Dashboard preview 1"
                  className="w-full max-w-[485px] h-auto object-contain rounded-sm"
                />
              </div>
            </div>

            {/* Second Section - Image Left, Text Right */}
            <div className="relative grid grid-cols-1 md:grid-cols-[520px_1fr] lg:grid-cols-[600px_1fr] gap-2 items-start">
              <div className="flex justify-start shrink-0 ml-12 ">
                <img
                  src="/assets/images/Frame2.png"
                  alt="Dashboard preview 2"
                  className="w-full md:w-[520px] lg:w-[600px] h-full max-w-none object-contain rounded-sm"
                />
              </div>

              <div className="relative z-10 flex flex-col gap-2 order-1 md:order-2 self-start lg:left-[-190px]">
                <div className="pt-4">
                  <h1 className="text-[35px] font-bold text-[#000000] leading-[1.1]">
                    Built for the Modern Service <br /> Pro
                  </h1>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-[15px] text-[#000000] font-semibold">
                    Our Mission
                  </p>
                  <p className="text-[14px] text-[#575757] font-regular leading-snug max-w-xl">
                    Help service business owners run lean, remote-first
                    operations by automating everything from quoting to payment
                    collection — so you can work less and earn more.
                  </p>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="text-[15px] text-[#000000] font-semibold">
                    Our Story
                  </h3>
                  <p className="text-[14px] text-[#575757] font-regular leading-snug max-w-xl">
                    We built JobTrek Pro for the new generation of service pros
                    who demand efficiency, automation, and freedom. Tired of
                    bloated, outdated software? We give you the tools to scale
                    without micromanaging and paperwork overload.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-14">
        <div className="container mx-auto px-40">
          <div className="text-center mb-16">
            <h2 className="text-[45px] font-bold text-[#000000] mb-6">
              What’s Inside the Platform?
            </h2>
          </div>

          <div className="grid md:grid-cols-4 gap-[20px] w-[1153px] h-[476px] mb-12">
            {[
              {
                title: "Scheduled & optimized jobs",
                description: "AI-powered for max efficiency",
              },
              {
                title: "A clean client CRM",
                description: "Track relationships and history easily",
              },
              {
                title: "Technician + VA task systems",
                description: "Manage your whole team",
              },
              {
                title: "Real-time business metrics",
                description: "Live dashboards with insights",
              },
              {
                title: "Automations that run your operations",
                description: "Set it and forget it",
              },
              {
                title: "Integrated workflows",
                description: "Every system talks to each other",
              },
              {
                title: "Quick chat & communication",
                description: "Instant updates for your crew",
              },
              {
                title: "Live location tracking",
                description: "Know where everyone is in real-time",
              },
            ].map((feature, index) => (
              <Card
                key={index}
                className="hover:shadow-lg hover:bg-[#0051FE] hover:text-[#FFFFFF] w-[274px] h-[228px] bg-[#FFFFFF] border-[1px] border-[#CFDFFF] group">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-white flex items-center justify-center mb-2 group-hover:bg-[#0051FE]">
                    {/* Normal state - shown by default */}
                    <img
                      src="/assets/images/icon.png"
                      className="h-[43px] w-[43px] group-hover:hidden"
                    />
                    {/* Hover state - hidden by default, shown on group hover */}
                    <img
                      src="/assets/images/hover-icon.png" // Replace with your hover image path
                      className="h-[43px] w-[43px] hidden group-hover:block"
                    />
                  </div>
                  <CardTitle className="text-[24px] font-bold text-[#000000] group-hover:text-white mb-2">
                    {feature.title}
                  </CardTitle>
                  <p className="text-[16px] font-regular text-[#575757] group-hover:text-white">
                    {feature.description}
                  </p>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Section */}
      <section className="relative py-14 overflow-hidden">
        <div className="absolute inset-0 w-full h-full overflow-hidden z-0">
          <img
            src="/assets/images/Rectangle3.png"
            alt="Background pattern"
            className="w-full h-full object-fill"
          />
        </div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center mb-16 mt-20">
            <h2 className="text-[45px] font-bold mb-2 text-[#000000]">
              Why choose JobTrek Pro?
            </h2>
            <p className="text-[#575757] text-[16px] font-regular mx-auto leading-loose w-[670px] h-[22px] line-height-[138%] mb-12">
              Advanced AI automation and a remote-first design that legacy
              platforms simply can’t match.
            </p>

            <div className="mb-20">
              <img
                src="/assets/images/Frame.png"
                alt="Frame"
                className="mx-auto w-[1152px] h-[628px]"
              />
            </div>
          </div>

          <div className="text-center mb-20 mt-20">
            <h2 className="text-[45px] font-bold mb-2 text-[#000000]">
              Choose Your Perfect Plan
            </h2>
            <p className="text-[#575757] text-[16px] max-w-3xl font-regular mx-auto leading-loose w-[670px] h-[22px] line-height-[138%]">
              Scale your service business with powerful tools designed for
              growth. <br /> Start your 14-day free trial today.
            </p>
          </div>

          <div className="w-full max-w-7xl mx-auto mt-16 mb-40">
            <div className="flex flex-wrap justify-center gap-8 px-4">
              {/* solo Plan */}
              <Card className="bg-white border-[#CFDFFF] w-[274px] border-[1px] rounded-2xl hover:shadow-lg transition-shadow flex flex-col flex-shrink-0 h-[576px] relative hover:border-2 hover:border-[#0051FE]">
                <div className="flex flex-col h-full">
                  <CardHeader className="p-6">
                    <div className="mb-2">
                      <h3 className="text-2xl font-bold text-[#000000] mb-1">
                        Solo Pro
                      </h3>
                      <p className="text-[#575757] text-sm">
                        Best for solo operators
                      </p>
                    </div>
                    <div className="flex items-baseline">
                      <span className="text-[36px] font-semibold text-[#000000]">
                        $65
                      </span>
                      <span className="text-[#575757] text-[14px] font-regular ml-2">
                        /Per month
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="px-6 pb-6 flex-1 flex flex-col">
                    <ul className="space-y-4 mb-6">
                      {[
                        "1 User",
                        "Unlimited jobs & clients",
                        "Job scheduling",
                        "Invoicing & payments",
                        "Basic reports",
                        "Mobile access",
                        "Email + chat support",
                      ].map((feature, index) => (
                        <li key={index} className="flex items-start">
                          <img
                            src="/assets/images/thumbs-up.jpg"
                            className="h-5 w-5 text-[#2563EB] mt-0.5 mr-2"
                          />
                          <span className="text-gray-700">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="absolute bottom-6 left-6 right-6">
                      <div className="space-y-3">
                        <Button className="w-[235px] h-[45px] py-[14px] px-[18px] text-[#000000] border text-[14px] bg-white hover:bg-gray-50 rounded-lg font-bold uppercase gap-[10px]">
                          Start Free 14-Day Trial
                          <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                        </Button>
                        <Button className="w-[235px] h-[45px] py-[14px] px-[51px] bg-[#2563EB] text-white border uppercase rounded-lg font-bold gap-[10px]">
                          upgrade now
                          <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </div>
              </Card>

              {/* Team Pro */}
              <Card className="bg-white border-[#CFDFFF] w-[274px] border-[1px] rounded-2xl hover:shadow-lg transition-shadow flex flex-col flex-shrink-0 h-[576px] hover:border-2 hover:border-[#0051FE] relative">
                <div className="flex flex-col h-full">
                  <CardHeader className="p-6">
                    <div className="mb-2">
                      <h3 className="text-2xl font-bold text-[#000000] mb-1">
                        Team Pro
                      </h3>
                      <p className="text-[#575757] text-sm">
                        For small, efficient teams
                      </p>
                    </div>
                    <div className="flex items-baseline">
                      <span className="text-[36px] font-semibold text-[#000000]">
                        $150
                      </span>
                      <span className="text-[#575757] text-[14px] font-regular ml-2">
                        /Per month
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="px-6 pb-6 flex-1 flex flex-col">
                    <ul className="space-y-4 mb-6">
                      {[
                        "Up to 5 users",
                        "Everything in Solo Pro",
                        "Job assignment to techs",
                        "Tech performance reports",
                        "Role-based permissions",
                        "QuickBooks integration",
                        "Priority support",
                        "VA/Admin Portal access",
                      ].map((feature, index) => (
                        <li key={index} className="flex items-start">
                          <img
                            src="/assets/images/thumbs-up.jpg"
                            className="h-5 w-5 text-[#2563EB] mt-0.5 mr-2"
                          />
                          <span className="text-gray-700">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="absolute bottom-6 left-6 right-6">
                      <div className="space-y-3">
                        <Button className="w-[235px] h-[45px] text-[#000000] border text-[14px] bg-white hover:bg-gray-50 rounded-lg font-bold uppercase">
                          Start Free 14-Day Trial
                          <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                        </Button>
                        <Button className="w-[235px] h-[45px] bg-[#2563EB] text-white border uppercase rounded-lg font-bold">
                          upgrade now
                          <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </div>
              </Card>

              {/* Power Pro */}
              <Card className="bg-white border-[#CFDFFF] w-[274px] border-[1px] rounded-2xl hover:shadow-lg transition-shadow flex flex-col flex-shrink-0 h-[576px] hover:border-2 hover:border-[#0051FE] relative">
                <div className="flex flex-col h-full">
                  <CardHeader className="p-6">
                    <div className="mb-2">
                      <h3 className="text-2xl font-bold text-[#000000] mb-1">
                        Power Pro
                      </h3>
                      <p className="text-[#575757] text-sm">
                        For growing companies
                      </p>
                    </div>
                    <div className="flex items-baseline">
                      <span className="text-[36px] font-semibold text-[#000000]">
                        $249
                      </span>
                      <span className="text-[#575757] text-[14px] font-regular ml-2">
                        /Per month
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="px-6 pb-6 flex-1 flex flex-col">
                    <ul className="space-y-4 mb-6">
                      {[
                        "Up to 15 users",
                        "Everything in Team Pro",
                        "JReal-time job updates",
                        "Advanced reports",
                        "Route optimization",
                        "Branded client portal",
                        "Review request automation",
                        "VA/Admin Portal access",
                      ].map((feature, index) => (
                        <li key={index} className="flex items-start">
                          <img
                            src="/assets/images/thumbs-up.jpg"
                            className="h-5 w-5 text-[#2563EB] mt-0.5 mr-2"
                          />
                          <span className="text-gray-700">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="absolute bottom-6 left-6 right-6">
                      <div className="space-y-3">
                        <Button className="w-[235px] h-[45px] text-[#000000] border text-[14px] bg-white hover:bg-gray-50 rounded-lg font-bold uppercase">
                          Start Free 14-Day Trial
                          <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                        </Button>
                        <Button className="w-[235px] h-[45px] bg-[#2563EB] text-white border uppercase rounded-lg font-bold">
                          upgrade now
                          <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </div>
              </Card>

              {/* Enterprise Pro */}
              <Card className="bg-white border-[#CFDFFF] w-[274px] border-[1px] rounded-2xl hover:shadow-lg transition-shadow flex flex-col flex-shrink-0 h-[576px] hover:border-2 hover:border-[#0051FE] relative">
                <div className="flex flex-col h-full w-full">
                  <CardHeader className="p-6">
                    <div className="mb-2">
                      <h3 className="text-2xl font-bold text-[#000000] mb-1">
                        Enterprise Pro
                      </h3>
                      <p className="text-[#575757] text-sm">For scaling fast</p>
                    </div>
                    <div className="flex items-baseline">
                      <span className="text-[36px] font-semibold text-[#000000]">
                        $349
                      </span>
                      <span className="text-[#575757] text-[14px] font-regular ml-2">
                        /Per month
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="px-6 pb-6 flex-1 flex flex-col">
                    <ul className="space-y-4 mb-6">
                      {[
                        "Up to 25 users",
                        "Everything in Power Pro",
                        "Advanced automations",
                        "Affiliate/referral tracking",
                        "White-label options",
                        "VA/Admin Portal access",
                      ].map((feature, index) => (
                        <li key={index} className="flex items-start">
                          <img
                            src="/assets/images/thumbs-up.jpg"
                            className="h-5 w-5 text-[#2563EB] mt-0.5 mr-2"
                          />
                          <span className="text-gray-700">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="absolute bottom-6 left-6 right-6">
                      <div className="space-y-3">
                        <Button className="w-[235px] h-[45px] text-[#000000] border text-[14px] bg-white hover:bg-gray-50 rounded-lg font-bold uppercase">
                          Start Free 14-Day Trial
                          <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                        </Button>
                        <Button className="w-[235px] h-[45px] bg-[#2563EB] text-white border uppercase rounded-lg font-bold">
                          upgrade now
                          <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Cusotmers section */}
      <section className="relative overflow-hidden -mt-20 ">
        <div className="absolute inset-0 w-full h-full overflow-hidden z-0">
          <img
            src="/assets/images/Rectangle4.png"
            alt="Background pattern"
            className="w-full h-full object-fill"
          />
        </div>
        <div className="container mx-auto px-6 relative z-10 mb-40 mt-44">
          <div className="text-center mb-16">
            <h2 className="text-[45px] font-bold mb-2 text-[#000000] ">
              What Our Customers Say
            </h2>
          </div>
          <div className="relative max-w-[1200px] mx-auto py-8 px-4">
            <div className="flex items-center justify-between w-full">
              <button
                onClick={() =>
                  setCurrentTestimonial((prev) => Math.max(0, prev - 1))
                }
                disabled={currentTestimonial === 0}
                className={`w-[56px] h-[56px] flex items-center justify-center rounded-lg bg-[#0051FE] shadow-lg transition-colors flex-shrink-0 ${
                  currentTestimonial === 0
                    ? "opacity-50 cursor-not-allowed"
                    : "hover:bg-[#749df5]"
                }`}
                aria-label="Previous testimonial">
                <ArrowLeft className="h-6 w-6 text-white" />
              </button>

              <div className="w-full max-w-[1000px] mx-8 overflow-hidden">
                <div
                  className="flex transition-transform duration-300"
                  style={{
                    transform: `translateX(calc(-${
                      currentTestimonial * 33.333
                    }% - ${currentTestimonial * 1}rem))`,
                  }}>
                  {testimonials.map((testimonial) => (
                    <div
                      key={testimonial.id}
                      className="w-[calc(33.333%_-_1rem)] mx-2 flex-shrink-0">
                      <div className="h-[326px] bg-white rounded-xl shadow-md p-6 transition-all duration-300 hover:shadow-lg relative overflow-hidden">
                        {/* Decorative quotes in top-right */}
                        <div className="absolute top-5 right-5 pr-2 pointer-events-none pt-4">
                          <img
                            src="/assets/images/quote.png"
                            alt=""
                            className="w-[96px] h-[60px] object-contain"
                            // aria-hidden="true"
                          />
                        </div>

                        {/* Avatar */}
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-14 h-14 rounded-lg overflow-hidden">
                            <img
                              src={`/assets/images/${testimonial.name
                                .toLowerCase()
                                .replace(" ", "-")}.png`}
                              alt={testimonial.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                // Fallback to first letter if image fails to load
                                const target = e.target as HTMLImageElement;
                                const name = testimonial.name;
                                target.src = `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'><rect width='56' height='56' fill='%23DBEAFE'/><text x='50%' y='50%' font-size='24' font-weight='bold' fill='%232563EB' text-anchor='middle' dy='.3em'>${name.charAt(
                                  0,
                                )}</text></svg>`;
                              }}
                            />
                          </div>
                        </div>

                        {/* Testimonial copy */}
                        <p className="text-[#575757] text-[18px] font-regular leading-6 mb-16 mt-10">
                          “{testimonial.content}”
                        </p>

                        {/* Footer with name/company and stars */}
                        <div className="absolute left-6 right-6 bottom-6 flex items-end justify-between">
                          <div>
                            <h4 className="font-bold text-[#000000] text-[20px] leading-tight">
                              {testimonial.name}
                            </h4>
                            <p className="text-[15px] font-regular text-[#575757]">
                              {testimonial.company}
                            </p>
                          </div>
                          <div className="flex gap-1">
                            {[...Array(5)].map((_, i) => (
                              <svg
                                key={i}
                                className={`h-4 w-4 ${
                                  i < testimonial.rating
                                    ? "text-yellow-400"
                                    : "text-gray-300"
                                }`}
                                fill="currentColor"
                                viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() =>
                  setCurrentTestimonial((prev) =>
                    Math.min(testimonials.length - 3, prev + 1),
                  )
                }
                disabled={currentTestimonial >= testimonials.length - 3}
                className={`w-[56px] h-[56px] flex items-center justify-center rounded-lg bg-[#0051FE] shadow-lg transition-colors flex-shrink-0 ${
                  currentTestimonial >= testimonials.length - 3
                    ? "opacity-50 cursor-not-allowed"
                    : "hover:bg-[#749df5]"
                }`}
                aria-label="Next testimonial">
                <ArrowRight className="h-6 w-6 text-white" />
              </button>
            </div>
          </div>

          <div className="text-center mb-16 mt-20">
            <h2 className="text-[45px] font-bold mb-2 text-[#000000]">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="w-[967px] max-w-[967px] h-[395px] mx-auto px-4">
            <Accordion
              type="single"
              collapsible
              className="w-full space-y-4"
              defaultValue="item-1">
              <AccordionItem
                value="item-1"
                className="bg-white rounded-[6px] shadow-sm border border-gray-100 transition-all overflow-hidden [&[data-state=open]]:h-[122px] [&[data-state=closed]]:h-[71px]">
                <AccordionTrigger className="w-full text-left text-[20px] font-semibold text-[#000000] hover:no-underline [&[data-state=open]>svg]:rotate-180 [&>svg]:text-[#0051FE] py-6 px-6">
                  What happens after my 14-day free trial?
                </AccordionTrigger>
                <AccordionContent className="text-[#575757] font-regular text-[16px] px-6 pb-4 ">
                  Your card will be charged unless you cancel before the trial
                  ends. You can cancel anytime during the trial without charges.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem
                value="item-2"
                className="bg-white rounded-[6px] shadow-sm border border-gray-100 transition-all duration-200 overflow-hidden [&[data-state=open]]:h-[122px] [&[data-state=closed]]:h-[71px]">
                <AccordionTrigger className="w-full text-left text-[20px] font-semibold text-[#000000] hover:no-underline [&[data-state=open]>svg]:rotate-180 [&>svg]:text-[#0051FE] py-6 px-6">
                  Can I change plans later?
                </AccordionTrigger>
                <AccordionContent className="text-[#575757] font-regular text-[16px] px-6">
                  Yes, upgrade or downgrade anytime.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem
                value="item-3"
                className="bg-white rounded-[6px] shadow-sm border border-gray-100 transition-all duration-200 overflow-hidden [&[data-state=open]]:h-[122px] [&[data-state=closed]]:h-[71px]">
                <AccordionTrigger className="w-full text-left text-[20px] font-semibold text-[#000000] hover:no-underline [&[data-state=open]>svg]:rotate-180 [&>svg]:text-[#0051FE] py-6 px-6">
                  Is there a setup fee?
                </AccordionTrigger>
                <AccordionContent className="text-[#575757] font-regular text-[16px] px-6">
                  No.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem
                value="item-4"
                className="bg-white rounded-[6px] shadow-sm border border-gray-100 transition-all duration-200 overflow-hidden [&[data-state=open]]:h-[122px] [&[data-state=closed]]:h-[71px]">
                <AccordionTrigger className="w-full text-left text-[20px] font-semibold text-[#000000] hover:no-underline [&[data-state=open]>svg]:rotate-180 [&>svg]:text-[#0051FE] py-6 px-6">
                  What's included in the VA/Admin Portal?
                </AccordionTrigger>
                <AccordionContent className="text-[#575757] font-regular text-[16px] px-6">
                  A centralized system for managing virtual assistants and admin
                  tasks in real-time.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 bg-gradient-primary text-white relative overflow-hidden -mt-20">
        <div className="absolute inset-0 w-full h-full overflow-hidden z-0">
          <img
            src="/assets/images/Rectangle5.png"
            alt="Background pattern"
            className="w-full h-full object-fill"
          />
        </div>

        <div className="absolute inset-0 z-10" />
        <div className="container mx-auto px-6 relative flex flex-col md:flex-row items-center justify-between">
          <div className="w-[422px] text-left ml-24">
            <h2 className="text-[45px] text-[#FFFFFF] font-bold mb-1 whitespace-nowrap leading-tight">
              Ready to Transform <br /> Your Business?
            </h2>
            <p className="text-[16px] font-regular mb-8 text-[#FFFFFF]">
              Join thousands of service professionals who've already made the
              switch.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mb-12">
              <Button
                size="lg"
                className="px-[25px] rounded-[12px] gap-[10px] py-[18px] font-bold text-[#0051FE] bg-white cursor-pointer w-[276px] h-[56px] uppercase text-[16px]"
                asChild>
                <Link to="/auth">
                  Start Free 14-Day Trial
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="mt-12 md:mt-0 mr-36">
            <img
              src="/assets/images/rocket.png"
              alt="Rocket illustration"
              className="w-[405px] h-[405px]"
            />
          </div>
        </div>
      </section>

      {/* Footer - Now overlapping the CTA section */}
      <footer className="relative w-full h-[515px] text-white pt-44 pb-8 overflow-hidden -mt-20">
        <div className="absolute inset-0 w-full h-full overflow-hidden z-0">
          <img
            src="/assets/images/Rectangle6.png"
            alt="Background pattern"
            className="w-full h-full object-fill"
          />
        </div>

        <div className="relative z-10 container mx-auto px-4 flex flex-col items-center">
          {/* Logo and Tagline */}
          <div className="flex items-center mb-4">
            <img
              src="/assets/images/Group.svg"
              alt="JobTrek Logo"
              className="h[45px] w-[46.75px]"
            />
            <img
              src="/assets/images/Group2.svg"
              alt="JobTrek Pro"
              className="h-[20.81px] w-[107.97px] ml-3"
            />
          </div>
          <p className="text-[#FFFFFF] text-[16px] font-regular mb-6">
            AI-powered field service management for the modern professional.
          </p>

          {/* Social Media Icons */}
          <div className="flex space-x-3 mb-8">
            <a
              href="#"
              className="w-[40px] h-[40px] flex items-center justify-center bg-[#343145] hover:bg-[#FA7E16] rounded-md text-white font-bold">
              <Facebook />
            </a>
            <a
              href="#"
              className="w-[40px] h-[40px] flex items-center justify-center bg-[#343145] hover:bg-[#FA7E16] rounded-md text-white font-bold">
              X
            </a>
            <a
              href="#"
              className="w-[40px] h-[40px] flex items-center justify-center bg-[#343145] hover:bg-[#FA7E16] rounded-md text-white font-bold">
              <Instagram />
            </a>
            <a
              href="#"
              className="w-[40px] h-[40px] flex items-center justify-center bg-[#343145] hover:bg-[#FA7E16] rounded-md text-white font-bold">
              <Linkedin />
            </a>
          </div>

          {/* Divider */}
          <div className="w-full border-t border-gray-700 my-4"></div>

          {/* Bottom Footer */}
          <div className="w-full flex flex-col md:flex-row justify-between items-center text-[16px] text-[#FFFFFF] font-regular mt-4">
            <p>&copy; Content Compass 2025. All Rights Reserved.</p>
            <div className="flex space-x-4 mt-4 md:mt-0">
              <a
                href="#"
                className="hover:text-white text-[16px] text-[#FFFFFF] font-semibold">
                Terms & Condition
              </a>
              <span>|</span>
              <a
                href="#"
                className="hover:text-white text-[16px] text-[#FFFFFF] font-semibold">
                Privacy & Policy
              </a>
              <span>|</span>
              <a
                href="#"
                className="hover:text-white text-[16px] text-[#FFFFFF] font-semibold">
                Contact Support
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
