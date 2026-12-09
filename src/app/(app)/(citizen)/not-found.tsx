import Link from "next/link";

export default function CitizenNotFound() {
  return (
    <div className="tile w-full px-6 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Esta consulta no está disponible</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        El enlace no corresponde a una consulta abierta a participación ni a una consulta finalizada.
      </p>
      <Link
        href="/consultas"
        className="mt-6 inline-flex text-sm font-medium text-highlight-ink underline-offset-4 hover:underline"
      >
        Volver a las consultas abiertas
      </Link>
    </div>
  );
}
