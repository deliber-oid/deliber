import type { ReactNode } from "react";
import { ACCENTS, ArrowLink, CELL, GUTTER, H2, Index, LEAD, Label, PageHero } from "@/components/web/ui";
import { JsonLd } from "@/components/web/library/json-ld";
import { CONTACT_MAILTO } from "@/config/web-content";
import { SplitTitle } from "@/components/web/library/fit-text";
import { path, ROUTES, type Lang } from "@/i18n/locales";
import { pageMetadata, SITE } from "@/i18n/site";
import { absoluteUrl, breadcrumbs, ORGANIZATION_ID } from "@/lib/structured-data";
import { cn } from "@/lib/utils";


export const SOFTWARE_TEXT = {
  es: {
    /* Sin la plantilla «· Deliber», que repetiría el nombre. */
    title: "Deliber · Deliberar antes de decidir",
    description:
      "Deliber, en desarrollo: una aplicación web para deliberar con la ciudadanía antes de tomar una decisión. Se vota desde el móvil y al final sale un informe en PDF.",
    browser: "Requiere un navegador web actual",
    status: "En desarrollo",
    shots: {
      voteDesk: "Pantalla de votación de Deliber en el ordenador: una frase y los botones De acuerdo, Paso y En desacuerdo.",
      voteMobile: "Pantalla de votación de Deliber en el móvil.",
      dossierMobile: "Resumen de la consulta en el móvil: qué se plantea, las opciones y sus ventajas e inconvenientes.",
      agreementsMobile: "Resultados provisionales en el móvil, con los votos de cada frase.",
      memory: "Pantalla de gestión donde se explica qué se quiere resolver y qué opciones hay.",
      statements: "Frases que se van a votar, cada una con sus argumentos a favor y en contra.",
      panel: "Panel de gestión con los datos de la consulta, su estado y la participación.",
      report: "Primera página del informe final en PDF que genera Deliber.",
    },
    facts: [
      { icon: "card", text: "Se vota frase a frase: de acuerdo, en desacuerdo o paso. Puedes cambiar tu respuesta hasta que se cierre la consulta." },
      { icon: "id", text: "Se entra con Cl@ve o con certificado digital, así que cada persona vota una sola vez. Tu nombre no queda unido a tus votos." },
      { icon: "law", text: "Si la ley obliga a consultar antes de aprobar una norma, Deliber sigue paso a paso lo que pide, así que sirve como trámite oficial." },
      { icon: "doc", text: "Al cerrar, prepara un informe en PDF con los resultados, listo para unirlo a los papeles de la norma." },
    ] as { icon: IconName; text: string }[],
    spots: [
      { title: "Cada paso, en orden", body: "Desde preparar los textos hasta revisar las propuestas de quienes participan, ver los resultados y sacar el informe." },
      { title: "Los datos de la consulta", body: "El tema, el número de expediente, quién la convoca y cuándo se abre y se cierra." },
      { title: "En qué punto está", body: "En preparación, abierta o cerrada. Al cerrarla, los votos quedan fijos." },
      { title: "Cuánta gente participa", body: "Participantes y votos, sin presentarlo como si hablara toda la población." },
    ],
    eyebrow: "Deliber · En desarrollo",
    hero: ["Deliberar", "antes de decidir"],
    heroSubtitle:
      "Deliber es una aplicación web para deliberar con la ciudadanía antes de tomar una decisión: una norma, un plan o un proyecto. Se participa desde el móvil y, al terminar, quien convoca recibe un informe con lo que salió de la deliberación.",
    tryIt: "Probar Deliber",
    howItWorks: "Ver cómo funciona",
    anchor: "que-es",
    whatLabel: "(01) Qué es",
    whatLead:
      "Cuando una decisión afecta a mucha gente, conviene deliberarla antes de tomarla. Deliber hace que esa deliberación sea de verdad.",
    whatBody: [
      "Lo habitual es abrir un buzón de sugerencias o una encuesta a la que casi nadie responde. Las pocas respuestas que llegan son difíciles de ordenar y es fácil que se pierdan.",
      "Con Deliber, quien convoca plantea el tema en frases cortas y claras, y cada persona dice si está de acuerdo o no, una a una. Así se ve en qué hay acuerdo y en qué no, y todo queda por escrito para cuando toque decidir.",
    ],
    cardsLabel: "Cómo funciona Deliber",
    cardBody: "Funciona en el navegador, sin instalar nada. En el móvil y en el ordenador.",
    citizens: {
      eyebrow: "Para la ciudadanía",
      title: "Leer, votar y ver qué opinan los demás",
      body: "Antes de votar, cada participante puede leer un resumen de lo que se plantea, con sus ventajas e inconvenientes. Luego responde a las frases una a una y, mientras la consulta sigue abierta, ve en qué puntos va habiendo acuerdo. Si echa algo en falta, puede proponer una frase nueva.",
      steps: ["El resumen", "La votación", "Los resultados"],
    },
    organisers: {
      eyebrow: "Para quien convoca",
      title: "Preparar la consulta, sin complicaciones",
      body: "Quien organiza la deliberación explica qué problema se quiere resolver y qué opciones hay, y escribe las frases que se van a votar, en tono neutro y con argumentos a favor y en contra. Cuando se abre la consulta, ese contenido ya no se puede cambiar: así todo el mundo vota sobre lo mismo.",
    },
    trackingLabel: "(04) El seguimiento",
    trackingSide: "Panel de gestión",
    trackingTitle: "Toda la consulta en una sola pantalla",
    reportLabel: "(05) Al terminar",
    reportTitle: "Un informe para decidir con datos",
    reportBody:
      "Cuando se cierra la consulta, Deliber prepara un informe en PDF con lo que salió. También deja claro qué no se puede concluir, por ejemplo si participó poca gente.",
    reportItems: [
      "Cuánta gente participó y cómo se comprobó.",
      "En qué hubo acuerdo y en qué no, sin exagerar lo que dicen los datos.",
      "Las conclusiones de quien convoca, escritas por su propio equipo.",
      "Un código que demuestra que el documento no se ha modificado.",
    ],
    closingLabel: "Deliber está en desarrollo",
    closingTitle: "¿Quieres probarla?",
    closingBody: "Buscamos organizaciones con una decisión a la vista para probar Deliber con un caso real.",
    closingCta: "Escribir al observatorio",
  },
  en: {
    title: "Deliber · Deliberate before deciding",
    description:
      "Deliber, in development: a web app for deliberating with citizens before a decision is made. People vote from their phones and, at the end, a PDF report is produced.",
    browser: "Requires an up-to-date web browser",
    status: "In development",
    shots: {
      voteDesk: "Deliber's voting screen on a computer: a statement and the Agree, Pass and Disagree buttons.",
      voteMobile: "Deliber's voting screen on a phone.",
      dossierMobile: "Summary of the consultation on a phone: what is being proposed, the options and their pros and cons.",
      agreementsMobile: "Provisional results on a phone, with the votes for each statement.",
      memory: "Management screen explaining what needs to be solved and what the options are.",
      statements: "Statements to be voted on, each with its arguments for and against.",
      panel: "Management dashboard with the consultation's details, its status and participation.",
      report: "First page of the final PDF report generated by Deliber.",
    },
    facts: [
      { icon: "card", text: "People vote statement by statement: agree, disagree or pass. You can change your answer until the consultation closes." },
      { icon: "id", text: "You sign in with Spain's official digital ID (Cl@ve) or a digital certificate, so each person votes only once. Your name is not linked to your votes." },
      { icon: "law", text: "Where the law requires a consultation before a regulation is approved, Deliber follows each step it sets out, so it can serve as the official procedure." },
      { icon: "doc", text: "When it closes, it prepares a PDF report with the results, ready to be added to the regulation's file." },
    ] as { icon: IconName; text: string }[],
    spots: [
      { title: "Every step, in order", body: "From preparing the texts to reviewing participants' proposals, seeing the results and producing the report." },
      { title: "The consultation's details", body: "The topic, the case number, who is running it and when it opens and closes." },
      { title: "Where it stands", body: "In preparation, open or closed. Once it closes, the votes are locked." },
      { title: "How many people take part", body: "Participants and votes, without presenting them as if they spoke for the whole population." },
    ],
    eyebrow: "Deliber · In development",
    hero: ["Deliberate", "before deciding"],
    heroSubtitle:
      "Deliber is a web app for deliberating with citizens before a decision is made: a regulation, a plan or a project. People take part from their phones and, at the end, the organiser receives a report on what came out of the deliberation.",
    tryIt: "Try Deliber",
    howItWorks: "See how it works",
    anchor: "what-it-is",
    whatLabel: "(01) What it is",
    whatLead:
      "When a decision affects many people, it is worth deliberating on it before it is made. Deliber makes that deliberation real.",
    whatBody: [
      "The usual approach is a suggestion box or a survey that hardly anyone answers. The few responses that come in are hard to organise and easily get lost.",
      "With Deliber, the organiser sets out the issue in short, clear statements, and each person says whether they agree or not, one by one. That shows where there is agreement and where there is not, and everything is on record for when the time comes to decide.",
    ],
    cardsLabel: "How Deliber works",
    cardBody: "It runs in the browser, with nothing to install. On phones and computers.",
    citizens: {
      eyebrow: "For citizens",
      title: "Read, vote and see what others think",
      body: "Before voting, each participant can read a summary of what is being proposed, with its pros and cons. They then answer the statements one by one and, while the consultation is still open, can see where agreement is emerging. If something is missing, they can propose a new statement.",
      steps: ["The summary", "The vote", "The results"],
    },
    organisers: {
      eyebrow: "For organisers",
      title: "Set up the consultation, without the hassle",
      body: "Whoever runs the deliberation explains what problem needs solving and what the options are, and writes the statements to be voted on, in a neutral tone and with arguments for and against. Once the consultation opens, that content can no longer be changed, so everyone votes on the same thing.",
    },
    trackingLabel: "(04) Tracking",
    trackingSide: "Management dashboard",
    trackingTitle: "The whole consultation on a single screen",
    reportLabel: "(05) At the end",
    reportTitle: "A report for data-based decisions",
    reportBody:
      "When the consultation closes, Deliber prepares a PDF report with the results. It also makes clear what cannot be concluded, for example if few people took part.",
    reportItems: [
      "How many people took part and how this was verified.",
      "Where there was agreement and where there was not, without overstating what the data say.",
      "The organiser's conclusions, written by their own team.",
      "A code that proves the document has not been altered.",
    ],
    closingLabel: "Deliber is in development",
    closingTitle: "Would you like to try it?",
    closingBody: "We are looking for organisations with a decision coming up to test Deliber on a real case.",
    closingCta: "Write to the observatory",
  },
};

export const softwareMetadata = (lang: Lang) =>
  pageMetadata({ lang, title: SOFTWARE_TEXT[lang].title, description: SOFTWARE_TEXT[lang].description, paths: ROUTES.software, absoluteTitle: true });

/* Aire vertical común a todas las secciones, para que cada bloque se lea por separado. */
const SECTION_Y = "py-[clamp(3.5rem,11vh,8rem)]";

/* Capturas reales de la aplicación (consulta de ejemplo «Ordenanza de terrazas»), en español en las dos versiones. */
const SHOT_SRC = {
  voteDesk: "/deliber/votacion-escritorio.webp",
  voteMobile: "/deliber/votacion-movil.webp",
  dossierMobile: "/deliber/ficha-movil.webp",
  agreementsMobile: "/deliber/acuerdos-movil.webp",
  memory: "/deliber/memoria-escritorio.webp",
  statements: "/deliber/afirmaciones-escritorio.webp",
  panel: "/deliber/panel-escritorio.webp",
  report: "/deliber/informe-a4.webp",
};

type ShotKey = keyof typeof SHOT_SRC;

const shotsFor = (lang: Lang) =>
  Object.fromEntries(
    (Object.keys(SHOT_SRC) as ShotKey[]).map((key) => [key, { src: SHOT_SRC[key], alt: SOFTWARE_TEXT[lang].shots[key] }]),
  ) as Record<ShotKey, { src: string; alt: string }>;

/* Posición de cada marca sobre la captura del panel; el texto va en TEXT. */
const SPOT_POSITIONS = [
  { side: "left", x: 19.5, y: 34 },
  { side: "left", x: 40, y: 16 },
  { side: "right", x: 40, y: 57 },
  { side: "right", x: 35, y: 81 },
] as const;

export function SoftwarePage({ lang }: { lang: Lang }) {
  const t = SOFTWARE_TEXT[lang];
  const SHOTS = shotsFor(lang);
  const facts = t.facts;
  const spots = SPOT_POSITIONS.map((position, i) => ({ ...position, ...t.spots[i] }));
  const leftSpots = spots.map((spot, i) => ({ ...spot, n: i + 1 })).filter((spot) => spot.side === "left");
  const rightSpots = spots.map((spot, i) => ({ ...spot, n: i + 1 })).filter((spot) => spot.side === "right");
  const url = absoluteUrl(path(lang, "software"));

  return (
    <div className="overflow-x-hidden">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebApplication",
              "@id": `${url}#app`,
              name: "Deliber",
              description: t.description,
              url,
              applicationCategory: "GovernmentApplication",
              operatingSystem: "Web",
              browserRequirements: t.browser,
              inLanguage: SITE[lang].inLanguage,
              creativeWorkStatus: t.status,
              featureList: facts.map((fact) => fact.text),
              screenshot: Object.values(SHOTS).map((shot) => ({ "@type": "ImageObject", url: absoluteUrl(shot.src), caption: shot.alt })),
              creator: { "@id": ORGANIZATION_ID },
              publisher: { "@id": ORGANIZATION_ID },
            },
            breadcrumbs([["Deliber", path(lang, "software")]], lang),
          ],
        }}
      />

      {/* ——— Titular: la misma cabecera que el resto de páginas ——— */}
      <PageHero
        eyebrow={t.eyebrow}
        title={<SplitTitle lines={t.hero} />}
        titleClassName="max-w-none leading-[0.9]"
        subtitle={t.heroSubtitle}
        motif="votes"
      >
        <ArrowLink href={CONTACT_MAILTO}>{t.tryIt}</ArrowLink>
        <ArrowLink href={`#${t.anchor}`} tone="line">
          {t.howItWorks}
        </ArrowLink>
      </PageHero>

      {/* ——— Pantalla: escritorio + móvil ——— */}
      <section className="relative border-b border-rule bg-[#e4e2dd] px-[clamp(1.25rem,5vw,6rem)] pt-[clamp(3.5rem,10vh,7rem)] pb-[clamp(5rem,16vh,11rem)]">
        <div className="relative mx-auto max-w-[1180px]">
          <Win>
            <Shot {...SHOTS.voteDesk} ratio="1440 / 900" priority />
          </Win>
          <div className="absolute -right-[2%] -bottom-[14%] w-[22%] min-w-[7.5rem]">
            <Phone {...SHOTS.voteMobile} />
          </div>
        </div>
      </section>

      {/* ——— Qué es ——— */}
      <section id={t.anchor} className={cn("scroll-mt-20 border-b border-rule", SECTION_Y, GUTTER)}>
        <Label className="text-graphite">{t.whatLabel}</Label>
        <p className="mt-8 max-w-[30ch] text-[clamp(1.6rem,2.6vw,2.6rem)] leading-[1.08] tracking-[-0.02em] text-ink">
          {t.whatLead}
        </p>
        <div className="mt-14 grid max-w-[64rem] gap-x-12 gap-y-6 md:grid-cols-2">
          {t.whatBody.map((paragraph) => (
            <p key={paragraph} className="text-[0.98rem] leading-relaxed text-graphite">
              {paragraph}
            </p>
          ))}
        </div>
      </section>

      {/* ——— Tarjetas ——— */}
      <section className="border-b border-rule">
        <ul aria-label={t.cardsLabel} className="-mr-px -mb-px grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
          {[facts[0], null, ...facts.slice(1)].map((fact, index) =>
            fact ? (
              <li key={fact.icon} className={cn(CELL, "flex flex-row items-start gap-5 p-[clamp(1.25rem,2.2vw,2rem)] sm:min-h-[16rem] sm:flex-col sm:gap-0")}>
                <FactIcon name={fact.icon} />
                <p className="text-[0.98rem] leading-relaxed text-ink sm:mt-auto sm:pt-10">{fact.text}</p>
              </li>
            ) : (
              <li key="deliber" className={cn(CELL, "relative flex min-h-[12rem] flex-col overflow-hidden bg-ink sm:min-h-[16rem] p-[clamp(1.25rem,2.2vw,2rem)] text-paper")}>
                <div className="absolute right-[7%] -bottom-[38%] w-[40%] rotate-[4deg]" aria-hidden="true">
                  <Phone src={SHOTS.dossierMobile.src} alt="" />
                </div>
                <div className="relative max-w-[52%]">
                  <p className="text-[clamp(1.6rem,2.2vw,2.2rem)] leading-none tracking-[-0.02em] uppercase">Deliber</p>
                  <p className="mt-2 text-sm leading-relaxed text-paper/70">{t.cardBody}</p>
                </div>
              </li>
            ),
          )}
        </ul>
      </section>

      {/* ——— Para la ciudadanía: tres móviles ——— */}
      <Feature
        index="02"
        eyebrow={t.citizens.eyebrow}
        title={t.citizens.title}
        body={t.citizens.body}
        tone="bg-rose/60"
      >
        <ol className="mx-auto flex max-w-[1000px] snap-x snap-mandatory items-start gap-5 overflow-x-auto [scrollbar-width:none] max-sm:-mx-[clamp(1.25rem,5vw,6rem)] max-sm:scroll-px-[clamp(1.25rem,5vw,6rem)] max-sm:px-[clamp(1.25rem,5vw,6rem)] sm:grid sm:grid-cols-3 sm:gap-[clamp(0.75rem,3vw,3rem)] sm:overflow-visible">
          {[
            { shot: SHOTS.dossierMobile, label: t.citizens.steps[0] },
            { shot: SHOTS.voteMobile, label: t.citizens.steps[1] },
            { shot: SHOTS.agreementsMobile, label: t.citizens.steps[2] },
          ].map((item, i) => (
            <li key={item.label} className={cn("w-[62%] shrink-0 snap-start sm:w-auto", i === 1 && "lg:-translate-y-10")}>
              <Phone {...item.shot} />
              <div className="mt-4 flex items-baseline gap-2">
                <Label className="text-graphite">{String(i + 1).padStart(2, "0")}</Label>
                <Label className="text-ink">{item.label}</Label>
              </div>
            </li>
          ))}
        </ol>
      </Feature>

      {/* ——— Para quien convoca: dos ventanas ——— */}
      <Feature
        index="03"
        eyebrow={t.organisers.eyebrow}
        title={t.organisers.title}
        body={t.organisers.body}
        tone="bg-ochre/35"
      >
        <div className="relative mx-auto max-w-[1180px] pb-[12%]">
          <div className="w-[78%]">
            <Win>
              <Shot {...SHOTS.memory} ratio="1440 / 900" />
            </Win>
          </div>
          <div className="absolute right-0 bottom-0 w-[60%]">
            <Win>
              <Shot {...SHOTS.statements} ratio="1440 / 900" />
            </Win>
          </div>
        </div>
      </Feature>

      {/* ——— Pantalla anotada ——— */}
      <section className={cn("border-b border-rule", SECTION_Y, GUTTER)}>
        <div className="flex items-baseline justify-between gap-4">
          <Label className="text-graphite">{t.trackingLabel}</Label>
          <Label className="hidden text-graphite sm:inline">{t.trackingSide}</Label>
        </div>
        <h2 className={cn(H2, "mt-6 max-w-[18ch]")}>{t.trackingTitle}</h2>
        <div className="mt-[clamp(2.5rem,7vh,5rem)] grid gap-6 lg:gap-10 lg:grid-cols-[minmax(0,0.24fr)_minmax(0,1fr)_minmax(0,0.24fr)] lg:items-center">
          <SpotList items={leftSpots} className="order-2 lg:order-1" />
          <div className="relative order-1 lg:order-2">
            <Win>
              <Shot {...SHOTS.panel} ratio="1440 / 900" />
            </Win>
            {spots.map((spot, i) => (
              <span
                key={spot.title}
                className="absolute grid size-6 -translate-x-1/2 sm:size-7 -translate-y-1/2 place-items-center rounded-full bg-vermilion font-label text-[11px] text-paper shadow-[0_0_0_4px_rgb(239_239_237/0.85)]"
                style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                aria-hidden="true"
              >
                {i + 1}
              </span>
            ))}
          </div>
          <SpotList items={rightSpots} className="order-3" />
        </div>
      </section>

      {/* ——— Informe ——— */}
      <section className="grid border-b border-rule lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className={cn("flex flex-col border-b border-rule lg:border-r lg:border-b-0", SECTION_Y, GUTTER)}>
          <Label className="text-graphite">{t.reportLabel}</Label>
          <h2 className={cn(H2, "mt-6 max-w-[14ch]")}>{t.reportTitle}</h2>
          <p className="mt-8 max-w-[48ch] text-[0.98rem] leading-relaxed text-graphite">
            {t.reportBody}
          </p>
          <ul className="mt-10 max-w-[48ch] space-y-4">
            {t.reportItems.map((item) => (
              <li key={item} className="flex items-start gap-3 text-[0.95rem] leading-relaxed">
                <span className="mt-[0.55em] size-1.5 shrink-0 bg-ink" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative overflow-hidden bg-[#e4e2dd] px-[clamp(1.25rem,4vw,4rem)] pt-[clamp(3.5rem,11vh,8rem)]">
          <figure className="mx-auto max-w-[34rem] translate-y-px bg-white shadow-[0_26px_60px_-28px_rgb(17_17_17/0.5)]">
            <img src={SHOTS.report.src} alt={SHOTS.report.alt} loading="lazy" className="block h-[min(60svh,28rem)] w-full object-cover object-top lg:h-[min(70svh,40rem)]" />
          </figure>
        </div>
      </section>

      {/* ——— Cierre ——— */}
      <section className={cn("flex flex-col gap-8 bg-ink py-[clamp(4rem,13vh,9rem)] text-paper lg:flex-row lg:items-end lg:justify-between", GUTTER)}>
        <div>
          <Label className="text-paper/60">{t.closingLabel}</Label>
          <h2 className="mt-5 max-w-[16ch] text-[clamp(2rem,min(4vw,7vh),4.4rem)] leading-[0.92] tracking-[-0.02em] uppercase">
            {t.closingTitle}
          </h2>
          <p className="mt-5 max-w-[50ch] text-[0.98rem] leading-relaxed text-paper/70">
            {t.closingBody}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <ArrowLink href={CONTACT_MAILTO} tone="paper">
            {t.closingCta}
          </ArrowLink>
        </div>
      </section>
    </div>
  );
}

/* ——— Piezas ——— */

/** Ventana de navegador: barra con tres puntos y la captura dentro. */
function Win({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-hidden border border-rule bg-white shadow-[0_30px_70px_-34px_rgb(17_17_17/0.55)]">
      <div className="flex items-center gap-1.5 border-b border-rule px-3 py-2" aria-hidden="true">
        {ACCENTS.slice(0, 3).map((accent) => (
          <span key={accent} className={cn("size-2 rounded-full", accent)} />
        ))}
      </div>
      {children}
    </div>
  );
}

function Shot({ src, alt, ratio, priority = false }: { src: string; alt: string; ratio: string; priority?: boolean }) {
  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      className="block h-auto w-full"
      style={{ aspectRatio: ratio }}
    />
  );
}

/** Móvil: marco negro con esquinas redondeadas. */
function Phone({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="overflow-hidden rounded-[clamp(1rem,2.4vw,2rem)] border-[clamp(4px,0.5vw,7px)] border-ink bg-white shadow-[0_30px_60px_-30px_rgb(17_17_17/0.6)]">
      <img src={src} alt={alt} loading="lazy" className="block aspect-[390/844] h-auto w-full object-cover object-top" />
    </div>
  );
}

function Feature({
  index,
  eyebrow,
  title,
  body,
  tone,
  children,
}: {
  index: string;
  eyebrow: string;
  title: string;
  body: string;
  tone: string;
  children: ReactNode;
}) {
  return (
    <section className="border-b border-rule">
      <div className={cn("border-b border-rule pt-[clamp(3.5rem,11vh,8rem)] pb-[clamp(2.5rem,7vh,5rem)]", GUTTER)}>
        <Label className="text-graphite">
          ({index}) {eyebrow}
        </Label>
        <h2 className={cn(H2, "mt-6 max-w-[18ch]")}>{title}</h2>
        <p className={cn(LEAD, "mt-8 max-w-[56ch]")}>{body}</p>
      </div>
      <div className={cn("px-[clamp(1.25rem,5vw,6rem)] py-[clamp(3.5rem,11vh,8rem)]", tone)}>{children}</div>
    </section>
  );
}

function SpotList({ items, className }: { items: { n: number; title: string; body: string }[]; className?: string }) {
  return (
    <ol className={cn("grid gap-6 sm:grid-cols-2 lg:grid-cols-1", className)}>
      {items.map((item) => (
        <li key={item.n} className="border-t border-rule pt-3">
          <div className="flex items-center gap-3">
            <span className="grid size-6 place-items-center rounded-full bg-vermilion font-label text-[10px] text-paper">{item.n}</span>
            <Index n={item.n} />
          </div>
          <p className="mt-3 text-[1.05rem] leading-tight font-medium">{item.title}</p>
          <p className="mt-1.5 text-sm leading-relaxed text-graphite">{item.body}</p>
        </li>
      ))}
    </ol>
  );
}

type IconName = "card" | "id" | "law" | "doc";

/** Iconos macizos de las tarjetas. */
function FactIcon({ name }: { name: IconName }) {
  const common = { viewBox: "0 0 48 48", "aria-hidden": true, className: "size-11 shrink-0 text-ink" } as const;
  if (name === "card") {
    return (
      <svg {...common} fill="currentColor">
        <rect x="4" y="8" width="40" height="24" rx="4" />
        <rect x="4" y="36" width="12" height="6" rx="3" className="text-leaf" fill="currentColor" />
        <rect x="18" y="36" width="12" height="6" rx="3" className="text-graphite" fill="currentColor" opacity="0.35" />
        <rect x="32" y="36" width="12" height="6" rx="3" className="text-vermilion" fill="currentColor" />
      </svg>
    );
  }
  if (name === "id") {
    return (
      <svg {...common} fill="currentColor">
        <path fillRule="evenodd" d="M8 8h32a4 4 0 0 1 4 4v24a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4Zm9 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm-8 18c0-4 4-6 8-6s8 2 8 6v1H9v-1Zm20-15h11v3H29v-3Zm0 7h8v3h-8v-3Z" />
      </svg>
    );
  }
  if (name === "law") {
    return (
      <svg {...common} fill="currentColor">
        <path d="M22 4h4v6h12l-6 14a7 7 0 0 0 12 0l-6-14h-2v-2H26v32h8v4H14v-4h8V8H12v2h-2L4 24a7 7 0 0 0 12 0l-6-14h12V4Zm-12 9 4 10H6l4-10Zm28 0 4 10h-8l4-10Z" />
      </svg>
    );
  }
  return (
    <svg {...common} fill="currentColor">
      <path fillRule="evenodd" d="M10 4h20l10 10v28a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm18 2v10h10L28 6ZM15 24h18v3H15v-3Zm0 7h18v3H15v-3Zm0 7h11v3H15v-3Z" />
      <circle cx="37" cy="38" r="7" className="text-leaf" fill="currentColor" />
    </svg>
  );
}
