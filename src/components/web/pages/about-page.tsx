import type { ReactNode } from "react";
import { WebFaq } from "@/components/web/home/faq";
import { SplitTitle } from "@/components/web/library/fit-text";
import { ACCENTS, Arrow, ArrowLink, GUTTER, H2, Label, PageHero, arrowButtonClass } from "@/components/web/ui";
import { CONTACT_EMAIL } from "@/config/web-content";
import { FOUNDER } from "@/config/product";
import { JsonLd } from "@/components/web/library/json-ld";
import { path, ROUTES, type Lang } from "@/i18n/locales";
import { pageMetadata, SITE } from "@/i18n/site";
import { absoluteUrl, breadcrumbs, FOUNDER_ID, ORGANIZATION_ID, websiteId } from "@/lib/structured-data";
import { cn } from "@/lib/utils";

export const ABOUT_TEXT = {
  es: {
    name: "¿Qué hacemos?",
    /** Título para buscadores: el nombre de la sección más el tema. */
    seoTitle: "¿Qué hacemos? Datos sobre participación ciudadana",
    description:
      "Analizamos con datos la calidad de los procesos participativos en las instituciones españolas y diseñamos soluciones técnicas y regulatorias para que la deliberación ciudadana cuente en las decisiones.",
    title: ["Datos para que", "participar cuente"],
    subtitle:
      "Analizamos con datos la calidad de los procesos participativos en las instituciones españolas e investigamos sobre innovación democrática para que la deliberación ciudadana sea eficaz, rigurosa y tenga peso real en la toma de decisiones.",
    write: "Escríbenos",
    discover: "Conocer Deliber",
    areasLabel: "Qué hacemos",
    areasTitle: "Nuestro trabajo se articula en tres áreas",
    areas: [
      {
        title: "Investigación y auditoría institucional",
        body: "Evaluamos el cumplimiento efectivo de los mecanismos de participación pública en España, como las consultas públicas previas, para detectar dónde falla el diseño normativo o técnico.",
      },
      {
        title: "Análisis y divulgación",
        body: "Publicamos artículos y ensayos conectando el debate institucional español con los estándares de referencia en Europa mediante informes aplicados, policy briefs y publicaciones abiertas.",
      },
      {
        title: "Desarrollo e innovación",
        body: "Diseñamos herramientas abiertas de deliberación digital para que las administraciones puedan consultar a la ciudadanía con identidad verificada, privacidad y búsqueda de consensos.",
      },
    ],
    collaborate: "¿Trabajas en una institución, investigas en gobernanza o quieres colaborar?",
    phasesLabel: "Cómo lo hacemos",
    phasesTitle: "Tres fases conectadas",
    phasesLead:
      "Combinamos el rigor del análisis jurídico con la agilidad de la tecnología abierta. Lo que se aprende en cada fase alimenta a la siguiente.",
    phase: "Fase",
    phases: [
      {
        title: "Datos y auditoría",
        body: "Recopilamos evidencia directa de portales institucionales y expedientes públicos —plazos reales, tasas de participación, trazabilidad de alegaciones— para diagnosticar con precisión dónde fallan los mecanismos actuales.",
      },
      {
        title: "Enfoque comparado y aplicado",
        body: "Contrastamos los problemas detectados en España con las metodologías y marcos regulatorios que ya dan resultados en Europa, y traducimos esa evidencia en recomendaciones prácticas y policy briefs accionables.",
      },
      {
        title: "Tecnología abierta y verificada",
        body: "Trasladamos las conclusiones a Deliber: identificación digital oficial, mecanismos que garantizan el anonimato del participante y algoritmos que detectan puntos de consenso real entre posturas enfrentadas.",
      },
    ],
    teamLabel: "Quiénes somos",
    teamTitle: "Detrás del observatorio",
    portrait: "Retrato de Alejandro Peña",
    role: "Fundador y director",
    bio: "Impulsa el observatorio y coordina sus tres áreas de trabajo: la auditoría de los procesos participativos, el análisis comparado con Europa y el desarrollo de tecnología democrática.",
  },
  en: {
    name: "What we do",
    seoTitle: "What we do: data on citizen participation",
    description:
      "We use data to analyse the quality of participatory processes in Spanish institutions and design technical and regulatory solutions so that citizen deliberation counts in decisions.",
    title: ["Data to make", "participation count"],
    subtitle:
      "We use data to analyse the quality of participatory processes in Spanish institutions and research democratic innovation, so that citizen deliberation is effective, rigorous and carries real weight in decision-making.",
    write: "Write to us",
    discover: "Discover Deliber",
    areasLabel: "What we do",
    areasTitle: "Our work is organised in three areas",
    areas: [
      {
        title: "Research and institutional audit",
        body: "We assess how public participation mechanisms in Spain, such as prior public consultations, work in practice, to find where the regulatory or technical design fails.",
      },
      {
        title: "Analysis and outreach",
        body: "We publish articles and essays that connect the Spanish institutional debate with European benchmarks, through applied reports, policy briefs and open publications.",
      },
      {
        title: "Development and innovation",
        body: "We design open digital deliberation tools so that public administrations can consult citizens with verified identity, privacy and a search for consensus.",
      },
    ],
    collaborate: "Do you work in an institution, research governance or want to collaborate?",
    phasesLabel: "How we do it",
    phasesTitle: "Three connected phases",
    phasesLead:
      "We combine the rigour of legal analysis with the agility of open technology. What we learn in each phase feeds into the next.",
    phase: "Phase",
    phases: [
      {
        title: "Data and audit",
        body: "We gather direct evidence from institutional portals and public records —real deadlines, participation rates, how submissions are followed up— to pinpoint where current mechanisms fail.",
      },
      {
        title: "Comparative, applied approach",
        body: "We compare the problems found in Spain with the methods and regulatory frameworks that already work in Europe, and turn that evidence into practical recommendations and actionable policy briefs.",
      },
      {
        title: "Open, verified technology",
        body: "We bring our conclusions to Deliber: official digital identification, mechanisms that guarantee participants' anonymity and algorithms that detect real consensus between opposing positions.",
      },
    ],
    teamLabel: "Who we are",
    teamTitle: "Behind the observatory",
    portrait: "Portrait of Alejandro Peña",
    role: "Founder and director",
    bio: "He leads the observatory and coordinates its three areas of work: auditing participatory processes, comparative analysis with Europe and the development of democratic technology.",
  },
};

export const aboutMetadata = (lang: Lang) =>
  pageMetadata({ lang, title: ABOUT_TEXT[lang].seoTitle, description: ABOUT_TEXT[lang].description, paths: ROUTES.about });

export function AboutPage({ lang }: { lang: Lang }) {
  const t = ABOUT_TEXT[lang];
  const url = absoluteUrl(path(lang, "about"));
  return (
    <div className="overflow-x-hidden">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "AboutPage",
              "@id": `${url}#page`,
              name: t.name,
              description: t.description,
              url,
              inLanguage: SITE[lang].inLanguage,
              isPartOf: { "@id": websiteId(lang) },
              about: { "@id": ORGANIZATION_ID },
              mentions: { "@id": FOUNDER_ID },
            },
            breadcrumbs([[t.name, path(lang, "about")]], lang),
          ],
        }}
      />

      {/* ——— Cabecera, con el mismo patrón que Publicaciones ——— */}
      <PageHero
        eyebrow={t.name}
        title={<SplitTitle lines={t.title} />}
        titleClassName="max-w-none leading-[0.9]"
        subtitle={t.subtitle}
        motif="consensus"
      >
        <a href={`mailto:${CONTACT_EMAIL}`} className={arrowButtonClass("ink")}>
          {t.write}
          <Arrow className="transition-transform duration-200 group-hover:translate-x-1" />
        </a>
        <ArrowLink href={path(lang, "software")} tone="line">
          {t.discover}
        </ArrowLink>
      </PageHero>

      {/* ——— Qué hacemos: tres áreas en filas grandes ——— */}
      <Block label={t.areasLabel} title={t.areasTitle}>
        <ol className="mt-10 border-b-[1.5px] border-rule">
          {t.areas.map((area, index) => (
            <li
              key={area.title}
              className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 border-t-[1.5px] border-rule py-6 md:grid-cols-[minmax(110px,12%)_minmax(0,1fr)] md:gap-x-5 md:py-8"
            >
              <span className="text-[clamp(24px,3vw,56px)] leading-none font-medium tracking-[-0.03em] tabular-nums">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="flex items-start gap-3 text-[clamp(22px,2.6vw,44px)] leading-[1.02] font-medium tracking-[-0.03em]">
                  {area.title}
                  <span
                    className={cn("mt-[0.25em] size-[0.4em] shrink-0", ACCENTS[index], index % 2 === 0 ? "rounded-full" : "")}
                    aria-hidden="true"
                  />
                </h3>
                <p className="mt-3 max-w-[64ch] text-[1.02rem] leading-relaxed text-graphite">{area.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
          <p className="max-w-[40ch] text-[1.15rem] leading-snug">{t.collaborate}</p>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="group inline-flex items-center gap-3 self-start border-b border-rule pb-1 text-[1.15rem] transition-colors hover:text-vermilion sm:self-auto"
          >
            {CONTACT_EMAIL}
            <Arrow className="transition-transform group-hover:translate-x-1" />
          </a>
        </div>
      </Block>

      {/* ——— Cómo lo hacemos: tres fases en línea, sobre fondo tostado ——— */}
      <Block label={t.phasesLabel} title={t.phasesTitle} lead={t.phasesLead} className="bg-[#e4e2dd]">
        <ol className="relative mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {/* Línea que une las tres fases */}
          <span className="absolute top-[1.75rem] right-0 left-0 hidden h-px bg-ink md:block" aria-hidden="true" />
          {t.phases.map((phase, index) => (
            <li key={phase.title} className="relative">
              <span
                className={cn(
                  "relative grid size-14 place-items-center text-[1.5rem] leading-none font-medium",
                  ACCENTS[index],
                  index % 2 === 0 ? "rounded-full" : "",
                )}
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <Label className="mt-6 block text-graphite">
                {t.phase} {String(index + 1).padStart(2, "0")}
              </Label>
              <h3 className="mt-2 text-[clamp(1.35rem,1.8vw,1.8rem)] leading-[1.05] font-medium tracking-[-0.02em]">{phase.title}</h3>
              <p className="mt-4 max-w-[44ch] text-[1rem] leading-relaxed text-ink/75">{phase.body}</p>
            </li>
          ))}
        </ol>
      </Block>

      {/* ——— Quiénes somos ——— */}
      <Block label={t.teamLabel} title={t.teamTitle}>
        <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:gap-10">
          <img
            src={FOUNDER.image}
            alt={t.portrait}
            width={960}
            height={1200}
            loading="lazy"
            className="block aspect-[4/5] w-full max-w-[18rem] shrink-0 object-cover sm:w-[clamp(13rem,22vw,18rem)]"
          />
          <div className="max-w-[60ch]">
            <p className="text-[clamp(1.6rem,2.4vw,2.4rem)] leading-none font-medium tracking-[-0.03em]">{FOUNDER.name}</p>
            <Label className="mt-3 block text-graphite">{t.role}</Label>
            <p className="mt-4 text-[1.02rem] leading-relaxed text-graphite">{t.bio}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={FOUNDER.linkedin} target="_blank" rel="noopener noreferrer" className={arrowButtonClass("ink")}>
                LinkedIn
                <Arrow className="transition-transform duration-200 group-hover:translate-x-1" />
              </a>
              <a href={`mailto:${CONTACT_EMAIL}`} className={arrowButtonClass("line", "tracking-normal normal-case text-[0.95rem]")}>
                {CONTACT_EMAIL}
                <Arrow className="transition-transform duration-200 group-hover:translate-x-1" />
              </a>
            </div>
          </div>
        </div>
      </Block>

      {/* ——— Preguntas frecuentes ——— */}
      <WebFaq lang={lang} />
    </div>
  );
}

/** Sección alineada a la izquierda, como el índice de Publicaciones: etiqueta, título y contenido. */
function Block({
  label,
  title,
  lead,
  className,
  children,
}: {
  label: string;
  title: string;
  lead?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("border-b border-rule py-[clamp(2.5rem,8vh,5rem)]", GUTTER, className)}>
      <Label className="text-graphite">{label}</Label>
      <h2 className={cn(H2, "mt-5 max-w-[22ch]")}>{title}</h2>
      {lead ? <p className="mt-5 max-w-[60ch] text-[1.05rem] leading-relaxed text-graphite">{lead}</p> : null}
      {children}
    </section>
  );
}
