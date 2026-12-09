import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { madridToday } from "@/lib/calendar";
import { progressSchema } from "@/lib/progress-schema";

function check(error: { message: string } | null) {
  if (error) throw new Error("No se pudo guardar o consultar el progreso. Inténtalo de nuevo.");
}

/** Una persona ve su propio progreso; un propietario elige a un cliente y lo ve en modo lectura. */
export const getProgress = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ clientId: z.string().uuid().optional() })).handler(async ({ data, context }) => {
  const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "owner" });
  check(role.error);
  const isOwner = role.data === true;
  if (isOwner && !data.clientId) {
    const clients = await context.supabase.rpc("list_progress_clients");
    check(clients.error);
    return { isOwner, clients: clients.data ?? [], entries: [] };
  }
  const target = isOwner && data.clientId ? data.clientId : context.userId;
  const [entries, clients] = await Promise.all([
    context.supabase.from("progress_entries").select("*").eq("user_id", target).order("day"),
    isOwner ? context.supabase.rpc("list_progress_clients") : Promise.resolve({ data: [], error: null }),
  ]);
  check(entries.error); check(clients.error);
  return { isOwner, clients: clients.data ?? [], entries: entries.data ?? [] };
});
export const saveProgress = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(progressSchema).handler(async ({ data, context }) => {
  if (data.day > madridToday()) throw new Error("No puedes apuntar un día futuro.");
  check((await context.supabase.from("progress_entries").upsert({ user_id: context.userId, day: data.day, weight_kg: data.weight_kg, waist_cm: data.waist_cm, hip_cm: data.hip_cm, note: data.note || null }, { onConflict: "user_id,day" })).error);
  return { ok: true };
});
export const deleteProgress = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.string().uuid() })).handler(async ({ data, context }) => {
  check((await context.supabase.from("progress_entries").delete().eq("id", data.id).eq("user_id", context.userId)).error);
  return { ok: true };
});
