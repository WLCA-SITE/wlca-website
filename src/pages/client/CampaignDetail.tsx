import { useMemo, useState } from "react";
import { NavLink, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ActivityFeed } from "@/components/client/ActivityFeed";
import { MilestoneList } from "@/components/client/MilestoneList";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { statusColors } from "@/components/client/status";
import { Mail, Phone, UserRound } from "lucide-react";

const CampaignDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [tab, setTab] = useState("milestones");

  const {
    data: campaign,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["campaign", id],
    enabled: !!id && !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("campaigns")
        .select(`
          *,
          assigned_agent:agent_profiles(*),
          milestones:campaign_milestones(*),
          activity:campaign_activity(*),
          subscription:stripe_subscriptions(*)
        `)
        .eq("id", id)
        .single();

      if (error) throw error;
      return data;
    },
  });

  const statusBadge = useMemo(() => {
    const color = campaign?.status ? statusColors[campaign.status] : "bg-muted text-foreground";
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${color}`}>
        {campaign?.status || "unknown"}
      </span>
    );
  }, [campaign]);

  if (isLoading) {
    return (
      <main className="container-custom py-10 space-y-6">
        <Skeleton className="h-6 w-1/3" />
        <Skeleton className="h-4 w-1/2" />
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-40 w-full lg:col-span-2" />
          <Skeleton className="h-40 w-full" />
        </div>
        <Skeleton className="h-96 w-full" />
      </main>
    );
  }

  if (isError || !campaign) {
    return (
      <main className="container-custom py-10 space-y-6">
        <p className="text-destructive">Failed to load campaign.</p>
        <Button variant="outline" onClick={() => refetch()}>
          Retry
        </Button>
      </main>
    );
  }

  return (
    <main className="container-custom py-10 space-y-6">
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

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-heading font-semibold">{campaign.name}</h1>
          <p className="text-muted-foreground">Tier: {campaign.tier_id || "—"}</p>
        </div>
        {statusBadge}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-4 lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Campaign Overview</h2>
            {statusBadge}
          </div>
          <div className="grid sm:grid-cols-3 gap-3 text-sm text-muted-foreground">
            <div>
              <p className="text-xs uppercase tracking-wide">Created</p>
              <p className="text-foreground">
                {campaign.created_at
                  ? new Date(campaign.created_at).toLocaleDateString()
                  : "—"}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide">Start Date</p>
              <p className="text-foreground">
                {campaign.start_date ? new Date(campaign.start_date).toLocaleDateString() : "—"}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide">End Date</p>
              <p className="text-foreground">
                {campaign.end_date ? new Date(campaign.end_date).toLocaleDateString() : "—"}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4 space-y-3">
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <UserRound className="h-4 w-4" /> Assigned Agent
          </h3>
          {campaign.assigned_agent ? (
            <div className="space-y-1 text-sm">
              <p className="font-medium text-foreground">
                {campaign.assigned_agent.first_name} {campaign.assigned_agent.last_name}
              </p>
              {campaign.assigned_agent.email && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="h-4 w-4" />
                  <span>{campaign.assigned_agent.email}</span>
                </div>
              )}
              {campaign.assigned_agent.phone && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="h-4 w-4" />
                  <span>{campaign.assigned_agent.phone}</span>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No agent assigned yet.</p>
          )}
        </Card>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="milestones">Milestones</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="details">Details</TabsTrigger>
        </TabsList>

        <TabsContent value="milestones">
          <MilestoneList milestones={campaign.milestones || []} />
        </TabsContent>

        <TabsContent value="activity">
          <ActivityFeed activities={campaign.activity || []} />
        </TabsContent>

        <TabsContent value="details">
          <Card className="p-4 space-y-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Badge variant="outline">Campaign ID</Badge>
              <span className="text-foreground">{campaign.id}</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline">Tier</Badge>
              <span className="text-foreground">{campaign.tier_id || "—"}</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline">Subscription</Badge>
              <span className="text-foreground">
                {campaign.subscription?.status || "No subscription"}
              </span>
            </div>
            {campaign.notes && <p className="text-foreground">Notes: {campaign.notes}</p>}
          </Card>
        </TabsContent>
      </Tabs>
    </main>
  );
};

export default CampaignDetail;
