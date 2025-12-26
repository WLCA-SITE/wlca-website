import { Link } from "react-router-dom";
import { Phone, Mail, MapPin } from "lucide-react";

const footerLinks = {
  company: [
    { name: "Who We Are", href: "/who-we-are" },
    { name: "Our Story", href: "/the-story" },
    { name: "Services", href: "/services" },
    { name: "Case Studies", href: "/case-studies" },
  ],
  team: [
    { name: "Heather Wing", href: "/team/heather-wing" },
    { name: "Ingrid De La Mare Kenny", href: "/team/ingrid-de-la-mare-kenny" },
    { name: "Marklen Kennedy", href: "/team/marklen-kennedy" },
    { name: "Jill Keller", href: "/team/jill-keller" },
  ],
  legal: [
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Terms of Service", href: "/terms" },
    { name: "Cookie Preferences", href: "/cookies" },
  ],
};

const locations = [
  "Milano, Italy",
  "Monte Carlo, Monaco",
  "Dallas, Texas",
  "Atlanta, Georgia",
];

export function Footer() {
  return (
    <footer className="bg-card border-t border-border">
      <div className="container-custom section-padding">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-3 mb-6">
              <div className="relative w-10 h-10">
                <svg viewBox="0 0 48 48" className="w-full h-full">
                  <path
                    d="M4 12 L12 36 L18 20 L24 36 L30 20 L36 36 L44 12"
                    fill="none"
                    stroke="hsl(var(--primary))"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M32 8 L32 28 L44 28"
                    fill="none"
                    stroke="hsl(var(--secondary))"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <span className="text-lg font-heading font-medium text-foreground">
                West Levy
              </span>
            </Link>
            <p className="text-sm text-muted-foreground mb-6 max-w-xs">
              We build visibility engines for brands who move culture forward.
            </p>
            
            {/* Contact Info */}
            <div className="space-y-3">
              <a
                href="tel:+13074199230"
                className="flex items-center gap-3 text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                <Phone className="w-4 h-4 text-primary" />
                +1 (307) 419-9230
              </a>
              <a
                href="mailto:hello@westlevy.com"
                className="flex items-center gap-3 text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                <Mail className="w-4 h-4 text-primary" />
                hello@westlevy.com
              </a>
            </div>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="font-heading font-semibold text-foreground mb-4">
              Company
            </h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Team Links */}
          <div>
            <h4 className="font-heading font-semibold text-foreground mb-4">
              Our Team
            </h4>
            <ul className="space-y-3">
              {footerLinks.team.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Locations */}
          <div>
            <h4 className="font-heading font-semibold text-foreground mb-4">
              Global Presence
            </h4>
            <ul className="space-y-3">
              {locations.map((location) => (
                <li key={location} className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-secondary mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-muted-foreground">{location}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} West Levy Creative Agency. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            {footerLinks.legal.map((link) => (
              <Link
                key={link.name}
                to={link.href}
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
