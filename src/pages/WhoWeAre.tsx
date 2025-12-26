import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { teamMembers } from "@/data/team";
import { ArrowRight } from "lucide-react";

const WhoWeAre = () => {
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

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {teamMembers.map((member) => (
              <Link
                key={member.id}
                to={`/team/${member.slug}`}
                className="group block"
              >
                <div className="relative aspect-[3/4] overflow-hidden rounded-lg mb-4 border border-border card-interactive">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <span className="inline-flex items-center gap-2 text-sm text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                      View Profile <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
                <h3 className="font-heading text-xl font-semibold text-foreground group-hover:text-primary transition-colors">
                  {member.name}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">{member.role}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default WhoWeAre;
