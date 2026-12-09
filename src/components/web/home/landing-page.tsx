import { WebCarousel } from "@/components/web/home/carousel";
import { WebHero } from "@/components/web/home/hero";
import type { Lang } from "@/i18n/locales";

/* Oculto de momento: la portada muestra solo el hero. Cambiar a true para recuperar el carrusel (solo en español). */
const SHOW_BELOW_HERO = false;

export function WebLandingPage({ lang }: { lang: Lang }) {
  return (
    <div className="overflow-x-hidden">
      <WebHero lang={lang} />
      {SHOW_BELOW_HERO && lang === "es" ? <WebCarousel /> : null}
    </div>
  );
}
