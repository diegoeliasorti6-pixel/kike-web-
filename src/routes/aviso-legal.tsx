import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, OWNER } from "@/components/legal-page";

export const Route = createFileRoute("/aviso-legal")({
  head: () => ({ meta: [{ title: "Aviso legal · Kike Bogantes" }, { name: "description", content: "Datos del titular de la web y condiciones de uso." }] }),
  component: () => (
    <LegalPage title="Aviso legal" updated="[FECHA]">
      <h2>Titular de la web</h2>
      <p>En cumplimiento de la Ley 34/2002 de servicios de la sociedad de la información y de comercio electrónico, se informa de que el titular de {OWNER.site} es {OWNER.name}, con NIF/CIF {OWNER.taxId}, domicilio en {OWNER.address} y correo de contacto {OWNER.email}.</p>
      <h2>Objeto</h2>
      <p>Esta web ofrece información sobre servicios de entrenamiento personal a domicilio y a distancia, y permite solicitar citas, crear una cuenta de cliente y comunicarse con el entrenador.</p>
      <h2>Condiciones de uso</h2>
      <ul>
        <li>El usuario se compromete a usar la web de forma lícita y a facilitar datos veraces.</li>
        <li>Las solicitudes de cita quedan pendientes de la confirmación del entrenador; enviarlas no garantiza la cita.</li>
        <li>El entrenamiento personal no sustituye a una valoración médica. Quien tenga una lesión o una enfermedad debe consultarlo con su médico antes de empezar.</li>
      </ul>
      <h2>Propiedad intelectual</h2>
      <p>Los textos, el logotipo, el diseño y el resto de contenidos de la web pertenecen al titular o se usan con autorización. No pueden copiarse ni reutilizarse sin su permiso.</p>
      <h2>Responsabilidad</h2>
      <p>El titular no se hace responsable de las interrupciones temporales del servicio ni de los daños derivados de un uso indebido de la web.</p>
      <h2>Ley aplicable</h2>
      <p>Estas condiciones se rigen por la legislación española. Para cualquier conflicto, las partes se someten a los juzgados y tribunales que correspondan conforme a la ley.</p>
    </LegalPage>
  ),
});
