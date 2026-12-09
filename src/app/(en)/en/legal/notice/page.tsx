import Link from "next/link";
import { LegalLayout } from "@/components/web/legal-layout";
import { path, ROUTES } from "@/i18n/locales";
import { pageMetadata } from "@/i18n/site";
import { CONTACT_EMAIL, LEGAL_OWNER } from "@/config/web-content";
import { PRODUCT_NAME, SITE_URL } from "@/config/product";

const DESCRIPTION = "Deliber's legal notice: owner details, terms of use, intellectual property and liability.";

export const metadata = pageMetadata({ lang: "en", title: "Legal notice", description: DESCRIPTION, paths: ROUTES.legalNotice });

export default function LegalNoticePage() {
  const site = SITE_URL.replace(/^https?:\/\//, "");

  return (
    <LegalLayout title="Legal notice" updated="8 December 2026" lang="en">
      <section>
        <p>
          This is an English translation provided for information. In case of any discrepancy, the{" "}
          <Link href={path("es", "legalNotice")} hrefLang="es">
            Spanish version
          </Link>{" "}
          prevails.
        </p>
      </section>

      <section>
        <h2>1. Owner</h2>
        <p>The website {site} is a non-profit project that carries out no economic activity. It is run by:</p>
        <ul>
          <li>
            <strong>Owner:</strong> {LEGAL_OWNER.name}
          </li>
          <li>
            <strong>Email:</strong> <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </li>
        </ul>
      </section>

      <section>
        <h2>2. Purpose</h2>
        <p>
          This legal notice governs access to and use of the website {site} (“the website”), through which {PRODUCT_NAME} publishes
          research on democracy and citizen participation and, where applicable, offers an online participation tool.
        </p>
        <p>
          Accessing the website makes you a user and implies full acceptance of the terms set out in this legal notice. If you do not
          agree with them, please do not use the website.
        </p>
      </section>

      <section>
        <h2>3. Terms of use</h2>
        <p>
          Access to the website is free and requires no registration. Users undertake to use the website and its content appropriately
          and lawfully, in accordance with applicable law, good faith and public order. In particular, they undertake not to:
        </p>
        <ul>
          <li>publish or transmit content that is unlawful, offensive, defamatory, discriminatory or that infringes the rights of others;</li>
          <li>include other people's personal data without their consent;</li>
          <li>introduce viruses or any other system that could damage the website or other users' devices;</li>
          <li>attempt to access restricted areas of the website without authorisation.</li>
        </ul>
        <p>The owner reserves the right to remove, without notice, any content provided by users that breaches these terms.</p>
      </section>

      <section>
        <h2>4. Intellectual and industrial property</h2>
        <p>
          All content on the website (texts, graphics, images, logos, design and source code) belongs to the owner or to third parties
          who have authorised its use, and is protected by intellectual and industrial property law.
        </p>
        <p>
          You may quote and link to the content provided you credit the source and link to the original page. Full reproduction,
          distribution, transformation or public communication for commercial purposes is prohibited without the owner's prior
          written permission.
        </p>
      </section>

      <section>
        <h2>5. Disclaimer</h2>
        <p>
          The content of the website is for information and outreach purposes and does not constitute legal or professional advice.
          The owner does not guarantee that the content is free of errors and is not responsible for decisions users make based on it.
        </p>
        <p>
          The owner is not responsible for service interruptions, technical failures or damage that may arise from use of the website
          for reasons beyond its control, although it will take reasonable measures to prevent them.
        </p>
      </section>

      <section>
        <h2>6. Third-party links</h2>
        <p>
          The website may contain links to third-party sites, such as Substack. The owner does not control those sites and is not
          responsible for their content or privacy policies. Including a link does not imply any relationship or endorsement.
        </p>
      </section>

      <section>
        <h2>7. Data protection and cookies</h2>
        <p>
          The processing of personal data is governed by the <Link href={path("en", "privacy")}>Privacy policy</Link> and the use of
          cookies by the <Link href={path("en", "cookies")}>Cookie policy</Link>.
        </p>
      </section>

      <section>
        <h2>8. Changes</h2>
        <p>
          The owner reserves the right to change this legal notice at any time. Changes take effect from their publication on the
          website.
        </p>
      </section>

      <section>
        <h2>9. Applicable law and jurisdiction</h2>
        <p>
          This legal notice is governed by Spanish law. Any dispute shall be submitted to the courts and tribunals that have
          jurisdiction under the regulations in force.
        </p>
      </section>
    </LegalLayout>
  );
}
