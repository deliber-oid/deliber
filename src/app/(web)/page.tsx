import { WebLandingPage } from "@/components/web/home/landing-page";
import { ROUTES } from "@/i18n/locales";
import { pageMetadata, SITE } from "@/i18n/site";

export const metadata = pageMetadata({
  lang: "es",
  title: SITE.es.homeTitle,
  description:
    "Investigación basada en datos sobre confianza, municipios, participación y desacuerdo en Europa, con informes completos y publicaciones abiertas.",
  paths: ROUTES.home,
  absoluteTitle: true,
});

export default function HomePage() {
  return <WebLandingPage lang="es" />;
}
