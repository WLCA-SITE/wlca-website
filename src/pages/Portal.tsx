import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { 
  User, 
  Settings, 
  Calendar, 
  Mail, 
  LogOut, 
  ArrowRight,
  CheckCircle,
  Circle,
  Sparkles
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AgentProfile {
  id: string;
  slug: string;
  first_name: string;
  last_name: string;
  role_title: string | null;
  is_published: boolean;
  profile_completeness: number;
}

const Portal = () => {
  const { user, loading, signOut, isAuthenticated } = useAuth();
  const [agentProfile, setAgentProfile] = useState<AgentProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate("/auth");
    }
  }, [loading, isAuthenticated, navigate]);

  useEffect(() => {
    const fetchAgentProfile = async () => {
      if (!user) return;
      
      const { data, error } = await supabase
        .from("agent_profiles")
        .select("id, slug, first_name, last_name, role_title, is_published, profile_completeness")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!error && data) {
        setAgentProfile(data);
      }
      setProfileLoading(false);
    };

    if (user) {
      fetchAgentProfile();
    }
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    toast({
      title: "Signed out",
      description: "You've been signed out successfully.",
    });
    navigate("/");
  };

  if (loading || !user) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      </Layout>
    );
  }

  const completionSteps = [
    { label: "Create account", done: true },
    { label: "Set up profile", done: !!agentProfile },
    { label: "Add bio & images", done: (agentProfile?.profile_completeness ?? 0) >= 50 },
    { label: "Connect Calendly", done: (agentProfile?.profile_completeness ?? 0) >= 75 },
    { label: "Publish profile", done: agentProfile?.is_published ?? false },
  ];

  return (
    <Layout>
      {/* Header */}
      <section className="py-12 bg-card border-b border-border">
        <div className="container-custom">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <p className="text-muted-foreground text-sm">Welcome back,</p>
              <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">
                {agentProfile ? `${agentProfile.first_name} ${agentProfile.last_name}` : user.email}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={handleSignOut}
                className="border-border text-muted-foreground"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Dashboard */}
      <section className="section-padding bg-background">
        <div className="container-custom">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Profile Status */}
              {!agentProfile ? (
                <div className="bg-card p-8 rounded-2xl border border-border">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <Sparkles className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h2 className="font-heading text-xl font-semibold text-foreground">
                        Complete Your Agent Profile
                      </h2>
                      <p className="text-muted-foreground mt-1 mb-4">
                        Set up your profile to start receiving bookings and inquiries.
                      </p>
                      <Button asChild className="bg-primary text-primary-foreground">
                        <Link to="/portal/onboarding">
                          Start Setup <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-card p-8 rounded-2xl border border-border">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="font-heading text-xl font-semibold text-foreground">
                      Your Profile
                    </h2>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      agentProfile.is_published 
                        ? "bg-green-500/10 text-green-500"
                        : "bg-yellow-500/10 text-yellow-500"
                    }`}>
                      {agentProfile.is_published ? "Published" : "Draft"}
                    </span>
                  </div>
                  
                  {/* Progress */}
                  <div className="mb-6">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-muted-foreground">Profile completeness</span>
                      <span className="text-primary font-medium">{agentProfile.profile_completeness}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary transition-all duration-500"
                        style={{ width: `${agentProfile.profile_completeness}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <Button asChild variant="outline" className="border-primary text-primary">
                      <Link to="/portal/profile">
                        <User className="w-4 h-4 mr-2" />
                        Edit Profile
                      </Link>
                    </Button>
                    {agentProfile.is_published && (
                      <Button asChild variant="outline" className="border-border">
                        <Link to={`/team/${agentProfile.slug}`} target="_blank">
                          View Public Profile
                        </Link>
                      </Button>
                    )}
                  </div>
                </div>
              )}

              {/* Quick Actions */}
              <div className="grid sm:grid-cols-2 gap-4">
                <Link
                  to="/portal/profile"
                  className="p-6 bg-card rounded-xl border border-border hover:border-primary/50 transition-colors group"
                >
                  <User className="w-8 h-8 text-primary mb-4" />
                  <h3 className="font-heading font-semibold text-foreground group-hover:text-primary transition-colors">
                    Edit Profile
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Update your bio, images, and contact info
                  </p>
                </Link>
                <Link
                  to="/portal/settings"
                  className="p-6 bg-card rounded-xl border border-border hover:border-primary/50 transition-colors group"
                >
                  <Settings className="w-8 h-8 text-secondary mb-4" />
                  <h3 className="font-heading font-semibold text-foreground group-hover:text-primary transition-colors">
                    Booking Settings
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Configure Calendly and contact routing
                  </p>
                </Link>
                <Link
                  to="/portal/inquiries"
                  className="p-6 bg-card rounded-xl border border-border hover:border-primary/50 transition-colors group"
                >
                  <Mail className="w-8 h-8 text-accent mb-4" />
                  <h3 className="font-heading font-semibold text-foreground group-hover:text-primary transition-colors">
                    Inquiries
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    View and manage contact form submissions
                  </p>
                </Link>
                <Link
                  to="/portal/calendar"
                  className="p-6 bg-card rounded-xl border border-border hover:border-primary/50 transition-colors group"
                >
                  <Calendar className="w-8 h-8 text-primary mb-4" />
                  <h3 className="font-heading font-semibold text-foreground group-hover:text-primary transition-colors">
                    Booking Stats
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Track your booking performance
                  </p>
                </Link>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Completion Checklist */}
              <div className="bg-card p-6 rounded-xl border border-border">
                <h3 className="font-heading font-semibold text-foreground mb-4">
                  Getting Started
                </h3>
                <div className="space-y-3">
                  {completionSteps.map((step, index) => (
                    <div key={index} className="flex items-center gap-3">
                      {step.done ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : (
                        <Circle className="w-5 h-5 text-muted-foreground" />
                      )}
                      <span className={step.done ? "text-foreground" : "text-muted-foreground"}>
                        {step.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Help */}
              <div className="bg-card p-6 rounded-xl border border-border">
                <h3 className="font-heading font-semibold text-foreground mb-2">
                  Need Help?
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Contact our team for assistance with your profile or bookings.
                </p>
                <Button asChild variant="outline" className="w-full border-border">
                  <Link to="/contact">Contact Support</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Portal;
