import { PublicationsPage, publicationsMetadata } from "@/components/web/pages/publications-page";

export const metadata = publicationsMetadata("en");

export default function PublicationsEnPage() {
  return <PublicationsPage lang="en" />;
}
