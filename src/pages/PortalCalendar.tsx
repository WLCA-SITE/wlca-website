import { useEffect, useState, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Calendar,
  BarChart,
  Sparkles,
  Loader2,
  CheckCircle,
  XCircle,
  ExternalLink,
} from "lucide-react";

const PortalCalendar = () => {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [calendlyUrl, setCalendlyUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/auth");
    }
  }, [authLoading, isAuthenticated, navigate]);

  const fetchCalendlyStatus = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);

      const { data, error } = await supabase
        .from("agent_profiles")
        .select("calendly_url")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        navigate("/portal/onboarding");
        return;
      }

      setCalendlyUrl(data.calendly_url);
    } catch (error: unknown) {
      console.error("Error fetching Calendly status:", error);
      toast({
        title: "Error loading status",
        description: error instanceof Error ? error.message : "Failed to load status",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [user, toast, navigate]);

  useEffect(() => {
    if (user) {
      fetchCalendlyStatus();
    }
  }, [user, fetchCalendlyStatus]);

  if (authLoading || loading) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  const isConnected = calendlyUrl && calendlyUrl.startsWith("https://calendly.com/");

  return (
    <Layout>
      <section className="py-12 bg-card border-b border-border">
        <div className="container-custom flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-muted-foreground text-sm">Bookings</p>
            <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">
              Calendar & Performance
            </h1>
          </div>
          <Button asChild variant="outline">
            <Link to="/portal">Back to Portal</Link>
          </Button>
        </div>
      </section>

      <section className="section-padding bg-background">
        <div className="container-custom grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {/* Connection Status */}
            <div className="bg-card p-8 rounded-2xl border border-border">
              <h2 className="font-heading text-xl font-semibold mb-6">Calendly Connection</h2>
              <div className="flex items-start gap-4">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    isConnected ? "bg-green-500/10" : "bg-yellow-500/10"
                  }`}
                >
                  {isConnected ? (
                    <CheckCircle className="w-6 h-6 text-green-500" />
                  ) : (
                    <XCircle className="w-6 h-6 text-yellow-500" />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-foreground mb-2">
                    {isConnected ? "Calendly Connected" : "Calendly Not Connected"}
                  </h3>
                  {isConnected ? (
                    <div className="space-y-3">
                      <p className="text-sm text-muted-foreground">
                        Your Calendly link is active and visitors can book consultations through
                        your profile.
                      </p>
                      <div className="flex gap-3">
                        <Button variant="outline" size="sm" asChild>
                          <a href={calendlyUrl!} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="w-4 h-4 mr-2" />
                            Open Calendly
                          </a>
                        </Button>
                        <Button variant="outline" size="sm" asChild>
                          <Link to="/portal/settings">Update URL</Link>
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-sm text-muted-foreground">
                        Connect your Calendly account to enable bookings on your profile.
                      </p>
                      <Button asChild className="bg-primary">
                        <Link to="/portal/settings">Connect Calendly</Link>
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Analytics Placeholder */}
            <div className="bg-card p-10 rounded-2xl border border-border text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                <BarChart className="w-7 h-7 text-primary" />
              </div>
              <h2 className="font-heading text-xl font-semibold text-foreground mb-2">
                Booking Analytics Coming in Phase 2
              </h2>
              <p className="text-muted-foreground max-w-md mx-auto">
                Track your booking performance, response times, and conversion rates. We'll
                integrate Calendly webhooks to show real-time booking statistics.
              </p>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-card p-6 rounded-2xl border border-border">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center">
                  <BarChart className="w-5 h-5 text-secondary" />
                </div>
                <h3 className="font-heading font-semibold text-foreground">Future Metrics</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Phase 2 will include:
              </p>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  <span>Total bookings per week/month</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  <span>Conversion rate from views to bookings</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  <span>Average response time</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  <span>Popular time slots</span>
                </li>
              </ul>
            </div>

            <div className="bg-card p-6 rounded-2xl border border-border">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-accent" />
                </div>
                <h3 className="font-heading font-semibold text-foreground">
                  Feature Requests
                </h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Tell us what booking insights matter most and we'll prioritize them.
              </p>
              <Button asChild variant="outline" className="w-full">
                <Link to="/contact">Request a Metric</Link>
              </Button>
            </div>

            <div className="bg-card p-6 rounded-2xl border border-border">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-heading font-semibold text-foreground">Calendly Dashboard</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                View your full booking calendar and availability in Calendly.
              </p>
              {isConnected ? (
                <Button variant="outline" className="w-full" asChild>
                  <a href={calendlyUrl!} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Open Calendly
                  </a>
                </Button>
              ) : (
                <Button variant="outline" className="w-full" asChild>
                  <Link to="/portal/settings">Connect First</Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default PortalCalendar;
