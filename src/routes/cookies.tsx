import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, OWNER } from "@/components/legal-page";

export const Route = createFileRoute("/cookies")({
  head: () => ({ meta: [{ title: "Política de cookies · Kike Bogantes" }, { name: "description", content: "Qué almacenamiento usa esta web." }] }),
  component: () => (
    <LegalPage title="Política de cookies" updated="[FECHA]">
      <h2>Qué usa esta web</h2>
      <p>Esta web no usa cookies de publicidad, de analítica ni de seguimiento. Solo utiliza el almacenamiento local del navegador para mantener tu sesión iniciada cuando entras en tu cuenta. Es un uso técnico imprescindible para que el servicio funcione y no requiere tu consentimiento.</p>
      <h2>Fuentes externas</h2>
      <p>La web carga sus tipos de letra desde Google Fonts, por lo que Google puede recibir tu dirección IP al visitarla. [Si prefieres evitarlo, las fuentes pueden alojarse en la propia web.]</p>
      <h2>Cómo borrarlo</h2>
      <p>Puedes eliminar los datos guardados desde la configuración de tu navegador. Si lo haces, tendrás que volver a iniciar sesión.</p>
      <p>Si en el futuro se añaden herramientas de analítica o publicidad, esta política se actualizará y se pedirá tu consentimiento. Contacto: {OWNER.email}.</p>
    </LegalPage>
  ),
});
