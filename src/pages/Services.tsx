import { Layout } from "@/components/layout/Layout";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/button";
import { pricingTiers } from "@/data/services";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useContentPage } from "@/hooks/useContentPage";
import { ContentBlock } from "@/components/content/ContentBlock";

const Services = () => {
  const { content, loading, error } = useContentPage("services");

  return (
    <Layout>
      {/* Hero */}
      <section className="relative py-32 bg-card overflow-hidden">
        <div className="absolute inset-0 gradient-glow opacity-40" />
        <div className="container-custom relative z-10 text-center">
          <h1 className="font-heading text-5xl md:text-6xl lg:text-7xl font-bold">Create</h1>
          <p className="mt-6 text-xl text-muted-foreground max-w-2xl mx-auto">Services for those who lead with purpose.</p>
        </div>
      </section>

      {/* Pricing */}
      <section className="section-padding bg-background">
        <div className="container-custom">
          <SectionHeading eyebrow="Signature Partnerships" title="Choose Your" titleAccent="Path" align="center" className="mb-16" />
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {pricingTiers.map((tier) => (
              <div key={tier.id} className={cn("p-6 rounded-lg border", tier.highlighted ? "border-primary bg-card" : "border-border bg-card/50")}>
                <h3 className="font-heading text-xl font-semibold text-foreground">{tier.name}</h3>
                <p className="text-secondary text-sm mt-1">{tier.tagline}</p>
                <div className="mt-4">
                  <span className="text-4xl font-bold text-foreground">{tier.currency}{tier.price}</span>
                  <span className="text-muted-foreground">/{tier.interval}</span>
                </div>
                <p className="text-sm text-muted-foreground mt-4">{tier.description}</p>
                <ul className="mt-6 space-y-3">
                  {tier.features.slice(0, 4).map((feature, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button className="w-full mt-6 bg-primary text-primary-foreground">Start Partnership</Button>
              </div>
            ))}
          </div>
          
          <div className="mt-16">
            <ContentBlock
              title={content?.title}
              body={content?.body_json}
              loading={loading}
              error={error}
            />
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Services;
