import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, OWNER } from "@/components/legal-page";

export const Route = createFileRoute("/privacidad")({
  head: () => ({ meta: [{ title: "Política de privacidad · Kike Bogantes" }, { name: "description", content: "Cómo se tratan tus datos personales." }] }),
  component: () => (
    <LegalPage title="Política de privacidad" updated="[FECHA]">
      <h2>Responsable del tratamiento</h2>
      <p>{OWNER.name}, NIF/CIF {OWNER.taxId}, {OWNER.address}. Contacto: {OWNER.email}.</p>
      <h2>Qué datos tratamos</h2>
      <ul>
        <li>Datos de identificación y contacto: nombre, apellidos, teléfono, dirección de la sesión y correo electrónico.</li>
        <li>Datos de la cuenta: contraseña (guardada cifrada), citas solicitadas y su estado.</li>
        <li>Planes de entrenamiento solicitados y mensajes del chat con el entrenador.</li>
        <li>Opcionalmente: peso, medidas y notas de progreso, y tu reseña.</li>
        <li>Datos técnicos mínimos necesarios para mantener la sesión iniciada.</li>
      </ul>
      <p><strong>Datos de salud (opcionales).</strong> Si usas la sección «Mi progreso», puedes apuntar tu peso, tus medidas y notas. Son datos de salud y solo los tratamos con tu consentimiento expreso, que das al guardar tu primer dato. Solo los ves tú y Kike, y puedes borrarlos cuando quieras desde esa misma sección. Si los incluyes en un mensaje, los tratamos solo para preparar tu entrenamiento.</p>
      <p><strong>Reseñas.</strong> Si escribes una reseña, se publica en la web, tras la aprobación de Kike, con tu nombre y la inicial de tu apellido. Puedes pedir que se retire en cualquier momento.</p>
      <p><strong>Recordatorios.</strong> Si tienes una cita aceptada, te enviamos un correo el día antes para recordártela.</p>
      <h2>Para qué y con qué base legal</h2>
      <ul>
        <li><strong>Gestionar tu cuenta, tus citas, tus planes y los recordatorios.</strong> Base: la ejecución del servicio que solicitas, o las medidas previas a contratarlo (art. 6.1.b del RGPD).</li>
        <li><strong>Tratar tus datos de salud y publicar tu reseña.</strong> Base: tu consentimiento expreso (art. 6.1.a y 9.2.a), que puedes retirar cuando quieras.</li>
        <li><strong>Responder a tus mensajes y consultas.</strong> Base: tu consentimiento y el interés legítimo en atenderte (art. 6.1.a y 6.1.f).</li>
        <li><strong>Cumplir obligaciones legales</strong> fiscales y contables, si hay una relación comercial (art. 6.1.c).</li>
      </ul>
      <h2>Cuánto tiempo los conservamos</h2>
      <p>Mientras tengas la cuenta activa y, después, durante los plazos que exija la ley. Puedes pedir que borremos tu cuenta en cualquier momento escribiendo a {OWNER.email}; al hacerlo se eliminan tus citas, planes y mensajes, salvo lo que la ley obligue a conservar.</p>
      <h2>Con quién compartimos los datos</h2>
      <p>No vendemos tus datos. Para prestar el servicio usamos proveedores que los tratan por nuestra cuenta: Supabase (base de datos y cuentas), Cloudflare (alojamiento de la web) y [PROVEEDOR DE CORREO, p. ej. Resend o Brevo] (envío de correos de verificación y recordatorios de cita). [Confirma la región de los servidores y las garantías de transferencias internacionales de cada proveedor.]</p>
      <h2>Tus derechos</h2>
      <p>Puedes pedir acceso, rectificación, supresión, oposición, limitación y portabilidad de tus datos escribiendo a {OWNER.email}, indicando el derecho que ejerces y adjuntando un documento que te identifique. Si crees que tus derechos no se han respetado, puedes reclamar ante la Agencia Española de Protección de Datos (www.aepd.es).</p>
    </LegalPage>
  ),
});
