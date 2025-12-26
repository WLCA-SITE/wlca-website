import { useState } from "react";
import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/button";
import { caseStudies, categories } from "@/data/caseStudies";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

const CaseStudies = () => {
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredStudies = activeCategory === "All"
    ? caseStudies
    : caseStudies.filter(study => study.category === activeCategory);

  return (
    <Layout>
      {/* Hero */}
      <section className="relative py-32 md:py-40 bg-card overflow-hidden">
        <div className="absolute inset-0 gradient-glow opacity-40" />
        <div className="container-custom relative z-10 text-center">
          <span className="text-sm uppercase tracking-wider text-muted-foreground mb-4 block">
            Our Work
          </span>
          <h1 className="font-heading text-5xl md:text-6xl lg:text-7xl font-bold">
            Case <span className="text-primary">Studies</span>
          </h1>
          <p className="mt-6 text-xl text-muted-foreground max-w-2xl mx-auto">
            Real results for real clients. Explore how we've helped brands move mountains.
          </p>
        </div>
      </section>

      {/* Filter */}
      <section className="py-8 bg-background border-b border-border sticky top-[73px] z-40">
        <div className="container-custom">
          <div className="flex flex-wrap gap-2 justify-center">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={cn(
                  "px-5 py-2 rounded-full text-sm font-medium transition-all",
                  activeCategory === category
                    ? "bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground hover:text-foreground border border-border"
                )}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Case Studies Grid */}
      <section className="section-padding bg-background">
        <div className="container-custom">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredStudies.map((study, index) => (
              <Link
                key={study.id}
                to={`/case-studies/${study.slug}`}
                className={cn(
                  "group block",
                  index === 0 && "md:col-span-2 lg:col-span-2"
                )}
              >
                <article className="relative h-full overflow-hidden rounded-2xl border border-border bg-card card-interactive">
                  {/* Image */}
                  <div className={cn(
                    "relative overflow-hidden",
                    index === 0 ? "aspect-[16/9]" : "aspect-[4/3]"
                  )}>
                    <img
                      src={study.image}
                      alt={`${study.title} ${study.titleAccent}`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
                    
                    {/* Category Badge */}
                    <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-medium bg-primary/90 text-primary-foreground">
                      {study.category}
                    </span>

                    {/* Arrow */}
                    <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-background/80 backdrop-blur flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <ArrowUpRight className="w-5 h-5 text-foreground" />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <h3 className="font-heading text-xl font-semibold text-foreground group-hover:text-primary transition-colors">
                      {study.title} <span className="text-primary">{study.titleAccent}</span>
                    </h3>
                    <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                      {study.challenge}
                    </p>

                    {/* Results Preview */}
                    <div className="flex gap-4 mt-4">
                      {study.results.slice(0, 2).map((result) => (
                        <div key={result.label}>
                          <span className={cn(
                            "text-lg font-bold",
                            result.highlight ? "text-primary" : "text-secondary"
                          )}>
                            {result.value}
                          </span>
                          <span className="text-xs text-muted-foreground block">
                            {result.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-padding bg-card">
        <div className="container-custom text-center">
          <SectionHeading
            eyebrow="Ready to be next?"
            title="Let's Create Your"
            titleAccent="Success Story"
            align="center"
            className="mb-8"
          />
          <Button asChild size="lg" className="bg-primary text-primary-foreground">
            <Link to="/contact">
              Start Your Journey <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
          </Button>
        </div>
      </section>
    </Layout>
  );
};

export default CaseStudies;
