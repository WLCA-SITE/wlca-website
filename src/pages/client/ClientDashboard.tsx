import { NavLink } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { CampaignCard } from "@/components/client/CampaignCard";
import { ActivityFeed } from "@/components/client/ActivityFeed";

const mockCampaigns = [
  {
    id: "camp_1",
    name: "Podcast Visibility Sprint",
    status: "active",
    tier_id: "Apex",
    assigned_agent: { first_name: "Heather", last_name: "Wing" },
    milestones: [
      { status: "completed" },
      { status: "in_progress" },
      { status: "pending" },
    ],
  },
  {
    id: "camp_2",
    name: "Editorial Placement Runway",
    status: "in_progress",
    tier_id: "Foundation",
    assigned_agent: { first_name: "Michael", last_name: "Chen" },
    milestones: [{ status: "completed" }, { status: "completed" }, { status: "in_progress" }],
  },
];

const mockActivity = [
  {
    id: "act_1",
    activity_type: "milestone",
    title: "Press release approved",
    description: "Final copy approved by client",
    created_at: new Date().toISOString(),
  },
  {
    id: "act_2",
    activity_type: "note",
    title: "Interview booked",
    description: "Podcast slot confirmed for next Tuesday",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
];

const ClientDashboard = () => {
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
          <p className="text-3xl font-semibold text-foreground">2</p>
        </Card>
        <Card className="p-4 space-y-1">
          <p className="text-sm text-muted-foreground">Deliverables completed</p>
          <p className="text-3xl font-semibold text-foreground">5</p>
        </Card>
        <Card className="p-4 space-y-1">
          <p className="text-sm text-muted-foreground">This month’s activity</p>
          <p className="text-3xl font-semibold text-foreground">12</p>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-semibold text-foreground">Campaigns</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {mockCampaigns.map((campaign) => (
              <CampaignCard key={campaign.id} campaign={campaign} />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-foreground">Recent Activity</h2>
          <ActivityFeed activities={mockActivity} />
        </div>
      </section>
    </main>
  );
};

export default ClientDashboard;
