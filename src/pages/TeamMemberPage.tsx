import { useParams, Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { getTeamMember } from "@/data/team";
import { Phone, Download, Globe, ArrowLeft } from "lucide-react";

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
          <Link to="/who-we-are" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-8">
            <ArrowLeft className="w-4 h-4" /> Back to Team
          </Link>

          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20">
            {/* Bio */}
            <div>
              <h2 className="font-heading text-2xl font-semibold text-foreground mb-2">{member.name}</h2>
              <p className="text-primary font-medium mb-6">{member.role}</p>
              
              <div className="space-y-4 text-muted-foreground">
                {member.fullBio.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>

              {/* Actions */}
              <div className="mt-8 flex flex-wrap gap-4">
                {member.portfolio && (
                  <Button asChild variant="outline" className="border-primary text-primary">
                    <a href={member.portfolio.url} target="_blank" rel="noopener noreferrer">
                      <Download className="w-4 h-4 mr-2" />
                      {member.portfolio.label}
                    </a>
                  </Button>
                )}
                {member.phone && (
                  <a href={`tel:${member.phone.replace(/\s/g, '')}`} className="flex items-center gap-2 text-secondary hover:text-secondary/80">
                    <Phone className="w-4 h-4" />
                    {member.phone}
                  </a>
                )}
                {member.website && (
                  <a href={`https://${member.website}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-muted-foreground hover:text-primary">
                    <Globe className="w-4 h-4" />
                    {member.website}
                  </a>
                )}
              </div>
            </div>

            {/* Image */}
            <div className="relative">
              <div className="aspect-[4/5] overflow-hidden rounded-lg">
                <img src={member.image} alt={member.name} className="w-full h-full object-cover" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default TeamMemberPage;
