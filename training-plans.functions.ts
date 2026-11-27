import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { planMessageSchema, planRequestSchema, workoutSchema } from "@/lib/training-plan-schema";

function check(error: { code?: string; message: string } | null) {
  if (!error) return;
  if (error.code === "23505") throw new Error("Ya tienes un plan activo o una solicitud pendiente.");
  throw new Error("No se pudo guardar o consultar el plan. Inténtalo de nuevo.");
}
export const getTrainingPlans = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const [plans, role, profile] = await Promise.all([
    context.supabase.from("training_plans").select("*").order("created_at", { ascending: false }),
    context.supabase.rpc("has_role", { _user_id: context.userId, _role: "owner" }),
    context.supabase.from("profiles").select("name,surname").eq("id", context.userId).maybeSingle(),
  ]);
  check(plans.error); check(role.error); check(profile.error);
  return { plans: plans.data ?? [], isOwner: role.data === true, profile: profile.data, userId: context.userId };
});
export const requestTrainingPlan = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(planRequestSchema).handler(async ({ data, context }) => {
  const result = await context.supabase.from("training_plans").insert({ ...data, user_id: context.userId, status: "pending" }).select("id").single();
  check(result.error);
  if (!result.data) throw new Error("No se pudo crear la solicitud.");
  return result.data.id;
});
export const reviewTrainingPlan = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.string().uuid(), status: z.enum(["active", "rejected"]) })).handler(async ({ data, context }) => {
  const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "owner" });
  check(role.error);
  if (role.data !== true) throw new Error("Solo Kike puede aceptar o rechazar solicitudes.");
  const result = await context.supabase.from("training_plans").update({ status: data.status }).eq("id", data.id).eq("status", "pending").select("id").maybeSingle();
  check(result.error);
  if (!result.data) throw new Error("Esta solicitud ya se ha revisado o no está disponible.");
  return { ok: true };
});
export const getTrainingWeek = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ planId: z.string().uuid(), first: workoutSchema.shape.day, last: workoutSchema.shape.day })).handler(async ({ data, context }) => {
  const result = await context.supabase.from("training_workouts").select("*").eq("plan_id", data.planId).gte("day", data.first).lte("day", data.last).order("day");
  check(result.error); return result.data ?? [];
});
export const saveTrainingWorkout = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(workoutSchema).handler(async ({ data, context }) => {
  const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "owner" });
  check(role.error);
  if (role.data !== true) throw new Error("Solo Kike puede editar el entrenamiento.");
  const plan = await context.supabase.from("training_plans").select("status").eq("id", data.planId).maybeSingle();
  check(plan.error);
  if (plan.data?.status !== "active") throw new Error("Acepta la solicitud antes de preparar el plan.");
  check((await context.supabase.from("training_workouts").upsert({ plan_id: data.planId, day: data.day, title: data.title, instructions: data.instructions }, { onConflict: "plan_id,day" })).error);
  return { ok: true };
});
export const getTrainingMessages = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ planId: z.string().uuid() })).handler(async ({ data, context }) => {
  const result = await context.supabase.from("training_plan_messages").select("*").eq("plan_id", data.planId).order("created_at");
  check(result.error); return result.data ?? [];
});
export const sendTrainingMessage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(planMessageSchema).handler(async ({ data, context }) => {
  check((await context.supabase.from("training_plan_messages").insert({ plan_id: data.planId, body: data.body, author_id: context.userId })).error);
  return { ok: true };
});