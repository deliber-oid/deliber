import { ArrowLink, PageHero } from "@/components/web/ui";

export default function WebNotFound() {
  return (
    <PageHero
      eyebrow="No está"
      title="Esta página no existe"
      subtitle="El enlace puede estar antiguo. Puedes volver al inicio o leer nuestras publicaciones."
      motif="votes"
    >
      <ArrowLink href="/">Ir al inicio</ArrowLink>
      <ArrowLink href="/publicaciones" tone="line">
        Leer publicaciones
      </ArrowLink>
    </PageHero>
  );
}
