export const WHATSAPP_NUMBER = "34625982854";
export const WHATSAPP_DISPLAY = "625 98 28 54";
export const SERVICE_ZONE = "Madrid y alrededores";

export function waLink(text: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

export const WA_GENERAL = waLink("Hola Kike Bogantes, quiero entrenar");
export const WA_AFTER_LEAD = waLink("Hola Kike Bogantes, acabo de rellenar el formulario de tu web");
