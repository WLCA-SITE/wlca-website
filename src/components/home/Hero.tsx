import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export function Hero() {
  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
      {/* Background Image with Overlay */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=2000&q=80')`,
        }}
      >
        <div className="absolute inset-0 bg-background/85" />
        <div className="absolute inset-0 gradient-hero opacity-60" />
        <div className="absolute inset-0 gradient-glow" />
      </div>

      {/* Content */}
      <div className="relative z-10 container-custom text-center md:text-left">
        <div className="max-w-4xl">
          {/* Eyebrow */}
          <span className="inline-block text-sm md:text-base font-medium tracking-[0.2em] uppercase text-muted-foreground mb-6 animate-fade-up">
            Where Creativity
          </span>

          {/* Main Headline */}
          <h1 className="font-heading text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold leading-[1.1] mb-6 animate-fade-up delay-100">
            <span className="text-foreground">Becomes</span>
            <br />
            <span className="text-gradient">Identity</span>
          </h1>

          {/* Subheadline */}
          <p className="text-lg md:text-xl lg:text-2xl text-muted-foreground max-w-2xl mb-10 animate-fade-up delay-200">
            We build visibility engines for brands who move culture forward.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start animate-fade-up delay-300">
            <Button
              asChild
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-primary/90 text-base px-8 py-6"
            >
              <Link to="/contact">
                Move Mountains
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-border text-foreground hover:bg-muted text-base px-8 py-6"
            >
              <Link to="/the-story">The Story</Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 border-2 border-muted-foreground/50 rounded-full flex justify-center pt-2">
          <div className="w-1.5 h-3 bg-primary rounded-full animate-pulse" />
        </div>
      </div>
    </section>
  );
}
