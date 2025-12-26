import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { teamMembers } from "@/data/team";
import { ArrowRight } from "lucide-react";

export function TeamPreview() {
  return (
    <section className="section-padding bg-background">
      <div className="container-custom">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <SectionHeading
            eyebrow="West Levy Creative Agency"
            title="Our"
            titleAccent="Team"
            description="The West Levy Creative team brings together global strategists, journalists, designers, and digital innovators who unite editorial precision with creative intuition, delivering purpose-driven visibility, high-impact storytelling, and consistent media momentum for brands shaping culture across international markets."
          />
          <Button asChild variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground self-start md:self-auto">
            <Link to="/who-we-are">
              Meet the Team
              <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
          </Button>
        </div>

        {/* Team Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {teamMembers.map((member, index) => (
            <Link
              key={member.id}
              to={`/team/${member.slug}`}
              className="group block"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="relative aspect-[3/4] overflow-hidden rounded-lg mb-4 card-interactive border border-border">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                
                {/* Hover Overlay */}
                <div className="absolute inset-0 flex items-end p-6">
                  <div className="transform translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                    <span className="inline-flex items-center gap-2 text-sm text-primary font-medium">
                      View Profile
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-heading text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                  {member.name}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">{member.role}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
