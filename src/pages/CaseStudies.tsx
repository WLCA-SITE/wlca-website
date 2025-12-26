import { Layout } from "@/components/layout/Layout";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/button";

const CaseStudies = () => {
  return (
    <Layout>
      {/* Hero */}
      <section className="relative py-32 bg-card overflow-hidden">
        <div className="absolute inset-0 gradient-glow opacity-40" />
        <div className="container-custom relative z-10 text-center">
          <span className="text-sm uppercase tracking-wider text-muted-foreground">Case Study</span>
          <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold mt-4">
            National Justice & <span className="text-primary">Advocacy Podcast</span>
          </h1>
        </div>
      </section>

      {/* Case Study Content */}
      <section className="section-padding bg-background">
        <div className="container-custom max-w-4xl">
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div><span className="text-secondary font-medium">Client:</span> <span className="text-muted-foreground">Unknown Player | Industry Authority</span></div>
            <div><span className="text-secondary font-medium">Category:</span> <span className="text-muted-foreground">Top-ranked Criminal Justice Podcast</span></div>
            <div><span className="text-secondary font-medium">Services:</span> <span className="text-muted-foreground">Narrative Architecture, Strategic Positioning</span></div>
            <div><span className="text-secondary font-medium">Duration:</span> <span className="text-muted-foreground">Six Months</span></div>
          </div>

          <SectionHeading title="The" titleAccent="Challenge" className="mb-6" />
          <p className="text-muted-foreground mb-8">
            Advocacy storytelling is one of the hardest categories to scale. The subject matter is sensitive, the audience is discerning, and credibility is everything. This podcast needed to grow without becoming sensational.
          </p>

          <div className="grid sm:grid-cols-4 gap-6 my-12">
            <div className="text-center p-6 bg-card rounded-lg border border-border">
              <div className="text-4xl font-bold text-primary">400%</div>
              <div className="text-sm text-muted-foreground mt-2">Brand Visibility</div>
            </div>
            <div className="text-center p-6 bg-card rounded-lg border border-border">
              <div className="text-4xl font-bold text-primary">200%</div>
              <div className="text-sm text-muted-foreground mt-2">Traffic Growth</div>
            </div>
            <div className="text-center p-6 bg-card rounded-lg border border-border">
              <div className="text-4xl font-bold text-primary">10M+</div>
              <div className="text-sm text-muted-foreground mt-2">Listeners</div>
            </div>
            <div className="text-center p-6 bg-card rounded-lg border border-border">
              <div className="text-4xl font-bold text-secondary">#1</div>
              <div className="text-sm text-muted-foreground mt-2">Ranking</div>
            </div>
          </div>

          <Button className="bg-primary text-primary-foreground">Get Started</Button>
        </div>
      </section>
    </Layout>
  );
};

export default CaseStudies;
