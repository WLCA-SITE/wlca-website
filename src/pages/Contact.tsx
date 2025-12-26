import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MapPin } from "lucide-react";

const locations = ["Milano, Italy", "Monte Carlo, Monaco", "Dallas, Texas", "Atlanta, Georgia"];

const Contact = () => {
  return (
    <Layout>
      {/* Hero */}
      <section className="relative py-32 bg-card overflow-hidden">
        <div className="absolute inset-0 gradient-glow opacity-40" />
        <div className="container-custom relative z-10 text-center">
          <h1 className="font-heading text-5xl md:text-6xl lg:text-7xl font-bold">Together</h1>
        </div>
      </section>

      {/* Contact Section */}
      <section className="section-padding bg-background">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20">
            {/* Locations */}
            <div>
              <h2 className="font-heading text-2xl font-semibold text-foreground mb-2">Contact Us</h2>
              <p className="text-secondary font-medium mb-8">Our Locations Around The World</p>
              <div className="space-y-4">
                {locations.map((location) => (
                  <div key={location} className="flex items-center gap-3">
                    <MapPin className="w-5 h-5 text-primary" />
                    <span className="text-foreground font-medium">{location}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Form */}
            <div className="bg-card p-8 rounded-lg border border-border">
              <div className="mb-6">
                <span className="text-sm text-muted-foreground">We Are West Levy</span>
                <h3 className="font-heading text-2xl font-bold text-foreground">
                  Creative <span className="text-primary">Agency</span>
                </h3>
              </div>
              <form className="space-y-4">
                <Input placeholder="Full Name" className="bg-background border-border" />
                <Input type="email" placeholder="Email" className="bg-background border-border" />
                <Textarea placeholder="Your Message" rows={4} className="bg-background border-border" />
                <Button type="submit" className="w-full bg-primary text-primary-foreground">Send</Button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Contact;
