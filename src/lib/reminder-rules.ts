import { madridToday } from "@/lib/calendar";

/** Día siguiente (hora de Madrid) en formato yyyy-MM-dd. */
export function tomorrowMadrid(now = new Date()) {
  const date = new Date(`${madridToday(now)}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

export function madridTime(iso: string) {
  return new Intl.DateTimeFormat("es-ES", { timeZone: "Europe/Madrid", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(iso));
}

function longDay(day: string, locale: string) {
  return new Intl.DateTimeFormat(locale, { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(new Date(`${day}T12:00:00Z`));
}

export function escapeHtml(text: string) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** Correo de recordatorio en español, con una línea en inglés debajo. */
export function buildReminderEmail(input: { name: string; day: string; time: string; address: string }) {
  const es = `${longDay(input.day, "es-ES")} a las ${input.time}`;
  const en = `${longDay(input.day, "en-GB")} at ${input.time}`;
  const subject = `Recordatorio: mañana entrenas con Kike Bogantes · ${input.time}`;
  const text = [
    `Hola ${input.name},`,
    `Te recuerdo tu sesión de entrenamiento: ${es}.`,
    `Lugar: ${input.address}`,
    "Si no puedes venir, avísame cuanto antes desde tu agenda o por WhatsApp.",
    "",
    `Reminder: your training session is on ${en}. Place: ${input.address}. If you cannot make it, please let me know.`,
    "",
    "Kike Bogantes",
  ].join("\n");
  const html = `<p>Hola ${escapeHtml(input.name)},</p><p>Te recuerdo tu sesión de entrenamiento: <strong>${escapeHtml(es)}</strong>.</p><p>Lugar: ${escapeHtml(input.address)}</p><p>Si no puedes venir, avísame cuanto antes desde tu agenda o por WhatsApp.</p><hr><p><em>Reminder: your training session is on <strong>${escapeHtml(en)}</strong>. Place: ${escapeHtml(input.address)}. If you cannot make it, please let me know.</em></p><p>Kike Bogantes</p>`;
  return { subject, text, html };
}
