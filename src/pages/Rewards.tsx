import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Gift, Users, Star, TrendingUp, Check, Mail, Link2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";

export default function Rewards() {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="section-padding bg-gradient-to-br from-primary/10 via-background to-secondary/10 border-b border-border">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
              <Gift className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Referral Rewards Program</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-heading font-bold mb-6">
              Because Good Work <br />
              <span className="text-gradient">Deserves to Be Shared</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto">
              At West Levy Creative, our work thrives on connection. Some of our most meaningful
              partnerships began with a recommendation — one founder telling another, "You have to meet this team."
            </p>
            <p className="text-lg text-muted-foreground mt-4 max-w-2xl mx-auto">
              To thank our clients for spreading the word, we've created a Referral Rewards Program
              that turns your trusted introductions into exclusive perks.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-background" />
              </div>
              <h2 className="text-3xl md:text-4xl font-heading font-bold">How It Works</h2>
            </div>

            <p className="text-lg text-muted-foreground mb-12 max-w-3xl">
              When you refer a new client who signs up for any West Levy partnership tier,
              you'll receive a credit on your next month's fee — once their first payment is processed.
            </p>

            {/* Rewards Table */}
            <Card className="bg-card/50 backdrop-blur border-border overflow-hidden">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border bg-card">
                        <th className="text-left px-6 py-4 font-heading font-semibold text-foreground">
                          Referral Result
                        </th>
                        <th className="text-left px-6 py-4 font-heading font-semibold text-foreground">
                          Your Reward
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-border hover:bg-primary/5 transition-colors">
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-primary"></div>
                            <span className="text-muted-foreground">Foundation & Ascent Clients</span>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <span className="text-lg font-semibold text-primary">25% off</span>
                          <span className="text-muted-foreground ml-2">your next month</span>
                        </td>
                      </tr>
                      <tr className="hover:bg-secondary/5 transition-colors">
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-secondary"></div>
                            <span className="text-muted-foreground">Apex & Legacy Clients</span>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <span className="text-lg font-semibold text-secondary">50% off</span>
                          <span className="text-muted-foreground ml-2">your next month</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Benefits Grid */}
            <div className="grid md:grid-cols-3 gap-6 mt-8">
              <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
                <CardContent className="p-6">
                  <div className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-foreground mb-1">No Limits</p>
                      <p className="text-sm text-muted-foreground">
                        Each successful referral earns an additional credit.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-secondary/10 to-secondary/5 border-secondary/20">
                <CardContent className="p-6">
                  <div className="flex items-start gap-3">
                    <Star className="w-5 h-5 text-secondary mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-foreground mb-1">Stackable</p>
                      <p className="text-sm text-muted-foreground">
                        Refer four Legacy clients? Enjoy your next two months entirely free.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20">
                <CardContent className="p-6">
                  <div className="flex items-start gap-3">
                    <Users className="w-5 h-5 text-accent mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-foreground mb-1">Simple</p>
                      <p className="text-sm text-muted-foreground">
                        Just share your referral link or introduce us directly — we'll handle the rest.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Terms & Eligibility */}
      <section className="section-padding bg-card/30">
        <div className="container-custom">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-heading font-bold mb-8">Terms & Eligibility</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {[
                "Credits apply only to active clients in good standing.",
                "Each referral discount is valid for one billing cycle per referred client.",
                "Referrals must be new clients not previously in our system.",
                "Rewards are issued once the referred client completes their first full payment.",
                "You may stack multiple discounts in a single month, up to 100% off."
              ].map((term, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-4 h-4 text-primary" />
                  </div>
                  <p className="text-muted-foreground">{term}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-heading font-bold mb-12 text-center">What Our Clients Say</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="bg-gradient-to-br from-primary/5 to-background border-primary/20">
                <CardContent className="p-8">
                  <div className="flex gap-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-secondary text-secondary" />
                    ))}
                  </div>
                  <p className="text-foreground mb-6 leading-relaxed">
                    "I referred two friends to West Levy and got my next month free — but more than that,
                    I got to share a team that genuinely changes the game."
                  </p>
                  <div>
                    <p className="font-semibold text-foreground">Daniel R.</p>
                    <p className="text-sm text-muted-foreground">Ascent Tier Client</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-secondary/5 to-background border-secondary/20">
                <CardContent className="p-8">
                  <div className="flex gap-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-secondary text-secondary" />
                    ))}
                  </div>
                  <p className="text-foreground mb-6 leading-relaxed">
                    "This referral program makes you feel like part of something bigger — a creative
                    network built on trust."
                  </p>
                  <div>
                    <p className="font-semibold text-foreground">Aiko S.</p>
                    <p className="text-sm text-muted-foreground">Legacy Client</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* How to Refer CTA */}
      <section className="section-padding bg-gradient-to-br from-primary/10 via-background to-accent/10">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">Ready to Refer?</h2>
              <p className="text-lg text-muted-foreground">You can refer in one of two ways:</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-12">
              <Card className="bg-card border-border hover:border-primary transition-all duration-300 group">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <Link2 className="w-8 h-8 text-background" />
                  </div>
                  <h3 className="text-xl font-heading font-semibold mb-3">Share Your Link</h3>
                  <p className="text-muted-foreground mb-6">
                    We'll provide you a personalized URL — all traffic is tracked automatically.
                  </p>
                  <Button asChild className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                    <Link to="/contact">Request Your Referral Link</Link>
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-card border-border hover:border-secondary transition-all duration-300 group">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-secondary to-accent flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <Mail className="w-8 h-8 text-background" />
                  </div>
                  <h3 className="text-xl font-heading font-semibold mb-3">Make an Introduction</h3>
                  <p className="text-muted-foreground mb-6">
                    Send a warm email connecting your contact to our team, and we'll take it from there.
                  </p>
                  <Button asChild variant="outline" className="w-full border-secondary text-secondary hover:bg-secondary hover:text-background">
                    <a href="mailto:hello@westlevy.com?subject=Referral Introduction">Send Introduction</a>
                  </Button>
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
            <h2 className="text-3xl font-heading font-bold mb-12">Frequently Asked Questions</h2>
            <div className="space-y-8">
              {[
                {
                  q: "How do I know if my referral went through?",
                  a: "You'll receive a confirmation email once your referral signs up and completes their first payment."
                },
                {
                  q: "Can I refer someone even if I'm not a current client?",
                  a: "Referral rewards are reserved for active clients only — but we'd still love to meet your contacts."
                },
                {
                  q: "What if the person I refer chooses a different tier later?",
                  a: "Your reward is based on the tier they initially sign up for."
                },
                {
                  q: "Can I redeem multiple rewards in the same month?",
                  a: "Yes! Discounts are stackable — up to 100% off in any given billing cycle."
                }
              ].map((faq, index) => (
                <div key={index} className="border-l-2 border-primary pl-6">
                  <h3 className="text-lg font-semibold text-foreground mb-3">{faq.q}</h3>
                  <p className="text-muted-foreground leading-relaxed">{faq.a}</p>
                </div>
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
              Keep the Momentum Going
            </h2>
            <p className="text-lg text-background/90 leading-relaxed mb-8">
              There's something powerful about a creative network built on trust. When you refer
              someone to West Levy, you're not just giving them a service — you're offering them
              clarity, visibility, and transformation.
            </p>
            <p className="text-lg text-background/90 leading-relaxed mb-8">
              And in return, we honor your trust with tangible rewards that keep you moving forward, too.
            </p>
            <p className="text-2xl font-heading font-semibold text-background mb-8">
              Let's grow together — one referral at a time.
            </p>
            <Button asChild size="lg" className="bg-background text-primary hover:bg-background/90">
              <Link to="/contact">Get Your Referral Link</Link>
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
}
