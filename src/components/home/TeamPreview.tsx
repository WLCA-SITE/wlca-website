import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ArrowRight } from "lucide-react";
import { useAgents } from "@/hooks/useAgents";
import { TeamCarousel } from "./TeamCarousel";

export function TeamPreview() {
  const { agents, loading, error } = useAgents();
  const featured = agents.filter((agent) => agent.is_featured).slice(0, 4);
  const toDisplay = featured.length > 0 ? featured : agents.slice(0, 4);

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

        <TeamCarousel agents={toDisplay} loading={loading} error={error} />
      </div>
    </section>
  );
}
