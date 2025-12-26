import { Layout } from "@/components/layout/Layout";
import { Hero } from "@/components/home/Hero";
import { AboutSection } from "@/components/home/AboutSection";
import { ProcessSection } from "@/components/home/ProcessSection";
import { TeamPreview } from "@/components/home/TeamPreview";

const Index = () => {
  return (
    <Layout>
      <Hero />
      <AboutSection />
      <ProcessSection />
      <TeamPreview />
    </Layout>
  );
};

export default Index;
