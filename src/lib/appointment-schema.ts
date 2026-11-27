import { z } from "zod";

export const appointmentSchema = z.object({
  name: z.string().trim().min(2, "Escribe tu nombre").max(120),
  surname: z.string().trim().min(2, "Escribe tus apellidos").max(120),
  phone: z.string().trim().max(30).refine((value) => (value.match(/\d/g) ?? []).length >= 6, "Escribe un teléfono válido"),
  address: z.string().trim().min(5, "Escribe tu dirección").max(240),
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Elige un día").refine((day) => {
    const date = new Date(`${day}T12:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === day;
  }, "Elige un día válido"),
});

export type AppointmentInput = z.infer<typeof appointmentSchema>;
export const APPOINTMENT_STATUS = {
  pending: "Pendiente",
  accepted: "Aceptada",
  rejected: "Rechazada",
  cancelled: "Cancelada",
} as const;

export function canReviewAppointment(isOwner: boolean, status: string) {
  return isOwner && status === "pending";
}
export const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Accepted appointments show on their day; weekly ones repeat on the same weekday from then on. */
export function occursOn(appointment: { day: string; weekly?: boolean | null; status: string }, date: string) {
  if (appointment.status !== "accepted") return false;
  if (appointment.day === date) return true;
  if (!appointment.weekly || date < appointment.day) return false;
  const diff = Math.round((Date.parse(`${date}T12:00:00Z`) - Date.parse(`${appointment.day}T12:00:00Z`)) / 86400000);
  return diff % 7 === 0;
}

/** Only the person who did not propose a date change may answer it. */
export function canRespondToChange(userId: string, proposedBy: string | null) {
  return proposedBy !== null && proposedBy !== userId;
}
