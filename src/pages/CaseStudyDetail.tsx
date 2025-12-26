import { useParams, Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/button";
import { getCaseStudy, caseStudies } from "@/data/caseStudies";
import { ArrowLeft, ArrowRight, Clock, Briefcase, Layers } from "lucide-react";
import { cn } from "@/lib/utils";

const CaseStudyDetail = () => {
  const { slug } = useParams();
  const study = getCaseStudy(slug || "");

  if (!study) {
    return (
      <Layout>
        <div className="section-padding container-custom text-center">
          <h1 className="text-2xl font-heading">Case study not found</h1>
          <Button asChild className="mt-4">
            <Link to="/case-studies">View All Case Studies</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  const otherStudies = caseStudies.filter(s => s.id !== study.id).slice(0, 2);

  return (
    <Layout>
      {/* Hero */}
      <section className="relative py-32 md:py-40 bg-card overflow-hidden">
        <div className="absolute inset-0 gradient-glow opacity-40" />
        <div className="container-custom relative z-10 text-center">
          <span className="text-sm uppercase tracking-wider text-muted-foreground mb-4 block">
            {study.category}
          </span>
          <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold">
            {study.title} <span className="text-primary">{study.titleAccent}</span>
          </h1>
        </div>
      </section>

      {/* Hero Image */}
      <section className="bg-background">
        <div className="container-custom -mt-16 relative z-10">
          <div className="aspect-[21/9] rounded-2xl overflow-hidden border border-border">
            <img
              src={study.image}
              alt={`${study.title} ${study.titleAccent}`}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Meta */}
      <section className="py-12 bg-background border-b border-border">
        <div className="container-custom">
          <div className="grid sm:grid-cols-3 gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Briefcase className="w-6 h-6 text-primary" />
              </div>
              <div>
                <span className="text-sm text-muted-foreground">Client</span>
                <p className="font-medium text-foreground">{study.client}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center">
                <Layers className="w-6 h-6 text-secondary" />
              </div>
              <div>
                <span className="text-sm text-muted-foreground">Services</span>
                <p className="font-medium text-foreground">{study.services.join(", ")}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
                <Clock className="w-6 h-6 text-accent" />
              </div>
              <div>
                <span className="text-sm text-muted-foreground">Duration</span>
                <p className="font-medium text-foreground">{study.duration}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="section-padding bg-background">
        <div className="container-custom max-w-4xl">
          <Link
            to="/case-studies"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-12"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Case Studies
          </Link>

          {/* Challenge */}
          <div className="mb-12">
            <SectionHeading title="The" titleAccent="Challenge" className="mb-6" />
            <p className="text-lg text-muted-foreground leading-relaxed">
              {study.challenge}
            </p>
          </div>

          {/* Solution */}
          <div className="mb-12">
            <SectionHeading title="Our" titleAccent="Approach" className="mb-6" />
            <p className="text-lg text-muted-foreground leading-relaxed">
              {study.solution}
            </p>
          </div>

          {/* Results */}
          <div className="mb-12">
            <SectionHeading title="The" titleAccent="Results" className="mb-8" />
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {study.results.map((result) => (
                <div
                  key={result.label}
                  className="text-center p-6 bg-card rounded-xl border border-border"
                >
                  <div className={cn(
                    "text-4xl md:text-5xl font-bold",
                    result.highlight ? "text-primary" : "text-secondary"
                  )}>
                    {result.value}
                  </div>
                  <div className="text-sm text-muted-foreground mt-2">
                    {result.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="text-center pt-8 border-t border-border">
            <p className="text-muted-foreground mb-4">
              Ready to achieve similar results?
            </p>
            <Button asChild size="lg" className="bg-primary text-primary-foreground">
              <Link to="/contact">
                Start Your Project <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* More Case Studies */}
      {otherStudies.length > 0 && (
        <section className="section-padding bg-card">
          <div className="container-custom">
            <SectionHeading
              eyebrow="Continue Exploring"
              title="More"
              titleAccent="Case Studies"
              align="center"
              className="mb-12"
            />
            <div className="grid md:grid-cols-2 gap-8">
              {otherStudies.map((otherStudy) => (
                <Link
                  key={otherStudy.id}
                  to={`/case-studies/${otherStudy.slug}`}
                  className="group block"
                >
                  <article className="relative overflow-hidden rounded-2xl border border-border bg-background card-interactive">
                    <div className="aspect-[16/9] overflow-hidden">
                      <img
                        src={otherStudy.image}
                        alt={`${otherStudy.title} ${otherStudy.titleAccent}`}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-6">
                      <span className="text-xs text-primary font-medium">
                        {otherStudy.category}
                      </span>
                      <h3 className="font-heading text-xl font-semibold text-foreground mt-2 group-hover:text-primary transition-colors">
                        {otherStudy.title} <span className="text-primary">{otherStudy.titleAccent}</span>
                      </h3>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </Layout>
  );
};

export default CaseStudyDetail;
