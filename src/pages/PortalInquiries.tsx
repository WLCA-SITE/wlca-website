import { useEffect, useState, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Mail,
  Inbox,
  ArrowRight,
  Shield,
  Loader2,
  ExternalLink,
  Copy,
  Clock,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";

interface Inquiry {
  id: string;
  name: string;
  email: string;
  message: string;
  inquiry_type: string | null;
  created_at: string;
}

const PortalInquiries = () => {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [profileSlug, setProfileSlug] = useState<string>("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/auth");
    }
  }, [authLoading, isAuthenticated, navigate]);

  const fetchInquiries = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);

      // First get the agent profile
      const { data: profileData, error: profileError } = await supabase
        .from("agent_profiles")
        .select("id, slug")
        .eq("user_id", user.id)
        .maybeSingle();

      if (profileError) throw profileError;

      if (!profileData) {
        // No profile yet
        navigate("/portal/onboarding");
        return;
      }

      setProfileSlug(profileData.slug);

      // Fetch inquiries for this agent
      const { data: inquiriesData, error: inquiriesError } = await supabase
        .from("inquiries")
        .select("*")
        .eq("agent_id", profileData.id)
        .order("created_at", { ascending: false });

      if (inquiriesError) throw inquiriesError;

      setInquiries(inquiriesData || []);
    } catch (error: unknown) {
      console.error("Error fetching inquiries:", error);
      toast({
        title: "Error loading inquiries",
        description: error instanceof Error ? error.message : "Failed to load inquiries",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [user, toast, navigate]);

  useEffect(() => {
    if (user) {
      fetchInquiries();
    }
  }, [user, fetchInquiries]);

  const copyProfileLink = () => {
    const link = `${window.location.origin}/team/${profileSlug}`;
    navigator.clipboard.writeText(link);
    toast({
      title: "Link copied",
      description: "Your profile link has been copied to clipboard.",
    });
  };

  const toggleExpanded = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  if (authLoading || loading) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <section className="py-12 bg-card border-b border-border">
        <div className="container-custom flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-muted-foreground text-sm">Inquiries</p>
            <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">
              Messages and Bookings
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {inquiries.length} {inquiries.length === 1 ? "inquiry" : "inquiries"} total
            </p>
          </div>
          <Button asChild variant="outline">
            <Link to="/portal">Back to Portal</Link>
          </Button>
        </div>
      </section>

      <section className="section-padding bg-background">
        <div className="container-custom grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            {inquiries.length === 0 ? (
              /* Empty State */
              <div className="bg-card p-10 rounded-2xl border border-border text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                  <Inbox className="w-7 h-7 text-primary" />
                </div>
                <h2 className="font-heading text-xl font-semibold text-foreground mb-2">
                  No inquiries yet
                </h2>
                <p className="text-muted-foreground max-w-md mx-auto mb-6">
                  Once people submit the contact form on your profile, their inquiries will appear
                  here.
                </p>
                <Button onClick={copyProfileLink} variant="outline" className="border-primary text-primary">
                  <Copy className="w-4 h-4 mr-2" />
                  Copy Profile Link
                </Button>
              </div>
            ) : (
              /* Inquiries List */
              <div className="space-y-4">
                {inquiries.map((inquiry) => (
                  <div
                    key={inquiry.id}
                    className="bg-card rounded-xl border border-border overflow-hidden hover:border-primary/50 transition-colors"
                  >
                    <div
                      className="p-6 cursor-pointer"
                      onClick={() => toggleExpanded(inquiry.id)}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-heading font-semibold text-foreground">
                              {inquiry.name}
                            </h3>
                            {inquiry.inquiry_type && (
                              <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">
                                {inquiry.inquiry_type}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                            <a
                              href={`mailto:${inquiry.email}`}
                              className="hover:text-primary flex items-center gap-1"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Mail className="w-3 h-3" />
                              {inquiry.email}
                            </a>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatDistanceToNow(new Date(inquiry.created_at), {
                                addSuffix: true,
                              })}
                            </span>
                          </div>
                          {expandedId !== inquiry.id && (
                            <p className="text-muted-foreground line-clamp-2">
                              {inquiry.message}
                            </p>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleExpanded(inquiry.id)}
                        >
                          {expandedId === inquiry.id ? "Hide" : "View"}
                        </Button>
                      </div>
                    </div>

                    {expandedId === inquiry.id && (
                      <div className="px-6 pb-6 border-t border-border pt-4 bg-muted/30">
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-medium text-foreground mb-2">Full Message:</h4>
                            <p className="text-muted-foreground whitespace-pre-wrap">
                              {inquiry.message}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <Button
                              size="sm"
                              asChild
                              className="bg-primary text-primary-foreground"
                            >
                              <a href={`mailto:${inquiry.email}`}>
                                <Mail className="w-4 h-4 mr-2" />
                                Reply via Email
                              </a>
                            </Button>
                            <span className="text-xs text-muted-foreground">
                              Received {format(new Date(inquiry.created_at), "PPP 'at' p")}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-card p-6 rounded-2xl border border-border">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center">
                  <Mail className="w-5 h-5 text-secondary" />
                </div>
                <h3 className="font-heading font-semibold text-foreground">Routing</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Configure your preferred destination email in Settings. Inquiries will be routed
                there automatically.
              </p>
              <Button asChild variant="outline" className="w-full">
                <Link to="/portal/settings">Open Settings</Link>
              </Button>
            </div>

            <div className="bg-card p-6 rounded-2xl border border-border">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <ExternalLink className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-heading font-semibold text-foreground">Share Profile</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Share your profile link to start receiving inquiries.
              </p>
              <Button onClick={copyProfileLink} variant="outline" className="w-full border-primary text-primary">
                <Copy className="w-4 h-4 mr-2" />
                Copy Link
              </Button>
            </div>

            <div className="bg-card p-6 rounded-2xl border border-border">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                  <Shield className="w-5 h-5 text-foreground" />
                </div>
                <h3 className="font-heading font-semibold text-foreground">Privacy</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Personal contact details stay private to authenticated agents. Public forms only
                expose what you choose to share.
              </p>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default PortalInquiries;
