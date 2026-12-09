import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CalendarDays, MessageCircle, Plus, Send, Check, X, UserRound, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AccountButton } from "@/components/account-button";
import { AppointmentForm } from "@/components/appointment-form";
import { WeeklyAgenda } from "@/components/weekly-agenda";
import { ServiceNav } from "@/components/service-nav";
import { CalendarLinks } from "@/components/calendar-links";
import { getAppointments, requestAppointment, reviewAppointment, cancelAppointment, getMessages, sendMessage, saveProfile, addManualAppointment, proposeChange, respondChange, setWeekly } from "@/lib/appointments.functions";
import { madridToday } from "@/lib/calendar";
import { APPOINTMENT_STATUS, canReviewAppointment, canRespondToChange } from "@/lib/appointment-schema";
import type { Tables } from "@/integrations/supabase/types";

const agendaOptions = queryOptions({ queryKey: ["appointments"], queryFn: () => getAppointments(), refetchInterval: 10000 });
export const Route = createFileRoute("/_authenticated/agenda")({
  validateSearch: (search: Record<string, unknown>): { chat?: string } => typeof search['chat'] === "string" ? { chat: search['chat'] } : {},
  loader: ({ context }) => context.queryClient.ensureQueryData(agendaOptions),
  head: () => ({ meta: [{ title: "Mi agenda · Kike Bogantes" }, { name: "description", content: "Tus citas, solicitudes y chats privados con Kike Bogantes." }, { property: "og:title", content: "Mi agenda · Kike Bogantes" }, { property: "og:description", content: "Agenda personal y seguimiento de tus solicitudes." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: Agenda,
});
function Agenda() {
  const { data } = useSuspenseQuery(agendaOptions);
  const search = Route.useSearch();
  const [tab, setTab] = useState<"agenda" | "requests" | "profile">("agenda");
  const [newRequest, setNewRequest] = useState(false);
  const [selected, setSelected] = useState(search.chat ?? "");
  const [time, setTime] = useState("10:00");
  const queryClient = useQueryClient();
  const manual = useServerFn(addManualAppointment);
  const manualCreate = useMutation({ mutationFn: manual, onSuccess: (id) => { setNewRequest(false); setSelected(id); void queryClient.invalidateQueries({ queryKey: ["appointments"] }); } });
  const request = useServerFn(requestAppointment); const review = useServerFn(reviewAppointment); const cancel = useServerFn(cancelAppointment);
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["appointments"] });
  const create = useMutation({ mutationFn: request, onSuccess: (id) => { setNewRequest(false); setSelected(id); void refresh(); } });
  const change = useMutation({ mutationFn: review, onSuccess: refresh });
  const cancellation = useMutation({ mutationFn: cancel, onSuccess: refresh });
  const appointment = data.appointments.find((item) => item.id === selected);
  const [editedTimes, setEditedTimes] = useState<Record<string, string>>({});
  const reviewTime = appointment ? (editedTimes[appointment.id] ?? appointment.requested_time?.slice(0, 5) ?? "10:00") : "10:00";
  const pending = data.appointments.filter((item) => item.status === "pending" || (item.proposed_day !== null && canRespondToChange(data.userId, item.proposed_by)));
  const error = create.error || manualCreate.error || change.error || cancellation.error;
  return <main className="min-h-screen bg-background font-body text-foreground"><header className="border-b border-border"><div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-4"><Link to="/" className="font-display text-2xl">KIKE<span className="text-primary">.</span></Link><AccountButton /></div></header><div className="mx-auto max-w-7xl px-5 py-8 md:py-12"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase text-primary">{data.isOwner ? (data.profile?.name || "PROPIETARIO").toUpperCase() : "MI ENTRENAMIENTO"}</p><h1 className="mt-2 font-display text-4xl md:text-5xl">{data.isOwner ? "Tu semana, en orden." : "Mis citas"}</h1></div>{<Button onClick={() => setNewRequest(!newRequest)}><Plus />{data.isOwner ? "Añadir cita" : "Pedir cita"}</Button>}</div><nav aria-label="Vistas de mi cuenta" className="mt-8 flex flex-wrap gap-2 border-b border-border pb-4"><Button variant={tab === "agenda" ? "secondary" : "ghost"} onClick={() => setTab("agenda")}><CalendarDays />Agenda</Button><Button variant={tab === "requests" ? "secondary" : "ghost"} onClick={() => setTab("requests")}><MessageCircle />Solicitudes {pending.length > 0 && `(${pending.length})`}</Button><Button variant={tab === "profile" ? "secondary" : "ghost"} onClick={() => setTab("profile")}><UserRound />Perfil</Button>{data.isOwner && <Button variant="ghost" asChild><Link to="/equipo"><Users />Equipo</Link></Button>}</nav>{error && <p role="alert" className="mt-4 text-sm text-destructive">{error.message}</p>}
    <ServiceNav active="agenda" isOwner={data.isOwner} />
    {newRequest && <section className="max-w-xl border-b border-border py-8"><h2 className="mb-5 font-display text-3xl">{data.isOwner ? "Añadir cita" : "Nueva solicitud"}</h2>{data.isOwner && <label className="mb-5 block text-sm font-semibold">Hora<input type="time" value={time} onChange={(event) => setTime(event.target.value)} className="mt-2 h-12 w-full rounded-md border border-input bg-background px-3" /></label>}<AppointmentForm slots={!data.isOwner} pending={create.isPending || manualCreate.isPending} onSubmit={(input) => data.isOwner ? manualCreate.mutate({ data: { ...input, time } }) : create.mutate({ data: input })} /></section>}
    {tab === "profile" ? <Profile profile={data.profile} /> : <div className="mt-8 grid min-w-0 gap-8 xl:grid-cols-[minmax(0,1fr)_340px]"><div className="min-w-0">{tab === "agenda" && <WeeklyAgenda initialDay={madridToday()} appointments={data.appointments.flatMap((item) => item.status in APPOINTMENT_STATUS ? [{ ...item, status: item.status as keyof typeof APPOINTMENT_STATUS, time: item.starts_at ? new Intl.DateTimeFormat("es", { timeZone: "Europe/Madrid", hour: "2-digit", minute: "2-digit" }).format(new Date(item.starts_at)) : null }] : [])} onSelect={(item) => setSelected(item.id)} />}
    <section className="mt-8"><h2 className="font-display text-3xl">{tab === "requests" ? "Solicitudes y chats" : "Pendientes de aprobación"}</h2><div className="mt-5 divide-y divide-border">{(tab === "requests" ? data.appointments : pending).map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div className="min-w-0"><p className="break-words font-semibold">{item.name} {item.surname}</p><p className="mt-1 text-sm text-muted-foreground">{item.day.split("-").reverse().join("/")}{item.weekly ? " · Semanal" : ""} · {APPOINTMENT_STATUS[item.status as keyof typeof APPOINTMENT_STATUS]}{item.proposed_day ? " · Cambio de fecha propuesto" : ""}</p></div><Button variant="outline" onClick={() => { setSelected(item.id); change.reset(); cancellation.reset(); }}><MessageCircle />Abrir chat</Button></div>)}{(tab === "requests" ? data.appointments : pending).length === 0 && <p className="py-6 text-sm text-muted-foreground">{tab === "requests" ? "Todavía no hay solicitudes." : "No hay solicitudes pendientes."}</p>}</div></section>
    {data.isOwner && data.legacy.length > 0 && <section className="mt-8 border-t border-border pt-6"><h2 className="font-display text-2xl">Solicitudes anteriores</h2>{data.legacy.map((item) => <div key={item.id} className="border-b border-border py-4"><p className="font-semibold">{item.name} · {item.phone}</p><p className="text-sm text-muted-foreground">{item.zone} · {item.goal} · {item.schedule}</p><p className="mt-2 text-sm">{item.message}</p></div>)}</section>}
    </div><aside className="min-w-0 border-t border-border pt-6 xl:border-l xl:border-t-0 xl:pl-6 xl:pt-0">{appointment ? <><h2 className="font-display text-2xl">{appointment.name} {appointment.surname}</h2><p className="mt-3 break-words text-sm text-muted-foreground">{appointment.address}</p><a href={`tel:${appointment.phone}`} className="mt-1 block text-sm text-primary">{appointment.phone}</a><p className="mt-3 text-sm">{appointment.day.split("-").reverse().join("/")} · {APPOINTMENT_STATUS[appointment.status as keyof typeof APPOINTMENT_STATUS]}</p>{canReviewAppointment(data.isOwner, appointment.status) && <div className="mt-5 space-y-3"><label className="block text-sm font-semibold">Hora de la cita<input type="time" value={reviewTime} onChange={(event) => setEditedTimes({ ...editedTimes, [appointment.id]: event.target.value })} className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3" /></label><div className="flex gap-2"><Button disabled={change.isPending} onClick={() => change.mutate({ data: { id: appointment.id, status: "accepted", time: reviewTime } })}><Check />Aceptar</Button><Button variant="outline" disabled={change.isPending} onClick={() => change.mutate({ data: { id: appointment.id, status: "rejected" } })}><X />Rechazar</Button></div></div>}{["pending", "accepted"].includes(appointment.status) && <Button variant="link" className="mt-2 px-0 text-destructive" disabled={cancellation.isPending} onClick={() => { if (window.confirm("¿Cancelar esta cita?")) cancellation.mutate({ data: { id: appointment.id } }); }}>Cancelar cita</Button>}<CalendarLinks appointment={appointment} /><DateChange key={`d-${appointment.id}`} appointment={appointment} userId={data.userId} isOwner={data.isOwner} /><Chat key={appointment.id} appointment={appointment} userId={data.userId} isOwner={data.isOwner} /></> : <div className="py-12 text-center text-muted-foreground"><MessageCircle className="mx-auto size-8"/><p className="mt-3 text-sm">Conversaciones</p></div>}</aside></div>}
  </div></main>;
}
function Chat({ appointment, userId, isOwner }: { appointment: Tables<"appointments">; userId: string; isOwner: boolean }) {
  const fetch = useServerFn(getMessages); const send = useServerFn(sendMessage); const queryClient = useQueryClient();
  const [body, setBody] = useState("");
  const key = ["messages", appointment.id];
  const messages = useQuery({ queryKey: key, queryFn: () => fetch({ data: { id: appointment.id } }), refetchInterval: 4000 });
  const mutation = useMutation({ mutationFn: send, onSuccess: () => { setBody(""); void queryClient.invalidateQueries({ queryKey: key }); } });
  function submit(event: FormEvent) { event.preventDefault(); if (body.trim() && body.trim().length <= 2000) mutation.mutate({ data: { id: appointment.id, body } }); }
  return <section className="mt-6 border-t border-border pt-5"><h3 className="font-semibold">Chat con {isOwner ? appointment.name : "Kike Bogantes"}</h3><div aria-live="polite" className="my-4 flex max-h-96 min-h-40 flex-col gap-3 overflow-y-auto">{messages.isLoading && <p className="text-sm text-muted-foreground">Cargando mensajes…</p>}{messages.error && <p role="alert" className="text-sm text-destructive">{messages.error.message}</p>}{messages.data?.length === 0 && <p className="text-sm text-muted-foreground">Todavía no hay mensajes.</p>}{messages.data?.map((message) => <div key={message.id} className={message.author_id === userId ? "ml-5 rounded-md bg-secondary p-3 text-secondary-foreground" : "mr-5 rounded-md bg-muted p-3"}><p className="whitespace-pre-wrap break-words text-sm">{message.body}</p><p className="mt-1 text-xs opacity-70">{message.author_id === userId ? "Tú" : isOwner ? appointment.name : "Kike Bogantes"} · {new Date(message.created_at).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" })}</p></div>)}</div><form onSubmit={submit} className="flex items-end gap-2"><textarea aria-label="Mensaje" placeholder="Escribe un mensaje…" maxLength={2000} value={body} onChange={(event) => setBody(event.target.value)} className="min-h-20 min-w-0 flex-1 rounded-md border border-input bg-background p-3 text-sm"/><Button type="submit" size="icon" title="Enviar mensaje" aria-label="Enviar mensaje" disabled={!body.trim() || mutation.isPending}><Send /></Button></form>{mutation.error && <p role="alert" className="mt-2 text-sm text-destructive">{mutation.error.message}</p>}</section>;
}
function Profile({ profile }: { profile: Tables<"profiles"> | null }) {
  const save = useServerFn(saveProfile); const queryClient = useQueryClient();
  const [form, setForm] = useState({ name: profile?.name ?? "", surname: profile?.surname ?? "", phone: profile?.phone ?? "", address: profile?.address ?? "" });
  const mutation = useMutation({ mutationFn: save, onSuccess: () => queryClient.invalidateQueries({ queryKey: ["appointments"] }) });
  return <section className="max-w-xl py-8"><h2 className="font-display text-3xl">Mi perfil</h2><form className="mt-6 space-y-4" onSubmit={(event) => { event.preventDefault(); mutation.mutate({ data: form }); }}>{(["name", "surname", "phone", "address"] as const).map((field) => <label key={field} className="block text-sm font-semibold">{{ name: "Nombre", surname: "Apellidos", phone: "Teléfono", address: "Dirección" }[field]}<input required value={form[field]} onChange={(event) => setForm({ ...form, [field]: event.target.value })} className="mt-2 h-12 w-full rounded-md border border-input bg-background px-3" /></label>)}<Button type="submit" disabled={mutation.isPending}>Guardar perfil</Button>{mutation.isSuccess && <p role="status" className="text-sm text-primary">Perfil guardado</p>}{mutation.error && <p role="alert" className="text-sm text-destructive">{mutation.error.message}</p>}</form></section>;
}
function DateChange({ appointment, userId, isOwner }: { appointment: Tables<"appointments">; userId: string; isOwner: boolean }) {
  const queryClient = useQueryClient();
  const refresh = () => { setEditing(false); void queryClient.invalidateQueries({ queryKey: ["appointments"] }); };
  const propose = useMutation({ mutationFn: useServerFn(proposeChange), onSuccess: refresh });
  const respond = useMutation({ mutationFn: useServerFn(respondChange), onSuccess: refresh });
  const weekly = useMutation({ mutationFn: useServerFn(setWeekly), onSuccess: refresh });
  const [editing, setEditing] = useState(false);
  const [day, setDay] = useState(appointment.proposed_day ?? appointment.day);
  const [time, setTime] = useState(appointment.proposed_time ?? "10:00");
  if (!["pending", "accepted"].includes(appointment.status)) return null;
  const other = isOwner ? appointment.name : "Kike Bogantes";
  const canAnswer = canRespondToChange(userId, appointment.proposed_by);
  const error = propose.error || respond.error || weekly.error;
  const input = "mt-2 h-10 w-full rounded-md border border-input bg-background px-3";
  return <section className="mt-5 space-y-3 border-t border-border pt-5">
    <label className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" checked={appointment.weekly} disabled={weekly.isPending} onChange={(event) => weekly.mutate({ data: { id: appointment.id, weekly: event.target.checked } })} className="size-5 accent-primary" />Una vez a la semana</label>
    {appointment.proposed_day && <div className="rounded-md bg-muted p-3 text-sm">
      <p className="font-semibold">{canAnswer ? `${other} propone cambiar la fecha` : "Has propuesto cambiar la fecha"}</p>
      <p className="mt-1">{appointment.proposed_day.split("-").reverse().join("/")}{appointment.proposed_time ? ` · ${appointment.proposed_time}` : ""}</p>
      {canAnswer ? <div className="mt-3 space-y-2">{!appointment.proposed_time && <label className="block font-semibold">Hora<input type="time" value={time} onChange={(event) => setTime(event.target.value)} className={input} /></label>}<div className="flex flex-wrap gap-2"><Button size="sm" disabled={respond.isPending} onClick={() => respond.mutate({ data: { id: appointment.id, accept: true, ...(appointment.proposed_time ? {} : { time }) } })}><Check />Aceptar</Button><Button size="sm" variant="outline" disabled={respond.isPending} onClick={() => respond.mutate({ data: { id: appointment.id, accept: false } })}><X />Rechazar</Button>{isOwner && <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>Proponer otra fecha</Button>}</div></div> : <p className="mt-1 text-muted-foreground">Esperando respuesta de {other}.</p>}
    </div>}
    {editing ? <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); propose.mutate({ data: { id: appointment.id, day, time } }); }}>
      <label className="block text-sm font-semibold">Nueva fecha<input type="date" required min={madridToday()} value={day} onChange={(event) => setDay(event.target.value)} className={input} /></label>
      <label className="block text-sm font-semibold">Hora<input type="time" required value={time} onChange={(event) => setTime(event.target.value)} className={input} /></label>
      <div className="flex gap-2"><Button type="submit" size="sm" disabled={propose.isPending}>Enviar propuesta</Button><Button type="button" size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancelar</Button></div>
    </form> : !appointment.proposed_day && <Button variant="outline" size="sm" onClick={() => setEditing(true)}><CalendarDays />Editar fecha</Button>}
    {error && <p role="alert" className="text-sm text-destructive">{error.message}</p>}
  </section>;
}
