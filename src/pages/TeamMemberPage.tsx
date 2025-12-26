import { useParams, Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/button";
import { useAgentProfile } from "@/hooks/useAgentProfile";
import { Phone, Download, Globe, ArrowLeft, Mail, Calendar, ExternalLink } from "lucide-react";

const socialIcons: Record<string, string> = {
  Facebook: "📘",
  Twitter: "🐦",
  Instagram: "📸",
  YouTube: "🎬",
  LinkedIn: "💼",
  Vimeo: "🎥",
  IMDb: "🎬",
};

const TeamMemberPage = () => {
  const { slug } = useParams();
  const { agent, loading, error } = useAgentProfile(slug);

  const sortedMedia = (agent?.media || []).sort((a, b) => {
    const primaryA = a.is_primary ? 0 : 1;
    const primaryB = b.is_primary ? 0 : 1;
    const orderA = a.sort_order ?? 0;
    const orderB = b.sort_order ?? 0;
    return primaryA - primaryB || orderA - orderB;
  });

  const primaryImage = sortedMedia[0]?.url || null;
  const secondaryImages = sortedMedia.slice(1, 3).map((m) => m.url).filter(Boolean);

  if (loading) {
    return (
      <Layout>
        <div className="section-padding container-custom text-center text-muted-foreground">
          Loading profile...
        </div>
      </Layout>
    );
  }

  if (error || !agent) {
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

  return (
    <Layout>
      {/* Hero */}
      <section className="relative py-24 md:py-32 bg-card overflow-hidden">
        <div className="absolute inset-0 gradient-glow opacity-30" />
        <div className="container-custom relative z-10 text-center">
          <p className="text-muted-foreground mb-4">{agent.role_title || "Agent"}</p>
          <h1 className="font-heading text-5xl md:text-6xl lg:text-7xl font-bold">
            {agent.first_name} <span className="text-primary">{agent.last_name}</span>
          </h1>
        </div>
      </section>

      {/* Content */}
      <section className="section-padding bg-background">
        <div className="container-custom">
          <Link
            to="/who-we-are"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-12"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Team
          </Link>

          <div className="grid lg:grid-cols-5 gap-12 lg:gap-16">
            {/* Main Content */}
            <div className="lg:col-span-3 order-2 lg:order-1">
              <div className="mb-12">
                <SectionHeading title="About" titleAccent={agent.first_name} className="mb-6" />
                <div className="space-y-4 text-muted-foreground leading-relaxed">
                  {agent.full_bio && agent.full_bio.length > 0 ? (
                    agent.full_bio.map((paragraph, i) => <p key={i}>{paragraph}</p>)
                  ) : (
                    <p>{agent.short_bio || "Bio coming soon."}</p>
                  )}
                </div>
              </div>

              {agent.sections && agent.sections.length > 0 && (
                <div className="space-y-10">
                  {agent.sections
                    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
                    .map((section) => (
                      <div key={section.id ?? section.title} className="p-6 bg-card rounded-xl border border-border">
                        <span className="text-sm text-secondary font-medium">
                          {section.subtitle}
                        </span>
                        <h3 className="font-heading text-xl font-semibold text-foreground mt-1 mb-4">
                          {section.title}
                        </h3>
                        <p className="text-muted-foreground">{section.content}</p>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-2 order-1 lg:order-2">
              <div className="sticky top-24">
                <div className="aspect-[4/5] overflow-hidden rounded-2xl border border-border mb-6 bg-muted flex items-center justify-center">
                  {primaryImage ? (
                    <img
                      src={primaryImage}
                      alt={`${agent.first_name} ${agent.last_name}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-muted-foreground">Photo coming soon</span>
                  )}
                </div>

                {secondaryImages.length > 0 && (
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    {secondaryImages.map((img, i) => (
                      <div key={i} className="aspect-square overflow-hidden rounded-xl border border-border">
                        <img
                          src={img}
                          alt={`${agent.first_name} ${agent.last_name} ${i + 2}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}

                <div className="bg-card p-6 rounded-xl border border-border space-y-4">
                  <h4 className="font-heading font-semibold text-foreground">
                    Connect with {agent.first_name}
                  </h4>

                  {agent.phone && (
                    <a
                      href={`tel:${agent.phone.replace(/\s/g, "")}`}
                      className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors"
                    >
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Phone className="w-5 h-5 text-primary" />
                      </div>
                      {agent.phone}
                    </a>
                  )}

                  {agent.email && (
                    <a
                      href={`mailto:${agent.email}`}
                      className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors"
                    >
                      <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center">
                        <Mail className="w-5 h-5 text-secondary" />
                      </div>
                      {agent.email}
                    </a>
                  )}

                  {agent.website && (
                    <a
                      href={agent.website.startsWith("http") ? agent.website : `https://${agent.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors"
                    >
                      <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                        <Globe className="w-5 h-5 text-accent" />
                      </div>
                      {agent.website}
                    </a>
                  )}

                  {agent.portfolio_url && agent.portfolio_label && (
                    <Button asChild variant="outline" className="w-full border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                      <a href={agent.portfolio_url} target="_blank" rel="noopener noreferrer">
                        <Download className="w-4 h-4 mr-2" />
                        {agent.portfolio_label}
                      </a>
                    </Button>
                  )}

                  <Button asChild className="w-full bg-primary text-primary-foreground">
                    {agent.calendly_url ? (
                      <a href={agent.calendly_url} target="_blank" rel="noopener noreferrer">
                        <Calendar className="w-4 h-4 mr-2" />
                        Book with {agent.first_name}
                      </a>
                    ) : (
                      <Link to={`/contact?agent_id=${agent.id}`}>
                        <Calendar className="w-4 h-4 mr-2" />
                        Book a Consultation
                      </Link>
                    )}
                  </Button>
                </div>

                {agent.socials && agent.socials.length > 0 && (
                  <div className="mt-6">
                    <h4 className="font-heading font-semibold text-foreground mb-4">
                      Follow {agent.first_name}
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {agent.socials.map((social) => (
                        <a
                          key={social.id ?? social.platform}
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-card border border-border text-sm text-muted-foreground hover:text-primary hover:border-primary/50 transition-colors"
                        >
                          <span>{socialIcons[social.platform] || "🔗"}</span>
                          {social.platform}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default TeamMemberPage;
