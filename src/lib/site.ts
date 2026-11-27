export const WHATSAPP_NUMBER = "34690371167";
export const WHATSAPP_DISPLAY = "690 371 167";
export const SERVICE_ZONE = "Madrid y alrededores";

export function waLink(text: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

export const WA_GENERAL = waLink("Hola Kike Bogantes, quiero entrenar");
export const WA_AFTER_LEAD = waLink("Hola Kike Bogantes, acabo de rellenar el formulario de tu web");
