import { Layout } from "@/components/layout/Layout";
import { Hero } from "@/components/home/Hero";
import { FounderSection } from "@/components/home/FounderSection";
import { HomeSections } from "@/components/home/HomeSections";

const Index = () => {
  return (
    <Layout>
      <Hero />
      <FounderSection />
      <HomeSections />
    </Layout>
  );
};

export default Index;
