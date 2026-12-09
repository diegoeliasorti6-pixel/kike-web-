import { z } from "zod";
import { appointmentSchema } from "@/lib/appointment-schema";

const measure = (min: number, max: number) => z.number().min(min, "Valor fuera de rango").max(max, "Valor fuera de rango").nullable();

export const progressSchema = z.object({
  day: appointmentSchema.shape.day,
  weight_kg: measure(20, 400),
  waist_cm: measure(30, 300),
  hip_cm: measure(30, 300),
  note: z.string().trim().max(500, "La nota no puede pasar de 500 caracteres").nullable(),
}).refine((value) => value.weight_kg !== null || value.waist_cm !== null || value.hip_cm !== null || Boolean(value.note), "Rellena al menos un dato");

export type ProgressInput = z.infer<typeof progressSchema>;

/** "72,5" o "72.5" → 72.5; vacío o no numérico → null. */
export function parseMeasure(value: string): number | null {
  const text = value.trim().replace(",", ".");
  if (text === "") return null;
  const number = Number(text);
  return Number.isFinite(number) ? number : null;
}
