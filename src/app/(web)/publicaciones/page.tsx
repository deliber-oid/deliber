import { PublicationsPage, publicationsMetadata } from "@/components/web/pages/publications-page";

export const metadata = publicationsMetadata("es");

export default function PublicacionesPage() {
  return <PublicationsPage lang="es" />;
}
