import { notFound } from "next/navigation";

/** Cualquier dirección de /en que no exista: 404 en inglés. */
export default function EnglishCatchAll() {
  notFound();
}
