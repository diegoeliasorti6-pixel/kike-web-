import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AppointmentForm } from "@/components/appointment-form";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/account";
import { requestAppointment } from "@/lib/appointments.functions";
import { useLang } from "@/lib/i18n";
export function RequestSection() {
  const { user, loading } = useAccount();
  const { t } = useLang();
  const navigate = useNavigate();
  const submit = useServerFn(requestAppointment);
  const mutation = useMutation({ mutationFn: submit, onSuccess: (id) => navigate({ to: "/agenda", search: { chat: id } }) });
  return <section id="reserva" className="mx-auto grid max-w-6xl gap-10 px-6 py-20 md:grid-cols-2"><div><h2 className="font-display text-5xl">{t("Pide cita", "Book a session")}</h2><p className="mt-4 text-muted-foreground">{t("Tu solicitud queda pendiente de la aprobación de Kike Bogantes.", "Your request stays pending until Kike Bogantes approves it.")}</p></div><div>{loading ? <p>{t("Cargando…", "Loading…")}</p> : user ? <AppointmentForm slots onSubmit={(data) => mutation.mutate({ data })} pending={mutation.isPending} {...(mutation.error ? { error: mutation.error.message } : {})} /> : <Button size="lg" asChild><Link to="/auth">{t("Iniciar sesión para pedir cita", "Sign in to book a session")}</Link></Button>}</div></section>;
}
