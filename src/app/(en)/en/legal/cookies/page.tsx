import Link from "next/link";
import { LegalLayout } from "@/components/web/legal-layout";
import { path, ROUTES } from "@/i18n/locales";
import { pageMetadata } from "@/i18n/site";
import { COOKIE_NOTICE_KEY } from "@/config/web-content";

const DESCRIPTION = "Deliber's cookie policy: which cookies the website uses, what they are for and how to manage them.";

export const metadata = pageMetadata({ lang: "en", title: "Cookie policy", description: DESCRIPTION, paths: ROUTES.cookies });

const rows = [
  { name: "deliber-lang", type: "First-party · Preferences", purpose: "Remember the language chosen by the user.", lasts: "1 year" },
  {
    name: COOKIE_NOTICE_KEY,
    type: "First-party · Technical (local storage)",
    purpose: "Remember whether the user has accepted or rejected cookies.",
    lasts: "Persistent",
  },
  {
    name: "agora_session",
    type: "First-party · Technical",
    purpose: "Anonymously identify the session in the participation tool.",
    lasts: "30 days",
  },
  { name: "agora_admin", type: "First-party · Technical", purpose: "Keep dashboard administrators signed in.", lasts: "8 hours" },
];

const browsers = [
  { name: "Google Chrome", href: "https://support.google.com/chrome/answer/95647?hl=en" },
  { name: "Mozilla Firefox", href: "https://support.mozilla.org/en-US/kb/clear-cookies-and-site-data-firefox" },
  { name: "Safari", href: "https://support.apple.com/en-gb/guide/safari/sfri11471/mac" },
  { name: "Microsoft Edge", href: "https://support.microsoft.com/en-gb/microsoft-edge/delete-cookies-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09" },
];

export default function CookiePolicyPage() {
  return (
    <LegalLayout title="Cookie policy" updated="8 December 2026" lang="en">
      <section>
        <p>
          This is an English translation provided for information. In case of any discrepancy, the{" "}
          <Link href={path("es", "cookies")} hrefLang="es">
            Spanish version
          </Link>{" "}
          prevails.
        </p>
      </section>

      <section>
        <h2>1. What are cookies?</h2>
        <p>
          Cookies are small files downloaded to the user's device when visiting certain web pages. Among other things, they make it
          possible to store and retrieve information about browsing or the user's preferences. This policy also applies to similar
          technologies, such as the browser's local storage.
        </p>
      </section>

      <section>
        <h2>2. Types of cookies</h2>
        <ul>
          <li>
            <strong>Technical:</strong> needed for the website to work and to provide the services requested by the user.
          </li>
          <li>
            <strong>Preferences:</strong> remember options chosen by the user, such as the language.
          </li>
          <li>
            <strong>Analytics:</strong> measure use of the website for statistical purposes.
          </li>
          <li>
            <strong>Advertising:</strong> manage advertising space and display ads.
          </li>
        </ul>
        <p>
          This website only uses first-party technical and preference cookies. It does not use analytics, advertising or third-party
          cookies.
        </p>
      </section>

      <section>
        <h2>3. Cookies used on this website</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-rule text-ink">
                <th className="py-2 pr-4 font-medium">Cookie</th>
                <th className="py-2 pr-4 font-medium">Type</th>
                <th className="py-2 pr-4 font-medium">Purpose</th>
                <th className="py-2 font-medium">Duration</th>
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
        <h2>4. Legal basis</h2>
        <p>
          Technical and preference cookies requested by the user are exempt from the duty to obtain consent, under Article 22.2 of
          Spanish Law 34/2002 on Information Society Services and Electronic Commerce (LSSI-CE). If other types of cookies are added in
          the future, the user's prior consent will be requested through the cookie notice.
        </p>
      </section>

      <section>
        <h2>5. How to manage or delete cookies</h2>
        <p>Users can allow, block or delete the cookies installed on their device through their browser settings:</p>
        <ul>
          {browsers.map((browser) => (
            <li key={browser.name}>
              <a href={browser.href} rel="noopener noreferrer" target="_blank">
                {browser.name}
              </a>
            </li>
          ))}
        </ul>
        <p>Disabling technical cookies may prevent some parts of the website, such as the participation tool, from working properly.</p>
      </section>

      <section>
        <h2>6. Updates</h2>
        <p>
          This policy may be changed to adapt it to regulatory or technical changes. For more information on how personal data are
          processed, see the <Link href={path("en", "privacy")}>Privacy policy</Link>.
        </p>
      </section>
    </LegalLayout>
  );
}
