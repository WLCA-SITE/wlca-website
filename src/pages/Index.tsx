import { Layout } from "@/components/layout/Layout";
import { Hero } from "@/components/home/Hero";
import { AboutSection } from "@/components/home/AboutSection";
import { ProcessSection } from "@/components/home/ProcessSection";
import { TeamPreview } from "@/components/home/TeamPreview";
import { useContentPage } from "@/hooks/useContentPage";
import { ContentBlock } from "@/components/content/ContentBlock";

const Index = () => {
  const { content, loading, error } = useContentPage("home");

  return (
    <Layout>
      <Hero />
      <AboutSection />
      <ProcessSection />
      <TeamPreview />
      <section className="section-padding bg-background">
        <div className="container-custom">
          <ContentBlock
            title={content?.title}
            body={content?.body_json}
            loading={loading}
            error={error}
            className="bg-card"
          />
        </div>
      </section>
    </Layout>
  );
};

export default Index;
