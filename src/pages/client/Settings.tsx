import { NavLink } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { User, Mail, Building2, Briefcase, Globe, CheckCircle2 } from "lucide-react";

const Settings = () => {
  const { user } = useAuth();

  const {
    data: profile,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["partner-profile", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("partner_profiles")
        .select("*")
        .eq("user_id", user!.id)
        .single();

      if (error) throw error;
      return data;
    },
  });

  const renderProfile = () => {
    if (isLoading) {
      return (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      );
    }

    if (isError) {
      return (
        <Card className="p-4 space-y-3">
          <p className="text-sm text-destructive">Failed to load profile.</p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </Card>
      );
    }

    if (!profile) {
      return (
        <Card className="p-6 text-center">
          <p className="text-sm font-semibold text-foreground">No profile found</p>
          <p className="text-sm text-muted-foreground">
            Your profile will be created automatically.
          </p>
        </Card>
      );
    }

    return (
      <div className="space-y-6">
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Account Information</h2>
            <Badge
              variant={profile.account_status === "active" ? "default" : "secondary"}
              className="capitalize"
            >
              {profile.account_status === "active" && (
                <CheckCircle2 className="w-3 h-3 mr-1" />
              )}
              {profile.account_status}
            </Badge>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <User className="w-4 h-4" />
                <span>Contact Name</span>
              </div>
              <p className="text-foreground font-medium">
                {profile.contact_name || "—"}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="w-4 h-4" />
                <span>Email Address</span>
              </div>
              <p className="text-foreground font-medium">{user?.email || "—"}</p>
            </div>

            {profile.company_name && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Building2 className="w-4 h-4" />
                  <span>Company Name</span>
                </div>
                <p className="text-foreground font-medium">{profile.company_name}</p>
              </div>
            )}

            {profile.industry && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Briefcase className="w-4 h-4" />
                  <span>Industry</span>
                </div>
                <p className="text-foreground font-medium">{profile.industry}</p>
              </div>
            )}

            {profile.website && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Globe className="w-4 h-4" />
                  <span>Website</span>
                </div>
                <a
                  href={profile.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground font-medium hover:text-primary transition-colors"
                >
                  {profile.website}
                </a>
              </div>
            )}
          </div>

          <div className="pt-4 border-t text-xs text-muted-foreground">
            Account created: {new Date(profile.created_at).toLocaleDateString()}
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="text-lg font-semibold text-foreground">Preferences</h2>
          <p className="text-sm text-muted-foreground">
            Additional settings and preferences will be available here.
          </p>
          <div className="space-y-3">
            <Button variant="outline" disabled>
              Change Password (coming soon)
            </Button>
            <Button variant="outline" disabled>
              Notification Preferences (coming soon)
            </Button>
          </div>
        </Card>
      </div>
    );
  };

  return (
    <main className="container-custom py-10 space-y-8">
      <nav className="flex gap-4 border-b pb-3">
        <NavLink to="/client/dashboard" className="text-sm font-medium">
          Dashboard
        </NavLink>
        <NavLink to="/client/billing" className="text-sm font-medium">
          Billing
        </NavLink>
        <NavLink to="/client/ala-carte" className="text-sm font-medium">
          Services
        </NavLink>
        <NavLink to="/client/settings" className="text-sm font-medium">
          Settings
        </NavLink>
      </nav>

      <div className="space-y-2">
        <h1 className="text-3xl font-heading font-semibold">Account Settings</h1>
        <p className="text-muted-foreground">Manage your profile and preferences.</p>
      </div>

      {renderProfile()}
    </main>
  );
};

export default Settings;
