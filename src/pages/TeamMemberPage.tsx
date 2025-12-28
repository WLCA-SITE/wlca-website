/**
 * TeamMemberPage
 *
 * Route: /team/:slug
 *
 * Fetches agent data from Supabase and renders the canonical AgentPage.
 * This page is backend-driven but layout-locked.
 */

import { useParams, Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { useAgentProfile } from "@/hooks/useAgentProfile";
import { useAgents } from "@/hooks/useAgents";
import { toCanonicalAgent } from "@/types/agent";
import { AgentPage } from "@/components/agents/AgentPage";
import type { Agent } from "@/types/agent";

const TeamMemberPage = () => {
  const { slug } = useParams();
  const { agent: agentProfile, loading: profileLoading, error: profileError } = useAgentProfile(slug);
  const { agents: agentsList, loading: agentsLoading } = useAgents();

  const loading = profileLoading || agentsLoading;

  if (loading) {
    return (
      <Layout>
        <div className="section-padding container-custom text-center text-muted-foreground">
          Loading profile...
        </div>
      </Layout>
    );
  }

  if (profileError || !agentProfile) {
    return (
      <Layout>
        <div className="section-padding container-custom text-center">
          <h1 className="text-2xl font-heading">Team member not found</h1>
          <Button asChild className="mt-4">
            <Link to="/who-we-are">Back to Team</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  // Convert to canonical format
  const canonicalAgent = toCanonicalAgent(agentProfile);

  // Convert all agents to canonical format for navigation
  const canonicalAgents: Agent[] = agentsList
    .map(summary => ({
      id: summary.id,
      firstName: summary.first_name,
      lastName: summary.last_name,
      titlePrimary: summary.role_title || '',
      titleSecondary: undefined,
      shortDescriptor: summary.short_bio || undefined,
      bioLong: summary.short_bio || '',
      headshotUrl: summary.media?.find(m => m.is_primary)?.url || summary.media?.[0]?.url || '',
      accentImageUrl: undefined,
      displayOrder: 0,
      isActive: true
    }));

  return (
    <Layout>
      <AgentPage agent={canonicalAgent} agents={canonicalAgents} />
    </Layout>
  );
};

export default TeamMemberPage;
