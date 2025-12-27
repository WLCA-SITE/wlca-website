import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Briefcase, Users, Lightbulb, Globe, Heart, TrendingUp, MapPin, Clock, DollarSign } from "lucide-react";
import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";

const benefits = [
  {
    icon: Globe,
    title: "Remote-First Culture",
    description: "Work from anywhere in the world. We believe great work happens when you're comfortable."
  },
  {
    icon: TrendingUp,
    title: "Growth Opportunities",
    description: "Continuous learning budget, mentorship programs, and career advancement pathways."
  },
  {
    icon: Heart,
    title: "Health & Wellness",
    description: "Comprehensive health coverage, mental health support, and unlimited PTO."
  },
  {
    icon: Users,
    title: "Collaborative Team",
    description: "Work alongside world-class creatives who are passionate about making an impact."
  },
  {
    icon: Lightbulb,
    title: "Creative Freedom",
    description: "Autonomy to experiment, innovate, and bring your unique perspective to every project."
  },
  {
    icon: DollarSign,
    title: "Competitive Compensation",
    description: "Market-leading salaries, equity options, and performance bonuses."
  }
];

const openings = [
  {
    title: "Senior Brand Strategist",
    department: "Strategy",
    location: "Remote (US/EU)",
    type: "Full-Time",
    description: "Lead brand positioning and go-to-market strategies for high-growth startups and established enterprises."
  },
  {
    title: "Creative Director",
    department: "Design",
    location: "Remote (Global)",
    type: "Full-Time",
    description: "Own the creative vision for client campaigns, from concept to execution across all channels."
  },
  {
    title: "Full-Stack Developer",
    department: "Engineering",
    location: "Remote (US)",
    type: "Full-Time",
    description: "Build world-class web experiences using modern frameworks. React, TypeScript, and Tailwind expertise required."
  }
];

export default function Careers() {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="section-padding bg-gradient-to-br from-primary/10 via-background to-accent/10 border-b border-border">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
              <Briefcase className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Join Our Team</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-heading font-bold mb-6">
              Build the Future of <br />
              <span className="text-gradient">Creative Storytelling</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto">
              At West Levy Creative, we're not just building brands — we're building a movement.
              We're looking for passionate creatives, strategists, and builders who want to make work that matters.
            </p>
          </div>
        </div>
      </section>

      {/* Why Join Section */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">Why West Levy?</h2>
              <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
                We're a small, mighty team punching above our weight class. Our clients range from
                venture-backed startups to Fortune 500 companies — and we treat every project like it's our own.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {benefits.map((benefit, index) => {
                const Icon = benefit.icon;
                return (
                  <Card key={index} className="bg-card/50 backdrop-blur border-border hover:border-primary/50 transition-all duration-300 group">
                    <CardContent className="p-6">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Icon className="w-6 h-6 text-background" />
                      </div>
                      <h3 className="text-lg font-heading font-semibold mb-2">{benefit.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{benefit.description}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Current Openings */}
      <section className="section-padding bg-card/30">
        <div className="container-custom">
          <div className="max-w-5xl mx-auto">
            <div className="mb-12">
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">Current Openings</h2>
              <p className="text-lg text-muted-foreground">
                We're growing fast and always looking for exceptional talent. Check out our open positions below.
              </p>
            </div>

            <div className="space-y-6">
              {openings.map((job, index) => (
                <Card key={index} className="bg-card border-border hover:border-primary transition-all duration-300 group">
                  <CardContent className="p-8">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                      <div className="flex-1">
                        <div className="flex items-start gap-4 mb-4">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center flex-shrink-0">
                            <Briefcase className="w-6 h-6 text-primary" />
                          </div>
                          <div>
                            <h3 className="text-2xl font-heading font-bold mb-2 group-hover:text-primary transition-colors">
                              {job.title}
                            </h3>
                            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Users className="w-4 h-4" />
                                {job.department}
                              </span>
                              <span className="flex items-center gap-1">
                                <MapPin className="w-4 h-4" />
                                {job.location}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                {job.type}
                              </span>
                            </div>
                          </div>
                        </div>
                        <p className="text-muted-foreground leading-relaxed">{job.description}</p>
                      </div>
                      <Button className="bg-primary text-primary-foreground hover:bg-primary/90 md:self-start">
                        Apply Now
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Culture Section */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="max-w-5xl mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl md:text-4xl font-heading font-bold mb-6">
                  Our Culture
                </h2>
                <div className="space-y-4 text-muted-foreground leading-relaxed">
                  <p>
                    We believe the best work happens when people feel empowered, valued, and inspired.
                    That's why we've built a culture that prioritizes autonomy, collaboration, and continuous growth.
                  </p>
                  <p>
                    No rigid hierarchies. No endless meetings. No bureaucratic red tape. Just talented people
                    doing their best work, supported by a team that has their back.
                  </p>
                  <p>
                    Whether you're a morning person in Milan or a night owl in Dallas, we've created systems
                    that let you work when and where you're most productive.
                  </p>
                </div>
              </div>
              <Card className="bg-gradient-to-br from-primary/10 to-secondary/10 border-primary/20">
                <CardContent className="p-8">
                  <blockquote className="space-y-4">
                    <p className="text-lg leading-relaxed italic">
                      "Joining West Levy was the best career decision I've ever made. The autonomy to lead
                      projects, the trust to make bold creative choices, and the support of world-class
                      teammates — it's rare to find all three in one place."
                    </p>
                    <footer>
                      <p className="font-semibold">Sarah Chen</p>
                      <p className="text-sm text-muted-foreground">Lead Designer, West Levy</p>
                    </footer>
                  </blockquote>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Don't See Your Role CTA */}
      <section className="section-padding bg-gradient-to-br from-secondary/10 via-background to-primary/10">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-heading font-bold mb-6">
              Don't See Your Role?
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              We're always interested in meeting exceptional talent, even if we don't have an open position
              that matches your expertise. Send us your portfolio and let's start a conversation.
            </p>
            <Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Link to="/contact">Get In Touch</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="section-padding bg-gradient-to-br from-primary via-accent to-secondary relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
        <div className="container-custom relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-heading font-bold mb-6 text-background">
              Ready to Make an Impact?
            </h2>
            <p className="text-lg text-background/90 leading-relaxed mb-8">
              Join a team that's redefining what a creative agency can be. Let's build something
              extraordinary together.
            </p>
            <Button asChild size="lg" className="bg-background text-primary hover:bg-background/90">
              <Link to="/contact">Apply Now</Link>
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
}
