import { useCallback, useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Mail,
  Inbox,
  Shield,
  Loader2,
  ExternalLink,
  Copy,
} from "lucide-react";

interface Inquiry {
  id: string;
  name: string;
  email: string;
  inquiry_type: string | null;
  message: string | null;
  created_at: string;
  status: string;
}

const PortalInquiries = () => {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [profileSlug, setProfileSlug] = useState<string>("");
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/auth");
    }
  }, [authLoading, isAuthenticated, navigate]);

  const fetchInquiries = useCallback(
    async (profileId: string) => {
      try {
        setInquiriesLoading(true);
        const { data, error } = await supabase
          .from("inquiries")
          .select("id, name, email, inquiry_type, message, created_at, status")
          .eq("agent_id", profileId)
          .order("created_at", { ascending: false });

        if (error) throw error;
        setInquiries(data ?? []);
      } catch (error: unknown) {
        console.error("Error fetching inquiries:", error);
        toast({
          title: "Error loading inquiries",
          description: error instanceof Error ? error.message : "Failed to load inquiries",
          variant: "destructive",
        });
      } finally {
        setInquiriesLoading(false);
      }
    },
    [toast]
  );

  const fetchProfile = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);

      const { data: profileData, error: profileError } = await supabase
        .from("agent_profiles")
        .select("id, slug")
        .eq("user_id", user.id)
        .maybeSingle();

      if (profileError) throw profileError;

      if (!profileData) {
        navigate("/portal/onboarding");
        return;
      }

      setProfileSlug(profileData.slug);
      fetchInquiries(profileData.id);
    } catch (error: unknown) {
      console.error("Error fetching profile:", error);
      toast({
        title: "Error loading profile",
        description: error instanceof Error ? error.message : "Failed to load profile",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [user, navigate, toast, fetchInquiries]);

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user, fetchProfile]);

  const copyProfileLink = () => {
    const link = `${window.location.origin}/team/${profileSlug}`;
    navigator.clipboard.writeText(link);
    toast({
      title: "Link copied",
      description: "Your profile link has been copied to clipboard.",
    });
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
            <h1 className="font-h3-h6 text-2xl md:text-3xl font-bold text-foreground">
              Messages and Bookings
            </h1>
          </div>
          <Button asChild variant="outline">
            <Link to="/portal">Back to Portal</Link>
          </Button>
        </div>
      </section>

      <section className="section-padding bg-background">
        <div className="container-custom grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            {inquiriesLoading ? (
              <div className="bg-card p-10 rounded-2xl border border-border text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
                <p className="text-muted-foreground">Loading inquiries...</p>
              </div>
            ) : inquiries.length === 0 ? (
              <div className="bg-card p-10 rounded-2xl border border-border text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                  <Inbox className="w-7 h-7 text-primary" />
                </div>
                <h2 className="font-h3-h6 text-xl font-semibold text-foreground mb-2">
                  No inquiries yet
                </h2>
                <p className="text-muted-foreground max-w-md mx-auto mb-6">
                  Share your profile link to start receiving inquiries.
                </p>
                <Button onClick={copyProfileLink} variant="outline" className="border-primary text-primary">
                  <Copy className="w-4 h-4 mr-2" />
                  Copy Profile Link
                </Button>
              </div>
            ) : (
              <div className="bg-card p-6 rounded-2xl border border-border space-y-4">
                {inquiries.map((inquiry) => (
                  <div key={inquiry.id} className="p-4 rounded-xl border border-border hover:border-primary/50 transition-colors">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-h3-h6 font-semibold text-foreground">
                          {inquiry.name} <span className="text-sm text-muted-foreground">({inquiry.email})</span>
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {inquiry.inquiry_type || "General Inquiry"} • {new Date(inquiry.created_at).toLocaleString()}
                        </p>
                      </div>
                      <span className="text-xs px-2 py-1 rounded-full bg-secondary/20 text-secondary-foreground">
                        {inquiry.status}
                      </span>
                    </div>
                    {inquiry.message && (
                      <p className="text-sm text-muted-foreground mt-3 whitespace-pre-wrap">
                        {inquiry.message}
                      </p>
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
                <h3 className="font-h3-h6 font-semibold text-foreground">Routing</h3>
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
                <h3 className="font-h3-h6 font-semibold text-foreground">Share Profile</h3>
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
                <h3 className="font-h3-h6 font-semibold text-foreground">Privacy</h3>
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
