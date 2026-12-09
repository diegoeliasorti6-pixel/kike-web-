import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { TIME_PATTERN, appointmentSchema } from "@/lib/appointment-schema";

function check(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}
const slotSchema = z.object({ weekday: z.number().int().min(1).max(7), time: z.string().regex(TIME_PATTERN) });

export const getAvailability = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const [slots, role] = await Promise.all([
    context.supabase.from("availability_slots").select("weekday,start_time").order("weekday").order("start_time"),
    context.supabase.rpc("has_role", { _user_id: context.userId, _role: "owner" }),
  ]);
  check(slots.error); check(role.error);
  return { isOwner: role.data === true, slots: (slots.data ?? []).map((slot) => ({ weekday: slot.weekday, time: slot.start_time })) };
});
export const saveAvailability = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ slots: z.array(slotSchema).max(7 * 24) })).handler(async ({ data, context }) => {
  check((await context.supabase.rpc("save_availability", { p_slots: data.slots })).error);
  return { ok: true };
});
export const getFreeSlots = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ from: appointmentSchema.shape.day, to: appointmentSchema.shape.day })).handler(async ({ data, context }) => {
  const result = await context.supabase.rpc("free_slots", { p_from: data.from, p_to: data.to });
  check(result.error);
  return (result.data ?? []).map((slot) => ({ day: slot.day, time: slot.slot_time }));
});
