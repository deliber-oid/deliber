import Link from "next/link";
import { LegalLayout } from "@/components/web/legal-layout";
import { ROUTES } from "@/i18n/locales";
import { pageMetadata } from "@/i18n/site";
import { CONTACT_EMAIL, LEGAL_OWNER } from "@/config/web-content";
import { PRODUCT_NAME, SITE_URL } from "@/config/product";

const DESCRIPTION = "Aviso legal de Deliber: datos identificativos del titular, condiciones de uso, propiedad intelectual y responsabilidad.";

export const metadata = pageMetadata({ lang: "es", title: "Aviso legal", description: DESCRIPTION, paths: ROUTES.legalNotice });

export default function AvisoPage() {
  const site = SITE_URL.replace(/^https?:\/\//, "");

  return (
    <LegalLayout title="Aviso legal" updated="8 de diciembre de 2026">
      <section>
        <h2>1. Titular</h2>
        <p>
          El sitio web {site} es un proyecto sin ánimo de lucro que no desarrolla actividad económica. Su responsable es:
        </p>
        <ul>
          <li>
            <strong>Responsable:</strong> {LEGAL_OWNER.name}
          </li>
          <li>
            <strong>Correo electrónico:</strong> <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </li>
        </ul>
      </section>

      <section>
        <h2>2. Objeto</h2>
        <p>
          El presente aviso legal regula el acceso y uso del sitio web {site} (en adelante, «el sitio web»), a través del
          cual {PRODUCT_NAME} publica contenidos de investigación sobre democracia y participación ciudadana y, en su caso,
          ofrece una herramienta de participación en línea.
        </p>
        <p>
          El acceso al sitio web atribuye la condición de usuario e implica la aceptación plena de las condiciones
          recogidas en este aviso legal. Si no está de acuerdo con ellas, le rogamos que no utilice el sitio web.
        </p>
      </section>

      <section>
        <h2>3. Condiciones de uso</h2>
        <p>
          El acceso al sitio web es gratuito y no requiere registro. El usuario se compromete a hacer un uso adecuado y
          lícito del sitio web y de sus contenidos, de conformidad con la legislación aplicable, la buena fe y el orden
          público. En particular, se compromete a no:
        </p>
        <ul>
          <li>publicar o transmitir contenidos ilícitos, ofensivos, difamatorios, discriminatorios o que vulneren derechos de terceros;</li>
          <li>incluir datos personales de terceros sin su consentimiento;</li>
          <li>introducir virus o cualquier otro sistema que pueda dañar el sitio web o los equipos de otros usuarios;</li>
          <li>intentar acceder a áreas restringidas del sitio web sin autorización.</li>
        </ul>
        <p>
          El titular se reserva el derecho a retirar, sin previo aviso, cualquier contenido aportado por los usuarios que
          incumpla estas condiciones.
        </p>
      </section>

      <section>
        <h2>4. Propiedad intelectual e industrial</h2>
        <p>
          Todos los contenidos del sitio web (textos, gráficos, imágenes, logotipos, diseño y código fuente) son
          propiedad del titular o de terceros que han autorizado su uso, y están protegidos por la normativa de propiedad
          intelectual e industrial.
        </p>
        <p>
          Se permite la cita y el enlace a los contenidos siempre que se indique la fuente y se enlace a la página
          original. Queda prohibida su reproducción total, distribución, transformación o comunicación pública con fines
          comerciales sin la autorización previa y por escrito del titular.
        </p>
      </section>

      <section>
        <h2>5. Exclusión de responsabilidad</h2>
        <p>
          Los contenidos del sitio web tienen carácter informativo y divulgativo, y no constituyen asesoramiento jurídico
          ni profesional. El titular no garantiza la ausencia de errores en los contenidos ni se hace responsable de las
          decisiones que el usuario tome a partir de ellos.
        </p>
        <p>
          El titular no se responsabiliza de las interrupciones del servicio, fallos técnicos o daños que puedan
          derivarse del uso del sitio web por causas ajenas a su control, si bien adoptará las medidas razonables para
          evitarlos.
        </p>
      </section>

      <section>
        <h2>6. Enlaces a terceros</h2>
        <p>
          El sitio web puede contener enlaces a sitios de terceros, como Substack. El titular no controla dichos sitios ni
          se responsabiliza de sus contenidos o de sus políticas de privacidad. La inclusión de un enlace no implica
          ninguna relación ni respaldo.
        </p>
      </section>

      <section>
        <h2>7. Protección de datos y cookies</h2>
        <p>
          El tratamiento de los datos personales se rige por la <Link href="/legal/privacidad">Política de privacidad</Link>{" "}
          y el uso de cookies, por la <Link href="/legal/cookies">Política de cookies</Link>.
        </p>
      </section>

      <section>
        <h2>8. Modificaciones</h2>
        <p>
          El titular se reserva el derecho a modificar en cualquier momento el presente aviso legal. Las modificaciones
          entrarán en vigor desde su publicación en el sitio web.
        </p>
      </section>

      <section>
        <h2>9. Legislación aplicable y jurisdicción</h2>
        <p>
          El presente aviso legal se rige por la legislación española. Para la resolución de cualquier controversia, las
          partes se someterán a los juzgados y tribunales que correspondan conforme a la normativa vigente.
        </p>
      </section>
    </LegalLayout>
  );
}
