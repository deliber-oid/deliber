import Link from "next/link";
import { LegalLayout } from "@/components/web/legal-layout";
import { path, ROUTES } from "@/i18n/locales";
import { pageMetadata } from "@/i18n/site";
import { CONTACT_EMAIL, LEGAL_OWNER } from "@/config/web-content";

const DESCRIPTION = "Deliber's privacy policy: data controller, purposes, legal basis, retention, recipients and your rights.";

export const metadata = pageMetadata({ lang: "en", title: "Privacy policy", description: DESCRIPTION, paths: ROUTES.privacy });

export default function PrivacyPage() {
  const mail = <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;

  return (
    <LegalLayout title="Privacy policy" updated="8 December 2026" lang="en">
      <section>
        <p>
          In accordance with Regulation (EU) 2016/679, the General Data Protection Regulation (GDPR), and Spanish Organic Law 3/2018 of
          5 December on the Protection of Personal Data and Guarantee of Digital Rights (LOPDGDD), we inform you about how your
          personal data are processed.
        </p>
        <p>
          This is an English translation provided for information. In case of any discrepancy, the{" "}
          <Link href={path("es", "privacy")} hrefLang="es">
            Spanish version
          </Link>{" "}
          prevails.
        </p>
      </section>

      <section>
        <h2>1. Data controller</h2>
        <ul>
          <li>
            <strong>Controller:</strong> {LEGAL_OWNER.name}
          </li>
          <li>
            <strong>Email:</strong> {mail}
          </li>
        </ul>
      </section>

      <section>
        <h2>2. Data we process and why</h2>
        <p>
          <strong>Browsing.</strong> The server logs technical data about each visit (IP address, browser type, page requested, date and
          time) in order to keep the website running and secure.
        </p>
        <p>
          <strong>Taking part in consultations.</strong> When the participation tool is available, we process answers to statements
          (agree, disagree or abstain), statements proposed by the user and a random session identifier. We do not ask for your name,
          email address or any other identifying data. The purpose is to produce aggregated analyses of opinion for research.
        </p>
        <p>
          <strong>Contact.</strong> If you write to us by email, we process your name, email address and the content of your message in
          order to answer your enquiry.
        </p>
        <p>No profiles are built and no automated decisions with legal effects on the user are made.</p>
      </section>

      <section>
        <h2>3. Legal basis</h2>
        <ul>
          <li>
            <strong>Browsing:</strong> the controller's legitimate interest in keeping the website secure and working properly (Art. 6.1.f
            GDPR).
          </li>
          <li>
            <strong>Taking part in consultations:</strong> the user's consent, given by taking part voluntarily (Art. 6.1.a GDPR).
          </li>
          <li>
            <strong>Contact:</strong> the user's consent, given by sending their message (Art. 6.1.a GDPR).
          </li>
        </ul>
      </section>

      <section>
        <h2>4. How long we keep data</h2>
        <ul>
          <li>
            <strong>Technical logs:</strong> for the period set by the hosting provider, usually no more than a few weeks.
          </li>
          <li>
            <strong>Taking part in consultations:</strong> while the consultation runs and its report is prepared. After that, only
            aggregated and anonymised results are kept.
          </li>
          <li>
            <strong>Contact:</strong> for as long as needed to answer your enquiry and, at most, one year from the last communication.
          </li>
        </ul>
        <p>Data may be kept, duly blocked, for the periods required by law to deal with any possible liabilities.</p>
      </section>

      <section>
        <h2>5. Recipients</h2>
        <p>
          Data will not be passed on to third parties unless required by law. Data may be processed by providers acting as processors
          on behalf of the controller, such as the web hosting and database service ({LEGAL_OWNER.hosting}), with whom the
          corresponding contracts have been signed.
        </p>
        <p>Organisations that run a consultation only see aggregated results, never data that could identify participants.</p>
      </section>

      <section>
        <h2>6. International transfers</h2>
        <p>
          If any provider processes data outside the European Economic Area, the transfer will be made with the appropriate safeguards
          provided for in the GDPR, such as European Commission adequacy decisions or standard contractual clauses.
        </p>
      </section>

      <section>
        <h2>7. Your rights</h2>
        <p>You may exercise the following rights at any time:</p>
        <ul>
          <li>access to your personal data;</li>
          <li>rectification of inaccurate data;</li>
          <li>erasure of your data;</li>
          <li>restriction of processing;</li>
          <li>objection to processing;</li>
          <li>data portability;</li>
          <li>withdrawal of consent, without affecting the lawfulness of processing carried out before.</li>
        </ul>
        <p>
          To exercise them, write to {mail} stating which right you wish to exercise. We will reply within one month at most. Please
          note that, as no identifying data are collected in consultations, specific answers cannot be linked to a person.
        </p>
        <p>
          If you believe the processing does not comply with the law, you can lodge a complaint with the Spanish Data Protection Agency (
          <a href="https://www.aepd.es" rel="noopener noreferrer" target="_blank">
            www.aepd.es
          </a>
          ).
        </p>
      </section>

      <section>
        <h2>8. Security measures</h2>
        <p>
          The controller applies appropriate technical and organisational measures to keep data secure and prevent their loss,
          alteration or unauthorised access, including encrypted communications and storing session identifiers in a non-reversible
          form.
        </p>
      </section>

      <section>
        <h2>9. Changes</h2>
        <p>
          The controller reserves the right to change this policy to adapt it to changes in legislation or in the service. The current
          version will always be the one published on this page.
        </p>
      </section>
    </LegalLayout>
  );
}
