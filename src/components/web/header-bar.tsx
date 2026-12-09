"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Ronda } from "@/components/web/figures";
import { Arrow, GUTTER } from "@/components/web/ui";
import { PRODUCT_NAME, SHOW_RESEARCH } from "@/config/product";
import { CONTACT_EMAIL, CONTACT_MAILTO } from "@/config/web-content";
import { path, switchPath, type Lang } from "@/i18n/locales";
import { cn } from "@/lib/utils";

const COOKIE = "deliber-lang";

/* Investigación aún no tiene versión en inglés: en inglés no sale en el menú. */
const navigation = {
  es: [
    { label: "Publicaciones", href: path("es", "publications") },
    { label: "Investigación", href: "/investigacion" },
    { label: "¿Qué hacemos?", href: path("es", "about") },
    { label: "Deliber", href: path("es", "software") },
  ],
  en: [
    { label: "Publications", href: path("en", "publications") },
    { label: "What we do", href: path("en", "about") },
    { label: "Deliber", href: path("en", "software") },
  ],
} as const;

const languages = [
  { id: "es", label: "ES", name: "Español" },
  { id: "en", label: "EN", name: "English" },
] as const;

const label = "font-label text-[11px] leading-none tracking-[0.14em] uppercase";

/** Recuerda el idioma elegido (cookie de preferencias descrita en la política de cookies). */
function writeLang(lang: Lang) {
  document.cookie = `${COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
}

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function WebHeaderBar({ lang }: { lang: Lang }) {
  const pathname = usePathname() ?? "/";
  const links = navigation[lang].filter((link) => SHOW_RESEARCH || link.href !== "/investigacion");
  const home = path(lang, "home");
  // En las páginas de error Next da rutas internas (/_not-found): el idioma activo lleva entonces a la portada.
  const current = pathname.startsWith("/_") ? home : pathname;

  const langSwitch = (vertical: boolean) => (
    <div
      className={cn("flex items-center gap-1", vertical && "flex-col")}
      role="group"
      aria-label={lang === "es" ? "Idioma" : "Language"}
    >
      {languages.map((language) => {
        const active = lang === language.id;
        return (
          <Link
            key={language.id}
            href={active ? current : switchPath(pathname, language.id)}
            hrefLang={language.id}
            lang={language.id}
            aria-current={active ? "true" : undefined}
            aria-label={language.name}
            onClick={() => writeLang(language.id)}
            className={cn(
              label,
              "grid h-7 w-7 place-items-center border transition-colors",
              active ? "border-rule bg-ink text-paper" : "border-transparent text-graphite hover:text-ink",
            )}
          >
            {language.label}
          </Link>
        );
      })}
    </div>
  );

  return (
    <header>
      {/* Raíl vertical — escritorio */}
      <div className="fixed inset-y-0 left-0 z-50 hidden w-[72px] flex-col items-center border-r border-rule bg-paper lg:flex">
        <Link href={home} aria-label={PRODUCT_NAME} data-hero-intro={pathname === home ? "" : undefined} className="group grid h-[72px] w-full shrink-0 place-items-center">
          <Ronda className="size-9 text-ink transition-transform duration-700 group-hover:rotate-[120deg]" />
        </Link>

        <nav
          aria-label={lang === "es" ? "Sitio" : "Site"}
          className="flex min-h-0 w-full flex-col items-center gap-[clamp(0.9rem,3.2vh,2.25rem)] border-t border-rule pt-[clamp(1rem,3vh,2rem)] [@media(max-height:720px)]:[&_a]:text-[10px]"
        >
          {links.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  label,
                  "rail-label relative transition-colors",
                  active ? "text-ink" : "text-graphite hover:text-ink",
                )}
              >
                {link.label}
                {active ? (
                  <span className="absolute top-1/2 -left-3 size-1.5 -translate-y-1/2 rounded-full bg-ink" aria-hidden="true" />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto flex w-full shrink-0 flex-col items-center gap-3 pt-4">
          {langSwitch(false)}
          {/* Bloque decorativo: no enlaza a ninguna parte. */}
          <div aria-hidden="true" className="grid h-14 w-full place-items-center border-t border-rule bg-ink text-paper">
            <svg width="18" height="18" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M3 11 11 3M5 3h6v6" fill="none" stroke="currentColor" strokeWidth="1.3" />
            </svg>
          </div>
        </div>
      </div>

      {/* Barra superior — móvil y tableta: logo y botón de menú */}
      <MobileBar lang={lang} pathname={pathname} home={home} links={links} langSwitch={langSwitch(false)} />
    </header>
  );
}

const MENU_TEXT = {
  es: { open: "Abrir menú", close: "Cerrar menú", menu: "Menú", contact: "Contacto" },
  en: { open: "Open menu", close: "Close menu", menu: "Menu", contact: "Contact" },
};

/**
 * Barra de móvil y tableta: una sola fila con el logo y el botón de menú.
 * El menú ocupa la pantalla bajo la barra, con los enlaces grandes y numerados, el idioma y el contacto.
 */
function MobileBar({
  lang,
  pathname,
  home,
  links,
  langSwitch,
}: {
  lang: Lang;
  pathname: string;
  home: string;
  links: readonly { label: string; href: string }[];
  langSwitch: ReactNode;
}) {
  const t = MENU_TEXT[lang];
  const [open, setOpen] = useState(false);
  const [seenPath, setSeenPath] = useState(pathname);

  // Al cambiar de página el menú se cierra solo.
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    // Si la ventana pasa a escritorio, el raíl sustituye al menú.
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onDesktop = () => desktop.matches && setOpen(false);
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", close);
    desktop.addEventListener("change", onDesktop);
    return () => {
      document.documentElement.style.overflow = overflow;
      window.removeEventListener("keydown", close);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [open]);

  return (
    <div className="sticky top-0 z-50 border-b border-rule bg-paper lg:hidden">
      <div className={cn("flex h-14 items-center justify-between", GUTTER)}>
        <Link href={home} className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <Ronda className="size-7 text-ink" />
          <span className="text-[1.15rem] leading-none font-medium tracking-[-0.01em] text-ink">{PRODUCT_NAME}</span>
        </Link>

        <button
          type="button"
          aria-expanded={open}
          aria-controls="menu-movil"
          aria-label={open ? t.close : t.open}
          onClick={() => setOpen((value) => !value)}
          className="-mr-2 flex h-10 items-center gap-3 px-2 text-ink"
        >
          <span className={cn(label, "hidden min-[360px]:inline")}>{t.menu}</span>
          <span className="relative block h-3 w-6" aria-hidden="true">
            <span
              className={cn(
                "absolute left-0 h-[1.5px] w-full bg-current transition-transform duration-300",
                open ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0",
              )}
            />
            <span
              className={cn(
                "absolute left-0 h-[1.5px] w-full bg-current transition-transform duration-300",
                open ? "top-1/2 -translate-y-1/2 -rotate-45" : "bottom-0",
              )}
            />
          </span>
        </button>
      </div>

      <div
        id="menu-movil"
        hidden={!open}
        className="fixed inset-x-0 top-[57px] bottom-0 overflow-y-auto overscroll-contain border-t border-rule bg-paper"
      >
        <div className="flex min-h-full flex-col">
          <nav aria-label={lang === "es" ? "Sitio" : "Site"}>
            <ul>
              <li className="border-b border-rule">
                <MenuLink href={home} n={0} label={lang === "es" ? "Inicio" : "Home"} active={pathname === home} />
              </li>
              {links.map((link, index) => (
                <li key={link.href} className="border-b border-rule">
                  <MenuLink href={link.href} n={index + 1} label={link.label} active={isActive(pathname, link.href)} />
                </li>
              ))}
            </ul>
          </nav>

          <div className={cn("mt-auto flex flex-col gap-6 pt-10 pb-[max(1.5rem,env(safe-area-inset-bottom))]", GUTTER)}>
            <div>
              <span className={cn(label, "text-graphite")}>{t.contact}</span>
              <a href={CONTACT_MAILTO} className="mt-3 block text-[1.15rem] text-ink underline-offset-4 hover:underline">
                {CONTACT_EMAIL}
              </a>
            </div>
            <div className="flex items-center justify-between border-t border-rule pt-5">
              <span className={cn(label, "text-graphite")}>{lang === "es" ? "Idioma" : "Language"}</span>
              {langSwitch}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MenuLink({ href, n, label: text, active }: { href: string; n: number; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn("group flex items-center gap-4 py-5 transition-colors", GUTTER, active ? "text-ink" : "text-ink hover:bg-ink hover:text-paper")}
    >
      <span className={cn(label, "w-6 text-graphite group-hover:text-paper/60")}>{String(n).padStart(2, "0")}</span>
      <span className="flex-1 text-[clamp(1.9rem,8.5vw,3rem)] leading-[0.95] font-normal tracking-[-0.025em] uppercase">{text}</span>
      {active ? (
        <span className="size-2.5 rounded-full bg-vermilion" aria-hidden="true" />
      ) : (
        <Arrow className="transition-transform group-hover:translate-x-1" />
      )}
    </Link>
  );
}
