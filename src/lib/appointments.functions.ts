import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { appointmentSchema, TIME_PATTERN } from "@/lib/appointment-schema";

function check(error: { message: string; code?: string } | null) {
  if (error) throw new Error(error.code === "23P01" ? "Ya tienes una cita a esa hora. Elige otro horario." : error.message);
}
export const getAppointments = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const [appointments, role, profile, legacy] = await Promise.all([
    context.supabase.from("appointments").select("*").order("created_at", { ascending: false }),
    context.supabase.rpc("has_role", { _user_id: context.userId, _role: "owner" }),
    context.supabase.from("profiles").select("*").eq("id", context.userId).maybeSingle(),
    context.supabase.from("booking_requests").select("*").order("created_at", { ascending: false }),
  ]);
  check(appointments.error); check(role.error); check(profile.error); check(legacy.error);
  return { appointments: appointments.data ?? [], isOwner: role.data === true, profile: profile.data, userId: context.userId, legacy: legacy.data ?? [] };
});
export const requestAppointment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(appointmentSchema.extend({ weekly: z.boolean().default(false), time: z.string().regex(TIME_PATTERN).optional() })).handler(async ({ data, context }) => {
  const person = { p_name: data.name, p_surname: data.surname, p_phone: data.phone, p_address: data.address, p_day: data.day };
  // Con hora elegida de la lista de huecos libres se usa la función que comprueba que el hueco sigue libre.
  const result = data.time ? await context.supabase.rpc("request_appointment_slot", { ...person, p_time: data.time }) : await context.supabase.rpc("request_appointment", person);
  check(result.error);
  if (!result.data) throw new Error("No se pudo crear la solicitud");
  if (data.weekly) check((await context.supabase.rpc("set_appointment_weekly", { p_id: result.data, p_weekly: true })).error);
  return result.data;
});
export const reviewAppointment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.string().uuid(), status: z.enum(["accepted", "rejected"]), time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional() })).handler(async ({ data, context }) => {
  const result = await context.supabase.rpc("review_appointment", { p_id: data.id, p_status: data.status, ...(data.time ? { p_time: data.time } : {}) });
  check(result.error); return { ok: true };
});
export const cancelAppointment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.string().uuid() })).handler(async ({ data, context }) => {
  check((await context.supabase.rpc("cancel_appointment", { p_id: data.id })).error); return { ok: true };
});
export const getMessages = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.string().uuid() })).handler(async ({ data, context }) => {
  const result = await context.supabase.from("appointment_messages").select("*").eq("appointment_id", data.id).order("created_at");
  check(result.error); return result.data ?? [];
});
export const sendMessage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.string().uuid(), body: z.string().trim().min(1).max(2000) })).handler(async ({ data, context }) => {
  check((await context.supabase.from("appointment_messages").insert({ appointment_id: data.id, author_id: context.userId, body: data.body })).error); return { ok: true };
});
export const saveProfile = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(appointmentSchema.omit({ day: true })).handler(async ({ data, context }) => {
  check((await context.supabase.from("profiles").upsert({ id: context.userId, ...data })).error); return { ok: true };
});
export const addManualAppointment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(appointmentSchema.extend({ time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/), weekly: z.boolean().default(false) })).handler(async ({ data, context }) => {
  const result = await context.supabase.rpc("add_manual_appointment", { p_name: data.name, p_surname: data.surname, p_phone: data.phone, p_address: data.address, p_day: data.day, p_time: data.time });
  check(result.error);
  if (!result.data) throw new Error("No se pudo añadir la cita");
  if (data.weekly) check((await context.supabase.rpc("set_appointment_weekly", { p_id: result.data, p_weekly: true })).error);
  return result.data;
});
const dayField = appointmentSchema.shape.day;
export const setWeekly = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.string().uuid(), weekly: z.boolean() })).handler(async ({ data, context }) => {
  check((await context.supabase.rpc("set_appointment_weekly", { p_id: data.id, p_weekly: data.weekly })).error); return { ok: true };
});
export const proposeChange = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.string().uuid(), day: dayField, time: z.string().regex(TIME_PATTERN).optional() })).handler(async ({ data, context }) => {
  check((await context.supabase.rpc("propose_appointment_change", { p_id: data.id, p_day: data.day, ...(data.time ? { p_time: data.time } : {}) })).error); return { ok: true };
});
export const respondChange = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.string().uuid(), accept: z.boolean(), time: z.string().regex(TIME_PATTERN).optional() })).handler(async ({ data, context }) => {
  check((await context.supabase.rpc("respond_appointment_change", { p_id: data.id, p_accept: data.accept, ...(data.time ? { p_time: data.time } : {}) })).error); return { ok: true };
});
