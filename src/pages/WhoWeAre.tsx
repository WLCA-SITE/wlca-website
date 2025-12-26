import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ArrowRight } from "lucide-react";
import { useAgents } from "@/hooks/useAgents";
import { useContentPage } from "@/hooks/useContentPage";
import { ContentBlock } from "@/components/content/ContentBlock";

const WhoWeAre = () => {
  const { agents, loading, error } = useAgents();
  const { content, loading: contentLoading, error: contentError } = useContentPage("about");

  const pickImage = (media?: { url: string; is_primary?: boolean; sort_order?: number }[]) => {
    if (!media || media.length === 0) return null;
    const sorted = [...media].sort((a, b) => {
      const primaryA = a.is_primary ? 0 : 1;
      const primaryB = b.is_primary ? 0 : 1;
      const orderA = a.sort_order ?? 0;
      const orderB = b.sort_order ?? 0;
      return primaryA - primaryB || orderA - orderB;
    });
    return sorted[0]?.url || null;
  };

  return (
    <Layout>
      {/* Hero */}
      <section className="relative py-32 bg-card overflow-hidden">
        <div className="absolute inset-0 gradient-glow opacity-40" />
        <div className="container-custom relative z-10 text-center">
          <h1 className="font-heading text-5xl md:text-6xl lg:text-7xl font-bold">
            Who <span className="text-primary">We</span> Are
          </h1>
        </div>
      </section>

      {/* Team Grid */}
      <section className="section-padding bg-background">
        <div className="container-custom">
          <SectionHeading
            eyebrow="West Levy Creative Agency"
            title="Our"
            titleAccent="Team"
            description="The West Levy Creative team brings together global strategists, journalists, designers, and digital innovators."
            align="center"
            className="mb-16"
          />

          {loading && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="animate-pulse space-y-3">
                  <div className="aspect-[3/4] rounded-lg bg-muted" />
                  <div className="h-4 w-3/4 bg-muted rounded" />
                  <div className="h-3 w-1/2 bg-muted rounded" />
                </div>
              ))}
            </div>
          )}

          {!loading && error && (
            <div className="text-center text-destructive">
              Unable to load agents right now. Please try again soon.
            </div>
          )}

          {!loading && !error && agents.length === 0 && (
            <div className="text-center text-muted-foreground">
              Agent profiles will appear here once published.
            </div>
          )}

          {!loading && !error && agents.length > 0 && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {agents.map((agent) => {
                const image = pickImage(agent.media);
                return (
                  <Link
                    key={agent.id}
                    to={`/team/${agent.slug}`}
                    className="group block"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden rounded-lg mb-4 border border-border card-interactive">
                      {image ? (
                        <img
                          src={image}
                          alt={`${agent.first_name} ${agent.last_name}`}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full bg-muted flex items-center justify-center text-muted-foreground">
                          Photo coming soon
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-6">
                        <span className="inline-flex items-center gap-2 text-sm text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                          View Profile <ArrowRight className="w-4 h-4" />
                        </span>
                      </div>
                    </div>
                    <h3 className="font-heading text-xl font-semibold text-foreground group-hover:text-primary transition-colors">
                      {agent.first_name} {agent.last_name}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">{agent.role_title || "Agent"}</p>
                  </Link>
                );
              })}
            </div>
          )}

          <div className="mt-16">
            <ContentBlock
              title={content?.title}
              body={content?.body_json}
              loading={contentLoading}
              error={contentError}
            />
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default WhoWeAre;
