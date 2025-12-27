import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  LifeBuoy,
  MessageCircle,
  Mail,
  Phone,
  Clock,
  CheckCircle2,
  AlertCircle,
  Bug,
  Lightbulb,
  Settings
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Layout } from "@/components/layout/Layout";

const supportCategories = [
  {
    icon: Bug,
    title: "Technical Issue",
    description: "Report bugs, errors, or technical problems",
    color: "from-red-500/20 to-red-600/20 border-red-500/30"
  },
  {
    icon: Settings,
    title: "Account & Billing",
    description: "Questions about your account, payments, or subscription",
    color: "from-primary/20 to-primary/30 border-primary/30"
  },
  {
    icon: Lightbulb,
    title: "Feature Request",
    description: "Suggest new features or improvements",
    color: "from-secondary/20 to-secondary/30 border-secondary/30"
  },
  {
    icon: MessageCircle,
    title: "General Question",
    description: "Any other questions or feedback",
    color: "from-accent/20 to-accent/30 border-accent/30"
  }
];

const faqs = [
  {
    q: "What's your typical response time?",
    a: "We aim to respond to all tickets within 24 hours during business days. Critical issues are prioritized and addressed immediately."
  },
  {
    q: "How do I check the status of my ticket?",
    a: "You'll receive email updates as your ticket progresses. We'll notify you when it's assigned, in progress, and resolved."
  },
  {
    q: "Can I escalate an urgent issue?",
    a: "Yes! For critical issues, select 'High Priority' when submitting your ticket, or call us directly at +1 (307) 419-9230."
  },
  {
    q: "Do you offer live chat support?",
    a: "Live chat is available for active clients Monday-Friday, 9am-6pm EST. Check your portal for the chat widget."
  }
];

export default function Support() {
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate form submission
    await new Promise(resolve => setTimeout(resolve, 1500));

    toast({
      title: "Ticket Submitted Successfully",
      description: "We've received your support request and will respond within 24 hours.",
    });

    setIsSubmitting(false);
    setSelectedCategory("");
    (e.target as HTMLFormElement).reset();
  };

  return (
    <Layout>
      {/* Hero Section */}
      <section className="section-padding bg-gradient-to-br from-primary/10 via-background to-accent/10 border-b border-border">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
              <LifeBuoy className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Support Center</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-heading font-bold mb-6">
              We're Here to <br />
              <span className="text-gradient">Help You Succeed</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto">
              Having an issue? Need guidance? Our support team is ready to assist you.
              Submit a ticket below and we'll get back to you promptly.
            </p>
          </div>
        </div>
      </section>

      {/* Support Categories */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-heading font-bold mb-4">What can we help you with?</h2>
              <p className="text-muted-foreground">Select a category to get started</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
              {supportCategories.map((category, index) => {
                const Icon = category.icon;
                const isSelected = selectedCategory === category.title;
                return (
                  <Card
                    key={index}
                    className={`cursor-pointer transition-all duration-300 ${
                      isSelected
                        ? `bg-gradient-to-br ${category.color} border-2`
                        : "bg-card/50 hover:bg-card border-border hover:border-primary/30"
                    }`}
                    onClick={() => setSelectedCategory(category.title)}
                  >
                    <CardContent className="p-6 text-center">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-4 ${
                        isSelected ? "scale-110" : ""
                      } transition-transform`}>
                        <Icon className="w-6 h-6 text-background" />
                      </div>
                      <h3 className="font-heading font-semibold mb-2">{category.title}</h3>
                      <p className="text-sm text-muted-foreground">{category.description}</p>
                      {isSelected && (
                        <CheckCircle2 className="w-5 h-5 text-primary mx-auto mt-3" />
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Ticket Form */}
            <Card className="bg-card/50 backdrop-blur border-border">
              <CardContent className="p-8">
                <h3 className="text-2xl font-heading font-bold mb-6">Submit a Support Ticket</h3>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name *</Label>
                      <Input
                        id="name"
                        placeholder="John Doe"
                        required
                        className="bg-background border-border"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address *</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="john@example.com"
                        required
                        className="bg-background border-border"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">Category *</Label>
                    <select
                      id="category"
                      required
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="">Select a category</option>
                      {supportCategories.map((cat) => (
                        <option key={cat.title} value={cat.title}>
                          {cat.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="priority">Priority Level</Label>
                    <select
                      id="priority"
                      className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="low">Low - Can wait a few days</option>
                      <option value="medium">Medium - Important but not urgent</option>
                      <option value="high">High - Needs attention soon</option>
                      <option value="critical">Critical - Urgent issue</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject *</Label>
                    <Input
                      id="subject"
                      placeholder="Brief description of your issue"
                      required
                      className="bg-background border-border"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message">Message *</Label>
                    <Textarea
                      id="message"
                      placeholder="Please provide as much detail as possible..."
                      required
                      rows={6}
                      className="bg-background border-border resize-none"
                    />
                  </div>

                  <div className="flex items-start gap-3 p-4 bg-accent/10 border border-accent/20 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-muted-foreground">
                      <strong>Pro tip:</strong> Include screenshots, error messages, or any relevant
                      details to help us resolve your issue faster.
                    </p>
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    disabled={isSubmitting}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    {isSubmitting ? "Submitting..." : "Submit Ticket"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Alternative Contact Methods */}
      <section className="section-padding bg-card/30">
        <div className="container-custom">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-heading font-bold mb-8 text-center">Other Ways to Reach Us</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="bg-card border-border hover:border-primary transition-all duration-300 group">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <Mail className="w-6 h-6 text-background" />
                  </div>
                  <h3 className="font-heading font-semibold mb-2">Email Support</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Send us an email anytime
                  </p>
                  <a
                    href="mailto:support@westlevy.com"
                    className="text-primary hover:underline text-sm font-medium"
                  >
                    support@westlevy.com
                  </a>
                </CardContent>
              </Card>

              <Card className="bg-card border-border hover:border-secondary transition-all duration-300 group">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-secondary to-accent flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <Phone className="w-6 h-6 text-background" />
                  </div>
                  <h3 className="font-heading font-semibold mb-2">Phone Support</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Call us for urgent issues
                  </p>
                  <a
                    href="tel:+13074199230"
                    className="text-secondary hover:underline text-sm font-medium"
                  >
                    +1 (307) 419-9230
                  </a>
                </CardContent>
              </Card>

              <Card className="bg-card border-border hover:border-accent transition-all duration-300 group">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent to-primary flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <Clock className="w-6 h-6 text-background" />
                  </div>
                  <h3 className="font-heading font-semibold mb-2">Business Hours</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    Monday - Friday
                  </p>
                  <p className="text-accent text-sm font-medium">
                    9:00 AM - 6:00 PM EST
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-heading font-bold mb-12 text-center">Frequently Asked Questions</h2>
            <div className="space-y-6">
              {faqs.map((faq, index) => (
                <Card key={index} className="bg-card/50 border-border">
                  <CardContent className="p-6">
                    <h3 className="text-lg font-semibold text-foreground mb-3">{faq.q}</h3>
                    <p className="text-muted-foreground leading-relaxed">{faq.a}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="section-padding bg-gradient-to-br from-primary via-accent to-secondary relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
        <div className="container-custom relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-heading font-bold mb-6 text-background">
              We're Here When You Need Us
            </h2>
            <p className="text-lg text-background/90 leading-relaxed mb-2">
              Your success is our priority. Whether it's a quick question or a complex issue,
              we're committed to providing the support you deserve.
            </p>
          </div>
        </div>
      </section>
    </Layout>
  );
}
