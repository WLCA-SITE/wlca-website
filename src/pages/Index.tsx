import { Layout } from "@/components/layout/Layout";
import { Hero } from "@/components/home/Hero";
import { HomeSections } from "@/components/home/HomeSections";

const Index = () => {
  return (
    <Layout>
      <Hero />
      <HomeSections />
    </Layout>
  );
};

export default Index;
