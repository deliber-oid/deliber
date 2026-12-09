import Link from "next/link";
import { LegalLayout } from "@/components/web/legal-layout";
import { ROUTES } from "@/i18n/locales";
import { pageMetadata } from "@/i18n/site";
import { COOKIE_NOTICE_KEY } from "@/config/web-content";

const DESCRIPTION = "Política de cookies de Deliber: qué cookies utiliza el sitio web, para qué sirven y cómo gestionarlas.";

export const metadata = pageMetadata({ lang: "es", title: "Política de cookies", description: DESCRIPTION, paths: ROUTES.cookies });

const rows = [
  {
    name: "deliber-lang",
    type: "Propia · Preferencias",
    purpose: "Recordar el idioma elegido por el usuario.",
    lasts: "1 año",
  },
  {
    name: COOKIE_NOTICE_KEY,
    type: "Propia · Técnica (almacenamiento local)",
    purpose: "Recordar si el usuario ha aceptado o rechazado las cookies.",
    lasts: "Persistente",
  },
  {
    name: "agora_session",
    type: "Propia · Técnica",
    purpose: "Identificar de forma anónima la sesión en la herramienta de participación.",
    lasts: "30 días",
  },
  {
    name: "agora_admin",
    type: "Propia · Técnica",
    purpose: "Mantener la sesión de los administradores del panel.",
    lasts: "8 horas",
  },
];

const browsers = [
  { name: "Google Chrome", href: "https://support.google.com/chrome/answer/95647" },
  { name: "Mozilla Firefox", href: "https://support.mozilla.org/es/kb/Borrar%20cookies" },
  { name: "Safari", href: "https://support.apple.com/es-es/guide/safari/sfri11471/mac" },
  { name: "Microsoft Edge", href: "https://support.microsoft.com/es-es/microsoft-edge/eliminar-cookies-en-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09" },
];

export default function CookiesPage() {
  return (
    <LegalLayout title="Política de cookies" updated="8 de diciembre de 2026">
      <section>
        <h2>1. ¿Qué son las cookies?</h2>
        <p>
          Las cookies son pequeños archivos que se descargan en el dispositivo del usuario al acceder a determinadas
          páginas web. Permiten, entre otras cosas, almacenar y recuperar información sobre la navegación o las
          preferencias del usuario. Esta política se aplica también a tecnologías similares, como el almacenamiento local
          del navegador.
        </p>
      </section>

      <section>
        <h2>2. Tipos de cookies</h2>
        <ul>
          <li>
            <strong>Técnicas:</strong> necesarias para el funcionamiento del sitio web y la prestación de los servicios
            solicitados por el usuario.
          </li>
          <li>
            <strong>De preferencias:</strong> permiten recordar opciones elegidas por el usuario, como el idioma.
          </li>
          <li>
            <strong>De análisis:</strong> permiten medir el uso del sitio web con fines estadísticos.
          </li>
          <li>
            <strong>Publicitarias:</strong> permiten gestionar espacios publicitarios y mostrar anuncios.
          </li>
        </ul>
        <p>
          Este sitio web utiliza únicamente cookies propias técnicas y de preferencias. No utiliza cookies de análisis,
          publicitarias ni de terceros.
        </p>
      </section>

      <section>
        <h2>3. Cookies utilizadas en este sitio web</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-rule text-ink">
                <th className="py-2 pr-4 font-medium">Cookie</th>
                <th className="py-2 pr-4 font-medium">Tipo</th>
                <th className="py-2 pr-4 font-medium">Finalidad</th>
                <th className="py-2 font-medium">Duración</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.name} className="border-b border-rule align-top">
                  <td className="py-3 pr-4 font-label text-[12px] text-ink">{row.name}</td>
                  <td className="py-3 pr-4">{row.type}</td>
                  <td className="py-3 pr-4">{row.purpose}</td>
                  <td className="py-3 whitespace-nowrap">{row.lasts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2>4. Base legal</h2>
        <p>
          Las cookies técnicas y de preferencias solicitadas por el usuario están exentas del deber de obtener
          consentimiento, conforme al artículo 22.2 de la Ley 34/2002, de Servicios de la Sociedad de la Información y de
          Comercio Electrónico (LSSI-CE). Si en el futuro se incorporan cookies de otro tipo, se solicitará el
          consentimiento previo del usuario a través del aviso de cookies.
        </p>
      </section>

      <section>
        <h2>5. Cómo gestionar o eliminar las cookies</h2>
        <p>
          El usuario puede permitir, bloquear o eliminar las cookies instaladas en su dispositivo mediante la
          configuración de su navegador:
        </p>
        <ul>
          {browsers.map((browser) => (
            <li key={browser.name}>
              <a href={browser.href} rel="noopener noreferrer" target="_blank">
                {browser.name}
              </a>
            </li>
          ))}
        </ul>
        <p>
          Desactivar las cookies técnicas puede impedir el correcto funcionamiento de algunas partes del sitio web, como la
          herramienta de participación.
        </p>
      </section>

      <section>
        <h2>6. Actualizaciones</h2>
        <p>
          Esta política puede modificarse para adaptarla a cambios normativos o técnicos. Para más información sobre el
          tratamiento de datos personales, consulte la <Link href="/legal/privacidad">Política de privacidad</Link>.
        </p>
      </section>
    </LegalLayout>
  );
}
