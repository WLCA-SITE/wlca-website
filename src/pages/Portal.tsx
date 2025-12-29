import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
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
  Sparkles,
  Trash2,
  Edit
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
  const [deleteStep, setDeleteStep] = useState(0);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [hasSavedOnboarding, setHasSavedOnboarding] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  // Helper function to format display name
  const getDisplayName = () => {
    if (agentProfile) {
      return `${agentProfile.first_name} ${agentProfile.last_name}`;
    }
    // Fallback: capitalize email username
    if (user?.email) {
      const username = user.email.split('@')[0];
      // Capitalize first letter and add space before capitals (e.g., "brendenwing" -> "Brenden Wing")
      return username
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, str => str.toUpperCase())
        .trim();
    }
    return "Agent";
  };

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate("/auth");
    }
  }, [loading, isAuthenticated, navigate]);

  // Check for saved onboarding data
  useEffect(() => {
    const STORAGE_KEY = "westlevy_onboarding_draft";
    try {
      const savedData = localStorage.getItem(STORAGE_KEY);
      if (savedData) {
        const parsed = JSON.parse(savedData);
        // Check if data is recent (within last 7 days)
        const timestamp = parsed.timestamp ? new Date(parsed.timestamp) : null;
        const isRecent = timestamp && (Date.now() - timestamp.getTime()) < 7 * 24 * 60 * 60 * 1000;
        setHasSavedOnboarding(isRecent && !!parsed.formData);
      }
    } catch (error) {
      console.error("Failed to check onboarding data:", error);
    }
  }, [agentProfile]);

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

  const handleDeleteProfile = async () => {
    if (!agentProfile || deleteConfirmText !== "DELETE") return;

    try {
      // Delete agent profile (cascades to media, socials, sections, portfolio)
      const { error } = await supabase
        .from("agent_profiles")
        .delete()
        .eq("id", agentProfile.id);

      if (error) throw error;

      toast({
        title: "Profile deleted",
        description: "Your profile has been permanently deleted.",
      });

      setDeleteStep(0);
      setDeleteConfirmText("");
      setAgentProfile(null); // Clear profile state
    } catch (error: unknown) {
      toast({
        title: "Error deleting profile",
        description: error instanceof Error ? error.message : "Failed to delete profile",
        variant: "destructive",
      });
    }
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
              <p className="text-muted-foreground text-sm">
                {agentProfile ? "Welcome back," : "Hello,"}
              </p>
              <h1 className="font-h3-h6 text-2xl md:text-3xl font-bold text-foreground">
                {agentProfile?.first_name || getDisplayName()}
              </h1>
              {agentProfile && agentProfile.profile_completeness < 100 && (
                <p className="text-sm text-muted-foreground mt-1">
                  Your profile is {agentProfile.profile_completeness}% complete
                </p>
              )}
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
                      <h2 className="font-h3-h6 text-xl font-semibold text-foreground">
                        Complete Your Agent Profile
                      </h2>
                      <p className="text-muted-foreground mt-1 mb-4">
                        {hasSavedOnboarding
                          ? "You have saved progress. Continue where you left off to complete your profile."
                          : "Set up your profile to start receiving bookings and inquiries."}
                      </p>
                      {hasSavedOnboarding && (
                        <p className="text-xs text-green-600 dark:text-green-400 mb-4 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          Your progress is saved and ready to resume
                        </p>
                      )}
                      <Button asChild className="bg-primary text-primary-foreground">
                        <Link to="/portal/onboarding">
                          {hasSavedOnboarding ? (
                            <>
                              <ArrowRight className="w-4 h-4 mr-2" />
                              Resume Setup
                            </>
                          ) : (
                            <>
                              Start Setup <ArrowRight className="w-4 h-4 ml-2" />
                            </>
                          )}
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-card p-8 rounded-2xl border border-border">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="font-h3-h6 text-xl font-semibold text-foreground">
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
                    {agentProfile.profile_completeness < 100 && (
                      <Button asChild className="bg-primary">
                        <Link to="/portal/onboarding">
                          <ArrowRight className="w-4 h-4 mr-2" />
                          Resume Onboarding
                        </Link>
                      </Button>
                    )}
                    <Button asChild variant="outline" className="border-primary text-primary">
                      <Link to="/portal/profile">
                        <Edit className="w-4 h-4 mr-2" />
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

                    {/* Delete Profile Dialog */}
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" className="border-destructive text-destructive">
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete Profile
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            {deleteStep === 0 && "Delete your profile?"}
                            {deleteStep === 1 && "Are you absolutely sure?"}
                            {deleteStep === 2 && "Final confirmation"}
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            {deleteStep === 0 && (
                              <>
                                This will permanently delete your profile, including all images, portfolio items, and sections. This action cannot be undone.
                              </>
                            )}
                            {deleteStep === 1 && (
                              <>
                                All your data will be lost forever. Your profile link will no longer work and all inquiries will be inaccessible.
                              </>
                            )}
                            {deleteStep === 2 && (
                              <>
                                <p className="mb-4">Type <strong>DELETE</strong> below to confirm deletion:</p>
                                <Input
                                  value={deleteConfirmText}
                                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                                  placeholder="Type DELETE"
                                  className="font-mono"
                                />
                              </>
                            )}
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel onClick={() => { setDeleteStep(0); setDeleteConfirmText(""); }}>
                            Cancel
                          </AlertDialogCancel>
                          {deleteStep < 2 ? (
                            <AlertDialogAction onClick={() => setDeleteStep(deleteStep + 1)} className="bg-destructive">
                              Continue
                            </AlertDialogAction>
                          ) : (
                            <AlertDialogAction
                              onClick={handleDeleteProfile}
                              disabled={deleteConfirmText !== "DELETE"}
                              className="bg-destructive"
                            >
                              Delete Forever
                            </AlertDialogAction>
                          )}
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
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
                  <h3 className="font-h3-h6 font-semibold text-foreground group-hover:text-primary transition-colors">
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
                  <h3 className="font-h3-h6 font-semibold text-foreground group-hover:text-primary transition-colors">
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
                  <h3 className="font-h3-h6 font-semibold text-foreground group-hover:text-primary transition-colors">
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
                  <h3 className="font-h3-h6 font-semibold text-foreground group-hover:text-primary transition-colors">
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
                <h3 className="font-h3-h6 font-semibold text-foreground mb-4">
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
                <h3 className="font-h3-h6 font-semibold text-foreground mb-2">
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
