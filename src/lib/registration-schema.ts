import { z } from "zod";

export const registrationSchema = z.object({
  name: z.string().trim().min(1, "Escribe tu nombre").max(100, "El nombre es demasiado largo"),
  email: z.string().trim().email("Escribe un correo electrónico válido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
});

export function registrationOptions(name: string, origin: string) {
  return { emailRedirectTo: origin, data: { name: name.trim() } };
}

export function mayEnterAccount(emailConfirmedAt: string | null | undefined) {
  return Boolean(emailConfirmedAt);
}