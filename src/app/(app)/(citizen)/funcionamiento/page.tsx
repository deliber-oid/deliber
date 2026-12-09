import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Funcionamiento",
  description: "Cómo se participa en la herramienta de campo de Deliber, qué es una consulta previa y qué datos se guardan.",
};

const blocks = [
  {
    id: "app",
    eyebrow: "La aplicación",
    title: "Cómo se participa",
    paragraphs: [
      "No creas una cuenta dentro de Deliber. Entras con Cl@ve o con certificado electrónico del territorio de la consulta. En el servidor de desarrollo local, la sesión del navegador hace de persona.",
      "Eliges una consulta abierta, lees la información previa y pasas por las afirmaciones. En cada una puedes estar de acuerdo, en desacuerdo o pasar. Si quieres, propones una frase nueva: la ve quien modera antes de que entre en la mesa.",
      "Tu respuesta vigente es una por afirmación. Puedes sustituirla hasta el cierre. Cuando el ayuntamiento cierra el trámite, la mesa queda en lectura: acuerdos e informe, sin votos nuevos.",
    ],
  },
  {
    id: "deliberacion",
    eyebrow: "Deliberar",
    title: "Democracia deliberativa",
    paragraphs: [
      "Una consulta previa no es un sí o un no a un texto ya escrito. La norma todavía no está redactada. Se pide opinión sobre el problema, la necesidad y las alternativas, antes de que el ayuntamiento elija un camino.",
      "Por eso se vota frase a frase. El acuerdo no es la suma de adhesiones a un eslogan: se ve dónde hay respaldo amplio, dónde hay división y qué propuestas añaden las personas. Ese mapa es lo que vuelve al órgano que tiene que decidir.",
      "Deliberar aquí es cambiar de opinión con la información delante, no defender un bando. Pasar también es una respuesta: dice que esa frase no te representa o que aún no puedes situarte.",
    ],
  },
  {
    id: "tramite",
    eyebrow: "El trámite",
    title: "Consulta pública previa",
    paragraphs: [
      "El artículo 133.1 de la Ley 39/2015 pide recabar la opinión de la ciudadanía antes de elaborar un reglamento, sobre los problemas que se pretenden solucionar, la necesidad y oportunidad de la norma, y las posibles soluciones.",
      "Deliber ordena ese trámite: memoria, afirmaciones, participación y, al cerrar, un informe de retorno. El informe no sustituye la firma de quien instruye ni la publicación oficial del anuncio.",
    ],
  },
  {
    id: "privacidad",
    eyebrow: "Datos",
    title: "Privacidad",
    paragraphs: [
      "El censo guarda un resumen irreversible de la identidad con la que entraste, no el documento ni un nombre escrito aparte. No se recogen dirección IP ni contraseña para participar. Cada persona del territorio cuenta una vez.",
      "Quien administra ve el conjunto: cuánta gente pasó, dónde hay acuerdo y dónde no. No ve una ficha con tu nombre al lado de cada voto. El detalle del tratamiento del ayuntamiento está en la ficha de la entidad y en la página de privacidad.",
    ],
  },
];

export default function FuncionamientoPage() {
  return (
    <div className="flex w-full flex-col gap-3">
      <p className="px-1 text-sm leading-relaxed text-muted-foreground">
        Qué hace esta aplicación, en qué consiste una consulta previa y qué queda guardado cuando participas.
      </p>

      <div className="grid items-start gap-3 lg:grid-cols-2">
      {blocks.map((block) => (
        <section key={block.id} id={block.id} className="tile px-6 py-6" aria-labelledby={`${block.id}-title`}>
          <p className="text-sm font-medium text-highlight-ink">{block.eyebrow}</p>
          <h2 id={`${block.id}-title`} className="mt-2 text-2xl font-medium tracking-[-0.03em]">
            {block.title}
          </h2>
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
            {block.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>
      ))}
      </div>

      <nav className="flex flex-wrap gap-x-4 gap-y-2 px-2 text-sm" aria-label="Más información">
        <Link href="/legal/privacidad" className="font-medium text-highlight-ink hover:underline">
          Privacidad
        </Link>
        <Link href="/legal/aviso" className="font-medium text-highlight-ink hover:underline">
          Aviso legal
        </Link>
        <Link href="/legal/cookies" className="font-medium text-highlight-ink hover:underline">
          Cookies
        </Link>
        <Link href="/consultas" className="font-medium text-highlight-ink hover:underline">
          Ir a las consultas
        </Link>
      </nav>
    </div>
  );
}
