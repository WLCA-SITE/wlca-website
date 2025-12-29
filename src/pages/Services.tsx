import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useContentPage } from "@/hooks/useContentPage";
import { ContentBlock } from "@/components/content/ContentBlock";
import { PackageCards } from "@/components/packages/PackageCards";
import { PricingPeriodToggle, type PricingPeriod } from "@/components/packages/PricingPeriodToggle";

const Services = () => {
  const { content, loading, error } = useContentPage("services");
  const [pricingPeriod, setPricingPeriod] = useState<PricingPeriod>("monthly");

  return (
    <Layout>
      {/* Hero */}
      <section className="relative py-32 bg-card overflow-hidden">
        <div className="absolute inset-0 gradient-glow opacity-40" />
        <div className="container-custom relative z-10 text-center">
          <h1 className="font-h1 text-5xl md:text-6xl lg:text-7xl font-bold">Create</h1>
          <p className="mt-6 text-xl text-muted-foreground max-w-2xl mx-auto">Services for those who lead with purpose.</p>
        </div>
      </section>

      {/* Pricing */}
      <section className="section-padding bg-background">
        <div className="container-custom">
          <SectionHeading eyebrow="Signature Partnerships" title="Choose Your" titleAccent="Path" align="center" className="mb-8" />

          <PricingPeriodToggle period={pricingPeriod} onPeriodChange={setPricingPeriod} />

          <PackageCards period={pricingPeriod} />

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
