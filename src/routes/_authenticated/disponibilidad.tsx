import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { AccountButton } from "@/components/account-button";
import { ServiceNav } from "@/components/service-nav";
import { getAvailability, saveAvailability } from "@/lib/availability.functions";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/disponibilidad")({
  head: () => ({ meta: [{ title: "Disponibilidad · Kike Bogantes" }, { name: "robots", content: "noindex" }] }),
  component: Availability,
});

const HOURS = Array.from({ length: 15 }, (_, index) => `${String(index + 7).padStart(2, "0")}:00`);
const key = (weekday: number, time: string) => `${weekday}|${time}`;

function Editor({ initial }: { initial: Array<{ weekday: number; time: string }> }) {
  const { t } = useLang();
  const queryClient = useQueryClient();
  const save = useServerFn(saveAvailability);
  const [selected, setSelected] = useState(() => new Set(initial.map((slot) => key(slot.weekday, slot.time))));
  const mutation = useMutation({ mutationFn: save, onSuccess: () => { void queryClient.invalidateQueries({ queryKey: ["availability"] }); void queryClient.invalidateQueries({ queryKey: ["free-slots"] }); } });
  const days = [t("Lun", "Mon"), t("Mar", "Tue"), t("Mié", "Wed"), t("Jue", "Thu"), t("Vie", "Fri"), t("Sáb", "Sat"), t("Dom", "Sun")];
  function toggle(id: string) {
    mutation.reset();
    setSelected((current) => { const next = new Set(current); if (!next.delete(id)) next.add(id); return next; });
  }
  function submit() {
    mutation.mutate({ data: { slots: [...selected].map((id) => { const [weekday, time] = id.split("|"); return { weekday: Number(weekday), time: time ?? "" }; }) } });
  }
  return <>
    <p className="max-w-xl text-sm text-muted-foreground">{t("Marca las horas en las que puedes atender cada día. Cada hora es una sesión de 1 hora. Tus clientes verán solo los huecos libres. Si no marcas ninguna, piden cita eligiendo el día en el calendario.", "Mark the hours you can work each day. Each hour is a 1-hour session. Clients will only see free slots. If you mark none, they book by picking a day on the calendar.")}</p>
    <div className="mt-6 overflow-x-auto"><table className="border-separate border-spacing-1 text-sm"><thead><tr><th />{days.map((day) => <th key={day} className="w-14 py-1 text-center font-semibold">{day}</th>)}</tr></thead>
      <tbody>{HOURS.map((time) => <tr key={time}><th scope="row" className="pr-2 text-right font-normal text-muted-foreground">{time}</th>
        {days.map((day, index) => { const id = key(index + 1, time); const on = selected.has(id); return <td key={id}><button type="button" aria-pressed={on} aria-label={`${day} ${time}`} onClick={() => toggle(id)} className={`h-9 w-14 rounded-md border ${on ? "border-primary bg-primary" : "border-input bg-background"}`} /></td>; })}</tr>)}</tbody></table></div>
    {mutation.error && <p role="alert" className="mt-4 text-sm text-destructive">{mutation.error.message}</p>}
    {mutation.isSuccess && <p role="status" className="mt-4 text-sm text-primary">{t("Disponibilidad guardada.", "Availability saved.")}</p>}
    <Button className="mt-6" size="lg" disabled={mutation.isPending} onClick={submit}>{mutation.isPending ? t("Guardando…", "Saving…") : t("Guardar disponibilidad", "Save availability")}</Button>
  </>;
}

function Availability() {
  const { t } = useLang();
  const load = useServerFn(getAvailability);
  const query = useQuery({ queryKey: ["availability"], queryFn: () => load(), retry: false, refetchOnWindowFocus: false });
  return <main className="min-h-screen bg-background font-body text-foreground">
    <header className="border-b border-border"><div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-4"><Link to="/" className="font-display text-2xl">KIKE<span className="text-primary">.</span></Link><AccountButton /></div></header>
    <div className="mx-auto max-w-4xl px-5 py-8 md:py-12">
      <p className="text-xs font-semibold uppercase text-primary">{t("HUECOS LIBRES", "FREE SLOTS")}</p>
      <h1 className="mt-2 font-display text-4xl md:text-5xl">{t("Mi disponibilidad", "My availability")}</h1>
      <ServiceNav active="disponibilidad" isOwner={query.data?.isOwner === true} />
      {query.error && <p role="alert" className="text-destructive">{query.error.message}</p>}
      {query.isLoading && <p className="text-muted-foreground">{t("Cargando…", "Loading…")}</p>}
      {query.data && !query.data.isOwner && <p className="text-muted-foreground">{t("Solo los propietarios pueden cambiar la disponibilidad.", "Only owners can change availability.")}</p>}
      {query.data?.isOwner && <Editor initial={query.data.slots} />}
    </div>
  </main>;
}
