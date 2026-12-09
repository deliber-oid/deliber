"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Arrow, arrowButtonClass, Label } from "@/components/web/ui";
import { COOKIE_NOTICE_KEY } from "@/config/web-content";
import { path, type Lang } from "@/i18n/locales";

const TEXT = {
  es: {
    title: "Uso de cookies",
    body: "Utilizamos cookies propias para el funcionamiento de la web y para recordar tus preferencias. Puedes aceptarlas, rechazarlas o consultar más información en nuestra",
    policy: "Política de cookies",
    accept: "Aceptar",
    decline: "Rechazar",
    more: "Más información",
  },
  en: {
    title: "Use of cookies",
    body: "We use our own cookies to make the website work and to remember your preferences. You can accept them, reject them or find out more in our",
    policy: "Cookie policy",
    accept: "Accept",
    decline: "Reject",
    more: "More information",
  },
};

/** Aviso de cookies estándar: Aceptar / Rechazar / Más información. Guarda la elección en localStorage. */
export function WebCookieBanner({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const policy = path(lang, "cookies");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const choice = localStorage.getItem(COOKIE_NOTICE_KEY);
      setVisible(choice !== "accepted" && choice !== "declined");
    } catch {
      setVisible(true);
    }
  }, []);

  function choose(value: "accepted" | "declined") {
    try {
      localStorage.setItem(COOKIE_NOTICE_KEY, value);
    } catch {
      /* sin almacenamiento: solo ocultamos */
    }
    setVisible(false);
  }

  return (
    <AnimatePresence>
      {visible ? (
        <motion.aside
          role="region"
          aria-labelledby="cookie-notice-title"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-auto fixed right-4 bottom-4 left-4 z-[60] lg:left-[calc(72px+1rem)]"
        >
          <div className="ml-auto grid max-w-2xl border border-rule bg-paper text-ink sm:grid-cols-[auto_minmax(0,1fr)]">
            <div className="hidden w-20 place-items-center border-r border-rule bg-rose sm:grid" aria-hidden="true">
              <span className="size-6 rounded-full bg-ink" />
            </div>
            <div className="p-5">
              <h2 id="cookie-notice-title">
                <Label>{t.title}</Label>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-graphite">
                {t.body}{" "}
                <Link href={policy} className="text-ink underline underline-offset-4">
                  {t.policy}
                </Link>
                .
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => choose("accepted")} className={arrowButtonClass("ink", "h-10")}>
                  {t.accept}
                  <Arrow />
                </button>
                <button type="button" onClick={() => choose("declined")} className={arrowButtonClass("line", "h-10")}>
                  {t.decline}
                </button>
                <Link
                  href={policy}
                  className="inline-flex h-10 items-center px-3 underline-offset-4 hover:underline"
                >
                  <Label>{t.more}</Label>
                </Link>
              </div>
            </div>
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}
