import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AppointmentForm } from "@/components/appointment-form";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/account";
import { requestAppointment } from "@/lib/appointments.functions";
export function RequestSection() {
  const { user, loading } = useAccount();
  const navigate = useNavigate();
  const submit = useServerFn(requestAppointment);
  const mutation = useMutation({ mutationFn: submit, onSuccess: (id) => navigate({ to: "/agenda", search: { chat: id } }) });
  return <section id="reserva" className="mx-auto grid max-w-6xl gap-10 px-6 py-20 md:grid-cols-2"><div><h2 className="font-display text-5xl">Pide cita</h2><p className="mt-4 text-muted-foreground">Tu solicitud queda pendiente de la aprobación de Kike Bogantes.</p></div><div>{loading ? <p>Cargando…</p> : user ? <AppointmentForm onSubmit={(data) => mutation.mutate({ data })} pending={mutation.isPending} {...(mutation.error ? { error: mutation.error.message } : {})} /> : <Button size="lg" asChild><Link to="/auth">Iniciar sesión para pedir cita</Link></Button>}</div></section>;
}