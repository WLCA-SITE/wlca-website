import { Link } from "react-router-dom";
import { homeCopy } from "@/data/home";
import { Button } from "@/components/ui/button";

export function HomeSections() {
  return (
    <>
      <section id={homeCopy.philosophy.id} className="section-padding bg-background">
        <div className="container-custom max-w-4xl">
          <h2 className="font-heading text-3xl md:text-4xl mb-6">{homeCopy.philosophy.h2}</h2>
          <div className="mb-6">
            <p className="font-heading text-xl md:text-2xl">{homeCopy.philosophy.subhead1}</p>
            <p className="text-secondary font-medium">{homeCopy.philosophy.subhead2}</p>
          </div>
          <p className="text-muted-foreground text-lg leading-relaxed">{homeCopy.philosophy.body}</p>
        </div>
      </section>

      <section id={homeCopy.partnerships.id} className="section-padding bg-card">
        <div className="container-custom max-w-4xl">
          <h2 className="font-heading text-3xl md:text-4xl mb-6">{homeCopy.partnerships.h2}</h2>
          <p className="text-muted-foreground text-lg leading-relaxed mb-8">{homeCopy.partnerships.body}</p>
          <Button asChild size="lg" className="hover:opacity-80 transition-opacity">
            <Link to={homeCopy.partnerships.ctaHref}>{homeCopy.partnerships.ctaLabel}</Link>
          </Button>
        </div>
      </section>

      <section id={homeCopy.standard.id} className="section-padding bg-background">
        <div className="container-custom max-w-4xl">
          <h2 className="font-heading text-3xl md:text-4xl mb-4">{homeCopy.standard.h2}</h2>
          <p className="text-secondary font-medium mb-6">{homeCopy.standard.subhead}</p>
          <p className="text-muted-foreground text-lg leading-relaxed">{homeCopy.standard.body}</p>
        </div>
      </section>

      <section id={homeCopy.globalCulture.id} className="section-padding bg-card">
        <div className="container-custom max-w-4xl">
          <h2 className="font-heading text-3xl md:text-4xl mb-6">{homeCopy.globalCulture.h2}</h2>
          <p className="text-muted-foreground text-lg leading-relaxed">{homeCopy.globalCulture.body}</p>
        </div>
      </section>
    </>
  );
}
