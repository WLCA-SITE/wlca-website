import { useParams, Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/button";
import { getTeamMember, teamMembers } from "@/data/team";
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
  const member = getTeamMember(slug || "");

  if (!member) {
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

  const otherMembers = teamMembers.filter(m => m.id !== member.id).slice(0, 3);

  return (
    <Layout>
      {/* Hero */}
      <section className="relative py-24 md:py-32 bg-card overflow-hidden">
        <div className="absolute inset-0 gradient-glow opacity-30" />
        <div className="container-custom relative z-10 text-center">
          <p className="text-muted-foreground mb-4">{member.role}</p>
          <h1 className="font-heading text-5xl md:text-6xl lg:text-7xl font-bold">
            {member.firstName} <span className="text-primary">{member.lastName}</span>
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
              {/* Bio */}
              <div className="mb-12">
                <SectionHeading title="About" titleAccent={member.firstName} className="mb-6" />
                <div className="space-y-4 text-muted-foreground leading-relaxed">
                  {member.fullBio.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>
              </div>

              {/* Sections */}
              {member.sections && member.sections.length > 0 && (
                <div className="space-y-10">
                  {member.sections.map((section, index) => (
                    <div key={index} className="p-6 bg-card rounded-xl border border-border">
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
              {/* Main Image */}
              <div className="sticky top-24">
                <div className="aspect-[4/5] overflow-hidden rounded-2xl border border-border mb-6">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Additional Images */}
                {member.images && member.images.length > 0 && (
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    {member.images.slice(0, 2).map((img, i) => (
                      <div key={i} className="aspect-square overflow-hidden rounded-xl border border-border">
                        <img
                          src={img}
                          alt={`${member.name} ${i + 2}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Contact Card */}
                <div className="bg-card p-6 rounded-xl border border-border space-y-4">
                  <h4 className="font-heading font-semibold text-foreground">
                    Connect with {member.firstName}
                  </h4>

                  {member.phone && (
                    <a
                      href={`tel:${member.phone.replace(/\s/g, '')}`}
                      className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors"
                    >
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Phone className="w-5 h-5 text-primary" />
                      </div>
                      {member.phone}
                    </a>
                  )}

                  {member.email && (
                    <a
                      href={`mailto:${member.email}`}
                      className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors"
                    >
                      <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center">
                        <Mail className="w-5 h-5 text-secondary" />
                      </div>
                      {member.email}
                    </a>
                  )}

                  {member.website && (
                    <a
                      href={`https://${member.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors"
                    >
                      <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                        <Globe className="w-5 h-5 text-accent" />
                      </div>
                      {member.website}
                    </a>
                  )}

                  {member.portfolio && (
                    <Button asChild variant="outline" className="w-full border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                      <a href={member.portfolio.url} target="_blank" rel="noopener noreferrer">
                        <Download className="w-4 h-4 mr-2" />
                        {member.portfolio.label}
                      </a>
                    </Button>
                  )}

                  <Button asChild className="w-full bg-primary text-primary-foreground">
                    <Link to="/contact">
                      <Calendar className="w-4 h-4 mr-2" />
                      Book a Consultation
                    </Link>
                  </Button>
                </div>

                {/* Social Links */}
                {member.socials && member.socials.length > 0 && (
                  <div className="mt-6">
                    <h4 className="font-heading font-semibold text-foreground mb-4">
                      Follow {member.firstName}
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {member.socials.map((social) => (
                        <a
                          key={social.platform}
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

      {/* Other Team Members */}
      {otherMembers.length > 0 && (
        <section className="section-padding bg-card">
          <div className="container-custom">
            <SectionHeading
              eyebrow="Meet the Team"
              title="Other"
              titleAccent="Team Members"
              align="center"
              className="mb-12"
            />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {otherMembers.map((otherMember) => (
                <Link
                  key={otherMember.id}
                  to={`/team/${otherMember.slug}`}
                  className="group block"
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-border mb-4">
                    <img
                      src={otherMember.image}
                      alt={otherMember.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
                  </div>
                  <h3 className="font-heading text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                    {otherMember.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">{otherMember.role}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </Layout>
  );
};

export default TeamMemberPage;
