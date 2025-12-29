import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { homeCopy } from "@/data/home";

export function Hero() {
  const scrollToPackages = () => {
    const element = document.getElementById('packages');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-[#141414]">
      {/* Editorial Background Image */}
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat animate-image-reveal"
          style={{
            backgroundImage: `url('/images/hero-editorial.jpg')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/95 to-background/80" />
        <div className="absolute inset-0 gradient-hero opacity-30" />
      </div>

      {/* Content */}
      <div className="relative z-10 container-custom text-center md:text-left">
        <div className="max-w-4xl">
          {/* Main Headline with accent on "Identity" */}
          <h1 className="font-h1 text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] mb-6 animate-fade-up delay-100">
            <span className="text-white" style={{ fontSize: '1.2rem' }}>Where Influence</span>{" "}
            <span className="animate-accent-reveal delay-800" style={{ color: '#17cbcb' }}>Identity.</span>
          </h1>

          {/* Subheadline */}
          <h2 className="text-lg md:text-xl lg:text-2xl text-muted-foreground max-w-2xl mb-6 animate-fade-up delay-200">
            {homeCopy.hero.h2}
          </h2>

          {/* Body Paragraph */}
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mb-10 animate-fade-up delay-250">
            {homeCopy.hero.body}
          </p>

          {/* CTA */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start animate-fade-up delay-300">
            <button
              onClick={scrollToPackages}
              className="inline-flex items-center justify-center px-8 py-3 rounded-full border-2 border-primary text-primary font-medium hover:bg-primary hover:text-background transition-all duration-300"
            >
              {homeCopy.hero.ctaLabel}
              <ArrowRight className="ml-2 w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-fade-in delay-1000">
        <div className="w-6 h-10 border-2 border-muted-foreground/50 rounded-full flex justify-center pt-2">
          <div className="w-1.5 h-3 bg-primary rounded-full animate-pulse" />
        </div>
      </div>
    </section>
  );
}
