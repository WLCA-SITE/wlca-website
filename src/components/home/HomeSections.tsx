import { Link } from "react-router-dom";
import { homeCopy } from "@/data/home";

export function HomeSections() {
  return (
    <>
      {/* Philosophy - with editorial image */}
      <section id={homeCopy.philosophy.id} className="section-padding bg-background relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat animate-image-reveal"
            style={{
              backgroundImage: `url('/images/philosophy-connection.jpg')`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background" />
        </div>
        <div className="container-custom max-w-4xl relative z-10">
          <h2 className="font-heading text-3xl md:text-4xl mb-6 animate-fade-up">
            {homeCopy.philosophy.h2}
          </h2>
          <div className="mb-6">
            <p className="font-heading text-xl md:text-2xl animate-fade-up delay-100">
              Connection Is the{" "}
              <span className="animate-accent-reveal delay-600">Catalyst.</span>
            </p>
            <p className="text-secondary font-medium animate-fade-up delay-200">
              {homeCopy.philosophy.subhead2}
            </p>
          </div>
          <p className="text-muted-foreground text-lg leading-relaxed animate-fade-up delay-300">
            {homeCopy.philosophy.body}
          </p>
        </div>
      </section>

      {/* Partnerships - mid-page imagery */}
      <section id={homeCopy.partnerships.id} className="section-padding bg-card relative overflow-hidden">
        <div className="absolute inset-0 opacity-15">
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat animate-image-reveal"
            style={{
              backgroundImage: `url('/images/mid-page-brand.jpg')`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/90 to-card/70" />
        </div>
        <div className="container-custom max-w-4xl relative z-10">
          <h2 className="font-heading text-3xl md:text-4xl mb-6 animate-fade-up">
            Signature{" "}
            <span className="animate-accent-reveal delay-600">Partnerships</span>
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed mb-8 animate-fade-up delay-200">
            {homeCopy.partnerships.body}
          </p>
          <div className="animate-fade-up delay-300">
            <Link
              to={homeCopy.partnerships.ctaHref}
              className="inline-flex items-center justify-center px-8 py-3 rounded-full border-2 border-primary text-primary font-medium hover:bg-primary hover:text-background transition-all duration-300"
            >
              {homeCopy.partnerships.ctaLabel}
            </Link>
          </div>
        </div>
      </section>

      {/* Standard - text only */}
      <section id={homeCopy.standard.id} className="section-padding bg-background">
        <div className="container-custom max-w-4xl">
          <h2 className="font-heading text-3xl md:text-4xl mb-4 animate-fade-up">
            The West Levy{" "}
            <span className="animate-accent-reveal delay-600">Standard</span>
          </h2>
          <p className="text-secondary font-medium mb-6 animate-fade-up delay-200">
            {homeCopy.standard.subhead}
          </p>
          <p className="text-muted-foreground text-lg leading-relaxed animate-fade-up delay-300">
            {homeCopy.standard.body}
          </p>
        </div>
      </section>

      {/* Global Culture - closing imagery */}
      <section id={homeCopy.globalCulture.id} className="section-padding bg-card relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat animate-image-reveal"
            style={{
              backgroundImage: `url('/images/global-culture.jpg')`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/85 to-card/70" />
        </div>
        <div className="container-custom max-w-4xl relative z-10">
          <h2 className="font-heading text-3xl md:text-4xl mb-6 animate-fade-up">
            Global Creative{" "}
            <span className="animate-accent-reveal delay-600">Culture</span>
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed animate-fade-up delay-200">
            {homeCopy.globalCulture.body}
          </p>
        </div>
      </section>
    </>
  );
}
