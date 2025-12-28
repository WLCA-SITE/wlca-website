import { Layout } from "@/components/layout/Layout";
import { Hero } from "@/components/home/Hero";
import { FounderSection } from "@/components/home/FounderSection";
import { HomeSections } from "@/components/home/HomeSections";
import OurProcess from "@/components/home/OurProcess";

const Index = () => {
  return (
    <Layout>
      <Hero />
      <FounderSection />
      <HomeSections />
      <OurProcess />
    </Layout>
  );
};

export default Index;
