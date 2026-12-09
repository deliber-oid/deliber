import Link from "next/link";
import { LINKEDIN_URL, PRODUCT_NAME, SUBSTACK_URL } from "@/config/product";
import { CONTACT_EMAIL, CONTACT_MAILTO, legalLinks } from "@/config/web-content";
import { GUTTER, Label } from "@/components/web/ui";
import { FooterMark } from "@/components/web/footer-mark";
import { path, type Lang } from "@/i18n/locales";
import { SITE } from "@/i18n/site";
import { cn } from "@/lib/utils";

/** Pie mínimo: logo y nombre a la izquierda; correo, redes y enlaces legales a la derecha. */
export function WebFooter({ lang }: { lang: Lang }) {
  return (
    <footer className={cn("flex flex-wrap items-center justify-between gap-x-6 gap-y-4 py-5 text-ink", GUTTER)}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Link href={path(lang, "home")} className="flex items-center gap-2.5">
          <FooterMark />
          <span className="text-[1.15rem] leading-none font-semibold tracking-[-0.02em] text-ink">{PRODUCT_NAME}</span>
        </Link>
        <span className="text-sm leading-snug text-graphite">{SITE[lang].title}</span>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <a href={CONTACT_MAILTO} className="text-sm text-ink underline-offset-4 transition-colors hover:text-vermilion hover:underline">
          {CONTACT_EMAIL}
        </a>

        <ul className="flex items-center gap-2" aria-label={lang === "es" ? "Redes sociales" : "Social media"}>
          {socials.map((item) => (
            <li key={item.label}>
              <a
                href={item.href}
                target="_blank"
                rel="noopener"
                aria-label={item.label}
                title={item.label}
                className="grid size-9 place-items-center border border-rule text-ink transition-colors hover:bg-ink hover:text-paper"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4" fill="currentColor">
                  <path d={item.icon} />
                </svg>
              </a>
            </li>
          ))}
        </ul>

        <nav aria-label="Legal" className="flex flex-wrap items-center gap-6">
          {legalLinks[lang].map((link) => (
            <Link key={link.href} href={link.href} className="transition-colors hover:text-vermilion">
              <Label>{link.label}</Label>
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}

/* Logotipos oficiales simplificados de cada red (Simple Icons, licencia CC0). */
const socials = [
  {
    label: "LinkedIn",
    href: LINKEDIN_URL,
    icon: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  },
  {
    label: "Substack",
    href: SUBSTACK_URL,
    icon: "M22.539 8.242H1.46V5.406h21.08v2.836zM1.46 10.812V24L12 18.11 22.54 24V10.812H1.46zM22.54 0H1.46v2.836h21.08V0z",
  },
];
