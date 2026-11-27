import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const listOwners = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const result = await context.supabase.rpc("list_owners");
  if (result.error) throw new Error(result.error.message);
  return result.data ?? [];
});

export const setOwner = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ email: z.string().trim().email("Escribe un correo válido"), enable: z.boolean() })).handler(async ({ data, context }) => {
  const result = await context.supabase.rpc("set_owner_by_email", { p_email: data.email, p_enable: data.enable });
  if (result.error) throw new Error(result.error.message);
  return { ok: true };
});
