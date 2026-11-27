import { z } from "zod";

export const GOALS = [
  "Perder peso",
  "Ganar fuerza y músculo",
  "Ponerme en forma",
  "Movilidad y salud",
  "Otro",
] as const;

export const SCHEDULES = [
  "Mañanas (7:00 - 12:00)",
  "Mediodía (12:00 - 16:00)",
  "Tardes (16:00 - 20:00)",
  "Noches (a partir de 20:00)",
] as const;

const phone = z
  .string()
  .trim()
  .max(30, "El teléfono es demasiado largo")
  .refine((value) => (value.match(/\d/g) ?? []).length >= 6, "Escribe un teléfono válido");

export const bookingSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Dime tu nombre")
    .max(120, "El nombre es demasiado largo"),
  phone,
  zone: z.string().trim().max(120, "La zona es demasiado larga").default(""),
  goal: z.string().trim().min(1, "Elige un objetivo").max(60, "El objetivo es demasiado largo"),
  schedule: z.string().trim().max(60, "La franja es demasiado larga").default(""),
  message: z.string().trim().max(1000, "El mensaje no puede pasar de 1000 caracteres").default(""),
});

export type BookingInput = z.infer<typeof bookingSchema>;
