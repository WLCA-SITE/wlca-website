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
      <section className="relative py-32 bg-gradient-to-br from-primary/10 via-background to-accent/10 overflow-hidden border-b border-border">
        <div className="absolute inset-0 gradient-glow opacity-40" />
        <div className="container-custom relative z-10 text-center">
          <h1 className="font-h1 text-5xl md:text-6xl lg:text-7xl font-bold mb-6">
            We Are <span className="text-gradient">West Levy</span>
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto">
            A creative agency for those who lead with purpose.
          </p>
        </div>
      </section>

      {/* About Section */}
      <section className="section-padding bg-background">
        <div className="container-custom">
          <div className="max-w-5xl mx-auto">
            {/* Founder Story */}
            <div className="grid md:grid-cols-2 gap-12 lg:gap-16 items-start md:items-center mb-20">
              <div className="order-2 md:order-1">
                {/* Small heading */}
                <p className="text-sm font-medium tracking-wider text-muted-foreground mb-6 uppercase">
                  We Are West Levy
                </p>

                {/* Large heading */}
                <h2 className="font-h2 font-bold mb-8 leading-none" style={{ fontSize: '2.5rem' }}>
                  CREATIVE<span className="text-primary">AGENCY</span>
                </h2>

                {/* Tagline */}
                <p className="font-medium mb-12 leading-relaxed uppercase tracking-wide" style={{ fontSize: '1.2rem' }}>
                  <span style={{ color: '#FEFCD7' }}>A Creative Agency</span><br />
                  <span className="text-foreground">For Those Who Lead With Purpose.</span>
                </p>

                {/* Body copy */}
                <div className="space-y-6 text-base text-muted-foreground leading-relaxed mb-12">
                  <p>
                    Co-founded by <strong className="text-foreground">Heather Wing</strong>, a strategist recognized among the
                    <a
                      href="https://everything-pr.com/women-in-public-relations/#ez-toc-container"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      Top Women in PR
                    </a>{" "}
                    and a Entrepreneur-featured communications leader, West Levy Creative exists at the
                    intersection of art, analytics, and advocacy.
                  </p>
                  <p>
                    Heather's career began under the leadership of media visionaries{" "}
                    <a
                      href="https://www.iac.com/leadership/barry-diller"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      Barry Diller
                    </a>{" "}
                    and{" "}
                    <a
                      href="https://www.uber.com/us/en/about/leadership/dara-khosrowshahi/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      Dara Khosrowshahi
                    </a>
                    at USA Networks back in 1999 — an experience that grounded her in strategic planning, digital
                    transformation, and the power of narrative-driven growth.
                  </p>
                </div>

                {/* Down the rabbit hole section */}
                <div>
                  <h3 className="text-xl font-h3-h6 font-bold uppercase tracking-wider mb-6">
                    Down The Rabbit Hole
                  </h3>
                  <div className="flex items-center gap-6 flex-wrap">
                    <Link
                      to="/the-story"
                      className="inline-flex items-center justify-center px-8 py-3 rounded-full border-2 font-medium hover:bg-[#FEFCD7] hover:text-background transition-all duration-300"
                      style={{ borderColor: '#FEFCD7', color: '#FEFCD7' }}
                    >
                      The Story
                    </Link>
                    <a
                      href="tel:+13074199230"
                      className="inline-flex items-center gap-3 transition-colors hover:opacity-80"
                      style={{ color: '#FEFCD7' }}
                    >
                      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                      </svg>
                      <span className="font-medium">+1 (307) 419-9230</span>
                    </a>
                  </div>
                </div>
              </div>
              <div className="relative">
                <div className="aspect-[4/5] rounded-2xl overflow-hidden border border-border shadow-2xl">
                  <img
                    src="/team/heather-wing.jpg"
                    alt="Heather Wing"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute -bottom-6 -right-6 w-64 h-64 bg-gradient-to-br from-primary/20 to-accent/20 rounded-2xl blur-3xl -z-10" />
              </div>
            </div>

            {/* What We Do */}
            <div className="mb-20">
              <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-h2 font-bold mb-4">
                  What We <span className="text-gradient">Do</span>
                </h2>
                <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
                  West Levy Creative transforms brands through strategic storytelling and guaranteed media visibility
                </p>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  { title: "Strategic Storytelling", description: "Narratives that resonate and drive action" },
                  { title: "Press-Ready Content", description: "Editorial precision meets creative excellence" },
                  { title: "Guaranteed Media Visibility", description: "Proven placement across global stages" },
                  { title: "Narrative Development", description: "Building your brand's authentic voice" },
                  { title: "Targeted Outreach", description: "Connecting with the audiences that matter" },
                  { title: "Performance Optimization", description: "Data-driven refinement for maximum impact" }
                ].map((service, index) => (
                  <div key={index} className="p-6 rounded-xl border border-border bg-card/50 hover:border-primary/50 transition-all duration-300 group">
                    <h3 className="font-h3-h6 font-semibold mb-2 group-hover:text-primary transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {service.description}
                    </p>
                  </div>
                ))}
              </div>
              <p className="text-center text-muted-foreground mt-8 max-w-3xl mx-auto">
                We build sustained authority, cultural relevance, and measurable influence across global stages.
              </p>
            </div>

            {/* Team Description */}
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-h2 font-bold mb-6">
                Our <span className="text-gradient">Team</span>
              </h2>
              <p className="text-lg text-muted-foreground max-w-4xl mx-auto leading-relaxed">
                The West Levy Creative team comprises global strategists, journalists, designers, and digital
                innovators who unite editorial precision with creative intuition. They deliver purpose-driven
                visibility, high-impact storytelling, and consistent media momentum for brands shaping culture
                across international markets.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Team Grid */}
      <section className="section-padding bg-card/30">
        <div className="container-custom">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 border border-secondary/20 mb-6">
              <span className="text-sm font-medium text-secondary">Meet the Team</span>
            </div>
          </div>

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
                    <h3 className="font-h3-h6 text-xl font-semibold text-foreground group-hover:text-primary transition-colors">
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
