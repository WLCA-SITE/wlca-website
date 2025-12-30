import { NavLink } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CampaignCard } from "@/components/client/CampaignCard";
import { ActivityFeed } from "@/components/client/ActivityFeed";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

const ClientDashboard = () => {
  const { user } = useAuth();

  const {
    data: campaigns,
    isLoading: campaignsLoading,
    isError: campaignsError,
    refetch: refetchCampaigns,
  } = useQuery({
    queryKey: ["campaigns", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("campaigns")
        .select(`
          *,
          assigned_agent:agent_profiles(first_name, last_name, email),
          milestones:campaign_milestones(id, status)
        `)
        .eq("user_id", user!.id)
        .eq("status", "active")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data || [];
    },
  });

  const {
    data: activity,
    isLoading: activityLoading,
    isError: activityError,
    refetch: refetchActivity,
  } = useQuery({
    queryKey: ["activity", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data: userCampaigns, error: campaignsError } = await supabase
        .from("campaigns")
        .select("id")
        .eq("user_id", user!.id);

      if (campaignsError) throw campaignsError;

      const campaignIds = userCampaigns?.map((c) => c.id) || [];
      if (!campaignIds.length) return [];

      const { data, error } = await supabase
        .from("campaign_activity")
        .select("*, campaign:campaigns(name)")
        .in("campaign_id", campaignIds)
        .order("created_at", { ascending: false })
        .limit(10);

      if (error) throw error;
      return data || [];
    },
  });

  const activeCampaigns = campaigns?.length || 0;
  const totalMilestones =
    campaigns?.reduce((acc, c) => acc + (c.milestones?.length || 0), 0) || 0;
  const completedMilestones =
    campaigns?.reduce(
      (acc, c) =>
        acc + (c.milestones?.filter((m) => m.status === "completed").length || 0),
      0
    ) || 0;
  const activityCount = activity?.length || 0;

  const renderCampaigns = () => {
    if (campaignsLoading) {
      return (
        <div className="grid gap-4 md:grid-cols-2">
          {[...Array(2)].map((_, idx) => (
            <Card key={idx} className="p-4 space-y-3">
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-2 w-full" />
              <Skeleton className="h-10 w-full" />
            </Card>
          ))}
        </div>
      );
    }

    if (campaignsError) {
      return (
        <Card className="p-4 space-y-3">
          <p className="text-sm text-destructive">Failed to load campaigns.</p>
          <Button variant="outline" size="sm" onClick={() => refetchCampaigns()}>
            Retry
          </Button>
        </Card>
      );
    }

    if (!campaigns?.length) {
      return (
        <Card className="p-6 text-center">
          <p className="text-sm font-semibold text-foreground">No campaigns yet</p>
          <p className="text-sm text-muted-foreground">
            Your campaigns will appear here once your subscription is active.
          </p>
        </Card>
      );
    }

    return (
      <div className="grid gap-4 md:grid-cols-2">
        {campaigns.map((campaign) => (
          <CampaignCard key={campaign.id} campaign={campaign} />
        ))}
      </div>
    );
  };

  const renderActivity = () => {
    if (activityLoading) {
      return (
        <Card className="p-4 space-y-3">
          {[...Array(3)].map((_, idx) => (
            <div key={idx} className="space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </Card>
      );
    }

    if (activityError) {
      return (
        <Card className="p-4 space-y-3">
          <p className="text-sm text-destructive">Failed to load activity.</p>
          <Button variant="outline" size="sm" onClick={() => refetchActivity()}>
            Retry
          </Button>
        </Card>
      );
    }

    return <ActivityFeed activities={activity || []} />;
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

      <section className="space-y-2">
        <h1 className="text-3xl font-heading font-semibold">Welcome back</h1>
        <p className="text-muted-foreground">Your campaigns and activity at a glance.</p>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <Card className="p-4 space-y-1">
          <p className="text-sm text-muted-foreground">Active campaigns</p>
          <p className="text-3xl font-semibold text-foreground">{activeCampaigns}</p>
        </Card>
        <Card className="p-4 space-y-1">
          <p className="text-sm text-muted-foreground">Deliverables completed</p>
          <p className="text-3xl font-semibold text-foreground">{completedMilestones}</p>
        </Card>
        <Card className="p-4 space-y-1">
          <p className="text-sm text-muted-foreground">This month’s activity</p>
          <p className="text-3xl font-semibold text-foreground">
            {activityCount || "—"}
          </p>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-semibold text-foreground">Campaigns</h2>
          {renderCampaigns()}
        </div>
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-foreground">Recent Activity</h2>
          {renderActivity()}
        </div>
      </section>
    </main>
  );
};

export default ClientDashboard;
