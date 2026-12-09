import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

function check(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}
export const reviewSchema = z.object({
  rating: z.number().int().min(1, "Elige de 1 a 5 estrellas").max(5),
  body: z.string().trim().min(10, "Escribe al menos 10 caracteres").max(800, "Máximo 800 caracteres"),
});

export const getReviewsPanel = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const [rows, role] = await Promise.all([
    context.supabase.from("reviews").select("*").order("created_at", { ascending: false }),
    context.supabase.rpc("has_role", { _user_id: context.userId, _role: "owner" }),
  ]);
  check(rows.error); check(role.error);
  const all = rows.data ?? [];
  const isOwner = role.data === true;
  return { isOwner, mine: all.find((item) => item.user_id === context.userId) ?? null, all: isOwner ? all : [] };
});
export const submitReview = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(reviewSchema).handler(async ({ data, context }) => {
  check((await context.supabase.rpc("submit_review", { p_rating: data.rating, p_body: data.body })).error);
  return { ok: true };
});
export const moderateReview = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.string().uuid(), status: z.enum(["approved", "rejected"]) })).handler(async ({ data, context }) => {
  check((await context.supabase.rpc("moderate_review", { p_id: data.id, p_status: data.status })).error);
  return { ok: true };
});
