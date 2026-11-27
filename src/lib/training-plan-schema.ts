import { z } from "zod";
import { isValid, format, parseISO } from "date-fns";

export const PLAN_STATUS = { pending: "Pendiente de aprobación", active: "Plan activo", rejected: "Solicitud rechazada" } as const;
export const planRequestSchema = z.object({
  name: z.string().trim().min(1, "Escribe tu nombre").max(100),
  surname: z.string().trim().min(1, "Escribe tus apellidos").max(150),
  goal: z.string().trim().min(1, "Cuéntanos tu objetivo").max(2000),
  equipment: z.string().trim().max(1000),
});
export const workoutSchema = z.object({
  planId: z.string().uuid(),
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((day) => {
    const date = parseISO(day);
    return isValid(date) && format(date, "yyyy-MM-dd") === day;
  }, "Elige una fecha válida"),
  title: z.string().trim().min(1, "Escribe el entrenamiento o descanso del día").max(150),
  instructions: z.string().trim().max(5000),
});
export const planMessageSchema = z.object({ planId: z.string().uuid(), body: z.string().trim().min(1).max(2000) });
export function mayEditWorkout(isOwner: boolean, status: string) { return isOwner && status === "active"; }
export function mayReviewPlan(isOwner: boolean, status: string) { return isOwner && status === "pending"; }
export type PlanRequestInput = z.infer<typeof planRequestSchema>;