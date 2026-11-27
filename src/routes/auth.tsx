import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/lib/account";
import { registrationSchema, registrationOptions, mayEnterAccount } from "@/lib/registration-schema";
export const Route = createFileRoute("/auth")({ head: () => ({ meta: [{ title: "Acceso · Kike Bogantes" }, { name: "description", content: "Accede a tus citas y conversaciones con Kike Bogantes." }, { property: "og:title", content: "Acceso · Kike Bogantes" }, { property: "og:description", content: "Tu cuenta personal de entrenamiento con Kike Bogantes." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }), component: Auth });
function Auth() {
  const { user } = useAccount(); const navigate = useNavigate();
  const [signup, setSignup] = useState(false); const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [notice, setNotice] = useState("");
  useEffect(() => { if (user) void navigate({ to: "/agenda", replace: true }); }, [user, navigate]);
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      const details = signup ? registrationSchema.parse({ name, email, password }) : { email: email.trim(), password };
      const result = signup ? await supabase.auth.signUp({ ...details, options: registrationOptions(name, window.location.origin) }) : await supabase.auth.signInWithPassword(details);
      if (result.error) throw result.error;
      if (signup) { setNotice("Revisa tu correo y pulsa el enlace para confirmar tu cuenta antes de iniciar sesión. Si no aparece, revisa la carpeta de spam."); setPassword(""); }
      else if (mayEnterAccount(result.data.user?.email_confirmed_at)) await navigate({ to: "/agenda" });
      else setError("Confirma tu correo electrónico antes de iniciar sesión.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "No se pudo iniciar sesión";
      setError(message === "Email not confirmed" ? "Confirma tu correo electrónico antes de iniciar sesión." : message === "Invalid login credentials" ? "El correo o la contraseña no son correctos." : message);
    }
    finally { setBusy(false); }
  }
  return <main className="min-h-screen bg-background px-6 py-8 font-body text-foreground">
    <Link to="/" className="font-display text-3xl">KIKE<span className="text-primary">.</span></Link>
    <div className="mx-auto max-w-sm py-10 sm:py-16">
      <p className="text-sm font-semibold text-primary">TU ESPACIO DE ENTRENAMIENTO</p>
      <h1 className="mt-3 font-display text-5xl">{signup ? "Crear cuenta" : "Bienvenido"}</h1>
      <form onSubmit={submit} className="mt-8 space-y-4">
        {signup && <label className="block text-sm font-semibold">Nombre<input required maxLength={100} autoComplete="given-name" value={name} onChange={(e) => setName(e.target.value)} className="mt-2 h-12 w-full rounded-md border border-input bg-background px-3"/></label>}
        <label className="block text-sm font-semibold">Correo electrónico<input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 h-12 w-full rounded-md border border-input bg-background px-3"/></label>
        <label className="block text-sm font-semibold">Contraseña<input required type="password" minLength={6} autoComplete={signup ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 h-12 w-full rounded-md border border-input bg-background px-3"/></label>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {notice && <p role="status" className="text-sm text-primary">{notice}</p>}
        {signup && <p className="text-xs text-muted-foreground">Al crear tu cuenta aceptas la <Link to="/privacidad" className="underline">política de privacidad</Link>.</p>}
        <Button type="submit" size="lg" className="w-full" disabled={busy}>{busy ? "Un momento…" : signup ? "Crear cuenta" : "Iniciar sesión"}</Button>
      </form>
      <Button variant="link" className="mt-4 w-full" disabled={busy} onClick={() => { setSignup(!signup); setError(""); setNotice(""); }}>{signup ? "Ya tengo cuenta" : "Crear una cuenta nueva"}</Button>
    </div>
  </main>;
}