export interface PricingTier {
  id: string;
  name: string;
  tagline: string;
  price: number;
  currency: string;
  interval: string;
  description: string;
  features: string[];
  highlighted?: boolean;
}

export const pricingTiers: PricingTier[] = [
  {
    id: "foundation",
    name: "Foundation",
    tagline: "The Launch Experience",
    price: 400,
    currency: "€",
    interval: "month",
    description: "Entry-level visibility partnership providing foundational PR momentum for early-stage brands and creators.",
    features: [
      "Guaranteed minimum of one podcast or editorial feature per month",
      "One press release (up to 400 words), APA style",
      "Brand story refinement + messaging audit",
      "Basic media list + visibility checklist",
      "Monthly performance snapshot",
      "EPK / Media Kit included (€300 value)",
      "Monthly 45-minute Zoom strategy call with Heather Wing"
    ]
  },
  {
    id: "ascent",
    name: "Ascent",
    tagline: "Visibility Builder",
    price: 600,
    currency: "€",
    interval: "month",
    description: "Visibility partnership providing enhanced PR momentum for growing brands and creators.",
    features: [
      "Guaranteed minimum of two podcast or editorial features per month",
      "One custom press release or editorial feature (up to 600 words), SEO-optimised",
      "Refined brand messaging + media angle development",
      "Expanded media list + tracking dashboard",
      "Monthly performance snapshot",
      "EPK / Media Kit included (€300 value)",
      "Monthly 45-minute Zoom strategy call with Heather Wing"
    ]
  },
  {
    id: "apex",
    name: "Apex",
    tagline: "Creative Influence Engine",
    price: 800,
    currency: "€",
    interval: "month",
    description: "Premium visibility partnership for brands ready to scale their influence.",
    highlighted: true,
    features: [
      "Guaranteed minimum of two podcast or editorial bookings per month",
      "One editorial placement or brand mention in a relevant publication",
      "One custom press release or editorial feature (up to 600 words), SEO-optimised",
      "Influencer or podcast collaboration targeting",
      "Monthly performance report + visibility optimisation",
      "EPK / Media Kit included (€300 value)",
      "Bi-weekly 45-minute Zoom strategy calls with Heather Wing"
    ]
  },
  {
    id: "legacy",
    name: "Legacy",
    tagline: "Full Creative Partnership",
    price: 1000,
    currency: "€",
    interval: "month",
    description: "Comprehensive creative partnership for brands committed to long-term visibility and influence.",
    features: [
      "Guaranteed minimum of two podcast or editorial bookings per month",
      "Two guaranteed editorial placements or brand mentions per month",
      "Two custom press releases per month (up to 600 words each), SEO-optimised",
      "Influencer collaborations + creative partnerships",
      "Content strategy + SEO alignment",
      "Dedicated strategist + account support",
      "Comprehensive analytics & performance reporting",
      "EPK / Media Kit included (€300 value)",
      "Bi-weekly 45-minute Zoom strategy calls with Heather Wing"
    ]
  }
];

export const performanceGuarantee = {
  title: "Performance Guarantee",
  description: "West Levy Creative guarantees the podcast bookings and editorial placements specified in each package. If the minimum deliverables are not fulfilled within the billing period, clients receive a 25% refund of that month's fee, automatically processed within ten business days. Refunds apply solely to missed guaranteed deliverables and exclude optional add-ons or client-dependent factors."
};

export const referralProgram = {
  title: "Referral Rewards Program",
  subtitle: "Because good work deserves to be shared",
  description: "When you refer a new client who signs up for any partnership tier, you'll receive an exclusive discount on your next month's fee once their first payment is processed.",
  tiers: [
    { tier: "Foundation & Ascent Clients", discount: "25% off your next month per successful referral" },
    { tier: "Apex & Legacy Clients", discount: "50% off your next month per successful referral" }
  ],
  note: "There's no limit — each referral earns another discount. Referral credits apply to active clients in good standing and are valid for one billing cycle per referred client."
};
