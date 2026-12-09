import { WebLandingPage } from "@/components/web/home/landing-page";
import { ROUTES } from "@/i18n/locales";
import { pageMetadata, SITE } from "@/i18n/site";

export const metadata = pageMetadata({
  lang: "en",
  title: SITE.en.homeTitle,
  description:
    "Data-driven research on trust, local government, participation and disagreement in Europe, with full reports and open publications.",
  paths: ROUTES.home,
  absoluteTitle: true,
});

export default function EnglishHomePage() {
  return <WebLandingPage lang="en" />;
}
