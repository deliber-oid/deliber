import { LegalLayout } from "@/components/web/legal-layout";
import { ROUTES } from "@/i18n/locales";
import { pageMetadata } from "@/i18n/site";
import { CONTACT_EMAIL, LEGAL_OWNER } from "@/config/web-content";

const DESCRIPTION = "Política de privacidad de Deliber: responsable, finalidades, legitimación, conservación, destinatarios y derechos.";

export const metadata = pageMetadata({ lang: "es", title: "Política de privacidad", description: DESCRIPTION, paths: ROUTES.privacy });

export default function PrivacidadPage() {
  const mail = <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;

  return (
    <LegalLayout title="Política de privacidad" updated="8 de diciembre de 2026">
      <section>
        <p>
          De conformidad con el Reglamento (UE) 2016/679, General de Protección de Datos (RGPD), y la Ley Orgánica 3/2018,
          de 5 de diciembre, de Protección de Datos Personales y garantía de los derechos digitales (LOPDGDD), le
          informamos sobre el tratamiento de sus datos personales.
        </p>
      </section>

      <section>
        <h2>1. Responsable del tratamiento</h2>
        <ul>
          <li>
            <strong>Responsable:</strong> {LEGAL_OWNER.name}
          </li>
          <li>
            <strong>Correo electrónico:</strong> {mail}
          </li>
        </ul>
      </section>

      <section>
        <h2>2. Datos que tratamos y finalidades</h2>
        <p>
          <strong>Navegación.</strong> El servidor registra datos técnicos de cada visita (dirección IP, tipo de navegador,
          página solicitada, fecha y hora) con el fin de garantizar el funcionamiento y la seguridad del sitio web.
        </p>
        <p>
          <strong>Participación en consultas.</strong> Cuando la herramienta de participación está disponible, tratamos
          las respuestas a las afirmaciones (de acuerdo, en desacuerdo o abstención), las afirmaciones que el usuario
          proponga y un identificador de sesión aleatorio. No se solicitan nombre, correo electrónico ni otros datos
          identificativos. La finalidad es elaborar análisis agregados de opinión con fines de investigación.
        </p>
        <p>
          <strong>Contacto.</strong> Si nos escribe por correo electrónico, tratamos su nombre, dirección de correo y el
          contenido de su mensaje con la finalidad de atender su consulta.
        </p>
        <p>No se elaboran perfiles ni se toman decisiones automatizadas que produzcan efectos jurídicos sobre el usuario.</p>
      </section>

      <section>
        <h2>3. Legitimación</h2>
        <ul>
          <li>
            <strong>Navegación:</strong> interés legítimo del responsable en garantizar la seguridad y el correcto
            funcionamiento del sitio web (art. 6.1.f RGPD).
          </li>
          <li>
            <strong>Participación en consultas:</strong> consentimiento del usuario al participar voluntariamente (art.
            6.1.a RGPD).
          </li>
          <li>
            <strong>Contacto:</strong> consentimiento del usuario al enviar su mensaje (art. 6.1.a RGPD).
          </li>
        </ul>
      </section>

      <section>
        <h2>4. Plazo de conservación</h2>
        <ul>
          <li>
            <strong>Registros técnicos:</strong> durante el plazo fijado por el proveedor de alojamiento, por lo general
            no superior a unas semanas.
          </li>
          <li>
            <strong>Participación en consultas:</strong> durante el desarrollo de la consulta y la elaboración de su
            informe. Posteriormente solo se conservan resultados agregados y anonimizados.
          </li>
          <li>
            <strong>Contacto:</strong> el tiempo necesario para atender la consulta y, como máximo, un año desde la última
            comunicación.
          </li>
        </ul>
        <p>
          Los datos podrán conservarse, debidamente bloqueados, durante los plazos exigidos por la ley para atender
          posibles responsabilidades.
        </p>
      </section>

      <section>
        <h2>5. Destinatarios</h2>
        <p>
          No se cederán datos a terceros, salvo obligación legal. Los datos podrán ser tratados por los proveedores que
          prestan servicios al responsable en calidad de encargados del tratamiento, como el servicio de alojamiento web y
          base de datos ({LEGAL_OWNER.hosting}), con los que se han suscrito los correspondientes contratos.
        </p>
        <p>
          Las entidades que organizan una consulta solo acceden a resultados agregados, nunca a datos que permitan
          identificar a los participantes.
        </p>
      </section>

      <section>
        <h2>6. Transferencias internacionales</h2>
        <p>
          En caso de que algún proveedor trate datos fuera del Espacio Económico Europeo, la transferencia se realizará
          con las garantías adecuadas previstas en el RGPD, como decisiones de adecuación de la Comisión Europea o
          cláusulas contractuales tipo.
        </p>
      </section>

      <section>
        <h2>7. Derechos del usuario</h2>
        <p>Puede ejercer en cualquier momento los siguientes derechos:</p>
        <ul>
          <li>acceso a sus datos personales;</li>
          <li>rectificación de los datos inexactos;</li>
          <li>supresión de sus datos;</li>
          <li>limitación del tratamiento;</li>
          <li>oposición al tratamiento;</li>
          <li>portabilidad de los datos;</li>
          <li>retirada del consentimiento prestado, sin que ello afecte a la licitud del tratamiento previo.</li>
        </ul>
        <p>
          Para ejercerlos, escriba a {mail} indicando el derecho que desea ejercer. Responderemos en el plazo máximo de un
          mes. Tenga en cuenta que, al no recogerse datos identificativos en las consultas, no es posible vincular unas
          respuestas concretas a una persona.
        </p>
        <p>
          Si considera que el tratamiento no se ajusta a la normativa, puede presentar una reclamación ante la Agencia
          Española de Protección de Datos (
          <a href="https://www.aepd.es" rel="noopener noreferrer" target="_blank">
            www.aepd.es
          </a>
          ).
        </p>
      </section>

      <section>
        <h2>8. Medidas de seguridad</h2>
        <p>
          El responsable aplica las medidas técnicas y organizativas adecuadas para garantizar la seguridad de los datos y
          evitar su pérdida, alteración o acceso no autorizado, entre ellas el cifrado de las comunicaciones y el
          almacenamiento de los identificadores de sesión de forma no reversible.
        </p>
      </section>

      <section>
        <h2>9. Modificaciones</h2>
        <p>
          El responsable se reserva el derecho a modificar esta política para adaptarla a cambios legislativos o del
          servicio. La versión vigente será siempre la publicada en esta página.
        </p>
      </section>
    </LegalLayout>
  );
}
