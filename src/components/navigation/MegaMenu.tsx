import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, ArrowRight, Sparkles, Rocket, Users, Briefcase, Star, Gift, LifeBuoy, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

const services = [
  {
    icon: Sparkles,
    title: "Brand Strategy",
    description: "Build a foundation that resonates",
    href: "/services",
    color: "from-primary to-accent"
  },
  {
    icon: Rocket,
    title: "Digital Marketing",
    description: "Amplify your message everywhere",
    href: "/services",
    color: "from-secondary to-primary"
  },
  {
    icon: Star,
    title: "Creative Production",
    description: "Content that captivates",
    href: "/services",
    color: "from-accent to-secondary"
  }
];

const quickLinks = [
  { icon: Users, name: "Who We Are", href: "/who-we-are" },
  { icon: Briefcase, name: "Case Studies", href: "/case-studies" },
  { icon: Gift, name: "Rewards Program", href: "/rewards" },
  { icon: LifeBuoy, name: "Support", href: "/support" }
];

export function MegaMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
    setActiveMenu(null);
  }, [location.pathname]);

  const isActive = (href: string) => location.pathname === href;

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-background/95 backdrop-blur-xl border-b border-border/50 shadow-lg"
          : "bg-background/80 backdrop-blur-xl border-b border-border/30"
      )}
    >
      <nav className="container-custom">
        <div className="flex items-center justify-between py-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group relative z-50">
            <img
              src="/logos/logo-on-dark.png"
              alt="West Levy Creative"
              className={cn(
                "transition-all duration-300",
                scrolled ? "h-10" : "h-12"
              )}
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1">
            {/* Services Mega Menu */}
            <div
              className="relative"
              onMouseEnter={() => setActiveMenu("services")}
              onMouseLeave={() => setActiveMenu(null)}
            >
              <button
                className={cn(
                  "px-4 py-2 text-sm font-medium transition-all duration-200 rounded-lg relative group",
                  activeMenu === "services" || isActive("/services")
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Create
                <span className={cn(
                  "absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-primary to-accent transition-all duration-300",
                  activeMenu === "services" || isActive("/services") ? "w-full" : "w-0 group-hover:w-full"
                )} />
              </button>

              {/* Services Dropdown */}
              {activeMenu === "services" && (
                <div className="absolute top-full left-0 pt-2 w-[600px] animate-fade-in">
                  <div className="bg-card/95 backdrop-blur-xl border border-border rounded-2xl shadow-2xl overflow-hidden">
                    <div className="p-8">
                    <div className="grid grid-cols-1 gap-4 mb-6">
                      {services.map((service, index) => {
                        const Icon = service.icon;
                        return (
                          <Link
                            key={index}
                            to={service.href}
                            className="group p-4 rounded-xl border border-border/50 hover:border-primary/50 bg-card/50 hover:bg-gradient-to-br hover:from-primary/5 hover:to-accent/5 transition-all duration-300"
                          >
                            <div className="flex items-start gap-4">
                              <div className={cn(
                                "w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform",
                                service.color
                              )}>
                                <Icon className="w-6 h-6 text-background" />
                              </div>
                              <div className="flex-1">
                                <h3 className="font-heading font-semibold mb-1 group-hover:text-primary transition-colors">
                                  {service.title}
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                  {service.description}
                                </p>
                              </div>
                              <ArrowRight className="w-5 h-5 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                    <Link
                      to="/services"
                      className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-gradient-to-r from-primary to-accent text-background rounded-xl font-medium hover:shadow-lg hover:shadow-primary/20 transition-all duration-300 group"
                    >
                      View All Services
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Discover Mega Menu */}
            <div
              className="relative"
              onMouseEnter={() => setActiveMenu("discover")}
              onMouseLeave={() => setActiveMenu(null)}
            >
              <button
                className={cn(
                  "px-4 py-2 text-sm font-medium transition-all duration-200 rounded-lg relative group",
                  activeMenu === "discover"
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Discover
                <span className={cn(
                  "absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-secondary to-accent transition-all duration-300",
                  activeMenu === "discover" ? "w-full" : "w-0 group-hover:w-full"
                )} />
              </button>

              {/* Discover Dropdown */}
              {activeMenu === "discover" && (
                <div className="absolute top-full left-0 pt-2 w-[500px] animate-fade-in">
                  <div className="bg-card/95 backdrop-blur-xl border border-border rounded-2xl shadow-2xl overflow-hidden">
                    <div className="p-6">
                    <div className="grid grid-cols-2 gap-3">
                      {quickLinks.map((link, index) => {
                        const Icon = link.icon;
                        return (
                          <Link
                            key={index}
                            to={link.href}
                            className="group flex items-center gap-3 p-3 rounded-xl border border-border/50 hover:border-secondary/50 hover:bg-gradient-to-br hover:from-secondary/5 hover:to-accent/5 transition-all duration-300"
                          >
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-secondary to-accent flex items-center justify-center group-hover:scale-110 transition-transform">
                              <Icon className="w-5 h-5 text-background" />
                            </div>
                            <span className="text-sm font-medium group-hover:text-secondary transition-colors">
                              {link.name}
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Impact (Case Studies) */}
            <Link
              to="/case-studies"
              className={cn(
                "px-4 py-2 text-sm font-medium transition-all duration-200 rounded-lg relative group",
                isActive("/case-studies")
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Impact
              <span className={cn(
                "absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-accent to-secondary transition-all duration-300",
                isActive("/case-studies") ? "w-full" : "w-0 group-hover:w-full"
              )} />
            </Link>

            {/* Careers */}
            <Link
              to="/careers"
              className={cn(
                "px-4 py-2 text-sm font-medium transition-all duration-200 rounded-lg relative group",
                isActive("/careers")
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Careers
              <span className={cn(
                "absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-primary to-secondary transition-all duration-300",
                isActive("/careers") ? "w-full" : "w-0 group-hover:w-full"
              )} />
            </Link>
          </div>

          {/* CTA Buttons */}
          <div className="hidden lg:flex items-center gap-3">
            {isAuthenticated ? (
              <Button asChild variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                <Link to="/portal">Portal</Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="ghost" className="text-muted-foreground hover:text-foreground">
                  <Link to="/auth">Login</Link>
                </Button>
                <Button asChild className="bg-gradient-to-r from-primary to-accent text-background hover:shadow-lg hover:shadow-primary/20 transition-all">
                  <Link to="/contact">
                    <Mail className="w-4 h-4 mr-2" />
                    Let's Talk
                  </Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 text-foreground relative z-50"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="lg:hidden absolute top-full left-0 right-0 bg-background/98 backdrop-blur-xl border-b border-border animate-fade-in">
            <div className="container-custom py-6 space-y-6">
              {/* Services */}
              <div>
                <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-3">Services</p>
                <div className="space-y-2">
                  {services.map((service, index) => {
                    const Icon = service.icon;
                    return (
                      <Link
                        key={index}
                        to={service.href}
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-card transition-colors"
                      >
                        <div className={cn("w-10 h-10 rounded-lg bg-gradient-to-br flex items-center justify-center", service.color)}>
                          <Icon className="w-5 h-5 text-background" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{service.title}</p>
                          <p className="text-xs text-muted-foreground">{service.description}</p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Quick Links */}
              <div>
                <p className="text-xs font-semibold text-secondary uppercase tracking-wider mb-3">Quick Links</p>
                <div className="grid grid-cols-2 gap-2">
                  {quickLinks.map((link, index) => {
                    const Icon = link.icon;
                    return (
                      <Link
                        key={index}
                        to={link.href}
                        className="flex items-center gap-2 p-3 rounded-lg hover:bg-card transition-colors"
                      >
                        <Icon className="w-4 h-4 text-secondary" />
                        <span className="text-sm font-medium">{link.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Mobile CTA */}
              <div className="space-y-3 pt-4 border-t border-border">
                <Link
                  to="/case-studies"
                  className="block px-4 py-2 text-center rounded-lg border border-border hover:border-accent transition-colors"
                >
                  View Our Impact
                </Link>
                <Link
                  to="/careers"
                  className="block px-4 py-2 text-center rounded-lg border border-border hover:border-primary transition-colors"
                >
                  Join Our Team
                </Link>
                <Link
                  to="/contact"
                  className="block px-4 py-3 text-center rounded-lg bg-gradient-to-r from-primary to-accent text-background font-medium"
                >
                  Let's Talk
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
