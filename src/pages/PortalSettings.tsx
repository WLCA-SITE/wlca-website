import { useEffect, useState, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Calendar,
  Mail,
  Lock,
  ExternalLink,
  Settings,
  Loader2,
  CheckCircle,
  XCircle,
} from "lucide-react";

const PortalSettings = () => {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileId, setProfileId] = useState<string | null>(null);

  // Form state
  const [calendlyUrl, setCalendlyUrl] = useState("");
  const [contactEmail, setContactEmail] = useState("");

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/auth");
    }
  }, [authLoading, isAuthenticated, navigate]);

  const fetchSettings = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);

      const { data, error } = await supabase
        .from("agent_profiles")
        .select("id, calendly_url, contact_email")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        // No profile yet
        navigate("/portal/onboarding");
        return;
      }

      setProfileId(data.id);
      setCalendlyUrl(data.calendly_url || "");
      setContactEmail(data.contact_email || "");
    } catch (error: unknown) {
      console.error("Error fetching settings:", error);
      toast({
        title: "Error loading settings",
        description: error instanceof Error ? error.message : "Failed to load settings",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [user, toast, navigate]);

  useEffect(() => {
    if (user) {
      fetchSettings();
    }
  }, [user, fetchSettings]);

  const validateCalendlyUrl = (url: string): boolean => {
    if (!url) return true; // Empty is ok
    return url.startsWith("https://calendly.com/");
  };

  const validateEmail = (email: string): boolean => {
    if (!email) return true; // Empty is ok
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const saveCalendly = async () => {
    if (!profileId) return;

    if (!validateCalendlyUrl(calendlyUrl)) {
      toast({
        title: "Invalid URL",
        description: "Calendly URL must start with https://calendly.com/",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from("agent_profiles")
        .update({ calendly_url: calendlyUrl })
        .eq("id", profileId);

      if (error) throw error;

      toast({
        title: "Saved",
        description: "Calendly URL updated successfully.",
      });
    } catch (error: unknown) {
      toast({
        title: "Error saving",
        description: error instanceof Error ? error.message : "Failed to save",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const saveContactEmail = async () => {
    if (!profileId) return;

    if (!validateEmail(contactEmail)) {
      toast({
        title: "Invalid email",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from("agent_profiles")
        .update({ contact_email: contactEmail })
        .eq("id", profileId);

      if (error) throw error;

      toast({
        title: "Saved",
        description: "Contact email updated successfully.",
      });
    } catch (error: unknown) {
      toast({
        title: "Error saving",
        description: error instanceof Error ? error.message : "Failed to save",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const testCalendlyUrl = () => {
    if (calendlyUrl) {
      window.open(calendlyUrl, "_blank");
    }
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

  const calendlyValid = validateCalendlyUrl(calendlyUrl);
  const emailValid = validateEmail(contactEmail);

  return (
    <Layout>
      <section className="py-12 bg-card border-b border-border">
        <div className="container-custom">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <p className="text-muted-foreground text-sm">Settings</p>
              <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">
                Booking & Notifications
              </h1>
            </div>
            <Button asChild variant="outline">
              <Link to="/portal">Back to Portal</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="section-padding bg-background">
        <div className="container-custom grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {/* Calendly Integration */}
            <div className="bg-card p-8 rounded-2xl border border-border">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-heading font-semibold text-foreground">
                    Calendly Integration
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Route bookings to your schedule
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="calendlyUrl">Calendly URL</Label>
                  <Input
                    id="calendlyUrl"
                    type="url"
                    value={calendlyUrl}
                    onChange={(e) => setCalendlyUrl(e.target.value)}
                    placeholder="https://calendly.com/yourusername"
                    className={!calendlyValid ? "border-destructive" : ""}
                  />
                  {calendlyUrl && !calendlyValid && (
                    <div className="flex items-center gap-2 mt-2 text-sm text-destructive">
                      <XCircle className="w-4 h-4" />
                      <span>URL must start with https://calendly.com/</span>
                    </div>
                  )}
                  {calendlyUrl && calendlyValid && (
                    <div className="flex items-center gap-2 mt-2 text-sm text-green-500">
                      <CheckCircle className="w-4 h-4" />
                      <span>Valid Calendly URL</span>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground mt-2">
                    Add your Calendly link to enable booking on your profile. This will appear as
                    a "Book a Consultation" button.
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={saveCalendly}
                    disabled={saving || !calendlyValid}
                    className="bg-primary"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save Calendly URL"
                    )}
                  </Button>
                  {calendlyUrl && calendlyValid && (
                    <Button variant="outline" onClick={testCalendlyUrl}>
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Test Link
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Inquiry Routing */}
            <div className="bg-card p-8 rounded-2xl border border-border">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center">
                  <Mail className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <h2 className="font-heading font-semibold text-foreground">Inquiry Routing</h2>
                  <p className="text-sm text-muted-foreground">
                    Choose where contact form submissions go
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="contactEmail">Contact Email</Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="inquiries@youremail.com"
                    className={contactEmail && !emailValid ? "border-destructive" : ""}
                  />
                  {contactEmail && !emailValid && (
                    <div className="flex items-center gap-2 mt-2 text-sm text-destructive">
                      <XCircle className="w-4 h-4" />
                      <span>Please enter a valid email address</span>
                    </div>
                  )}
                  {contactEmail && emailValid && (
                    <div className="flex items-center gap-2 mt-2 text-sm text-green-500">
                      <CheckCircle className="w-4 h-4" />
                      <span>Valid email address</span>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground mt-2">
                    Inquiries submitted through your profile will be routed to this email address.
                  </p>
                </div>

                <Button
                  onClick={saveContactEmail}
                  disabled={saving || !emailValid}
                  className="bg-primary"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Contact Email"
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-card p-6 rounded-2xl border border-border">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                  <Settings className="w-5 h-5 text-foreground" />
                </div>
                <h3 className="font-heading font-semibold text-foreground">Account</h3>
              </div>
              <div className="space-y-3 text-sm text-muted-foreground">
                <div className="flex items-start gap-2">
                  <Lock className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <p>Security and password resets are handled via Supabase Auth.</p>
                </div>
                <div className="flex items-start gap-2">
                  <ExternalLink className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <p>Email change support coming in Phase 2.</p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-border">
                <p className="text-sm text-foreground mb-2">Current account:</p>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
              </div>
            </div>

            {/* Help Card */}
            <div className="bg-card p-6 rounded-2xl border border-border">
              <h3 className="font-heading font-semibold text-foreground mb-2">
                Need Help?
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Contact our team for assistance with settings or integrations.
              </p>
              <Button asChild variant="outline" className="w-full">
                <Link to="/contact">Contact Support</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default PortalSettings;
