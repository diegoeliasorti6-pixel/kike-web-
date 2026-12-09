import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AccountButton } from "@/components/account-button";
import { ServiceNav } from "@/components/service-nav";
import { getProgress, saveProgress, deleteProgress } from "@/lib/progress.functions";
import { parseMeasure } from "@/lib/progress-schema";
import { madridToday } from "@/lib/calendar";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/progreso")({
  validateSearch: (search: Record<string, unknown>): { client?: string } => typeof search["client"] === "string" ? { client: search["client"] } : {},
  head: () => ({ meta: [{ title: "Mi progreso · Kike Bogantes" }, { name: "robots", content: "noindex" }] }),
  component: Progress,
});

type Entry = { id: string; day: string; weight_kg: number | null; waist_cm: number | null; hip_cm: number | null; note: string | null };
const input = "mt-2 h-12 w-full rounded-md border border-input bg-background px-3";
const shortDay = (day: string) => day.split("-").reverse().join("/");

function WeightChart({ entries }: { entries: Entry[] }) {
  const { t } = useLang();
  const points = entries.flatMap((entry) => entry.weight_kg === null ? [] : [{ x: Date.parse(`${entry.day}T12:00:00Z`), y: entry.weight_kg }]);
  if (points.length < 2) return null;
  const width = 600, height = 190, pad = 34;
  const xs = points.map((point) => point.x), ys = points.map((point) => point.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys) - 1, maxY = Math.max(...ys) + 1;
  const px = (x: number) => pad + ((x - minX) / (maxX - minX || 1)) * (width - 2 * pad);
  const py = (y: number) => height - pad - ((y - minY) / (maxY - minY || 1)) * (height - 2 * pad);
  const label = t("Evolución del peso en kilos", "Weight over time in kilograms");
  return <figure className="mt-8"><figcaption className="mb-2 text-sm font-semibold">{label}</figcaption>
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} className="w-full max-w-2xl text-primary">
      <text x={4} y={py(Math.max(...ys)) + 4} className="fill-muted-foreground text-[11px]">{Math.max(...ys)}</text>
      <text x={4} y={py(Math.min(...ys)) + 4} className="fill-muted-foreground text-[11px]">{Math.min(...ys)}</text>
      <polyline fill="none" stroke="currentColor" strokeWidth="2.5" points={points.map((point) => `${px(point.x)},${py(point.y)}`).join(" ")} />
      {points.map((point) => <circle key={point.x} cx={px(point.x)} cy={py(point.y)} r="4" fill="currentColor" />)}
    </svg></figure>;
}

function Progress() {
  const { t } = useLang();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const load = useServerFn(getProgress); const save = useServerFn(saveProgress); const remove = useServerFn(deleteProgress);
  const key = ["progress", search.client ?? "me"];
  const query = useQuery({ queryKey: key, queryFn: () => load({ data: search.client ? { clientId: search.client } : {} }), retry: false });
  const [form, setForm] = useState({ day: madridToday(), weight: "", waist: "", hip: "", note: "" });
  const [consent, setConsent] = useState(false);
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["progress"] });
  const saving = useMutation({ mutationFn: save, onSuccess: () => { setForm((current) => ({ ...current, weight: "", waist: "", hip: "", note: "" })); void refresh(); } });
  const deleting = useMutation({ mutationFn: remove, onSuccess: refresh });
  const isOwner = query.data?.isOwner === true;
  const entries: Entry[] = query.data?.entries ?? [];
  const needsConsent = !isOwner && entries.length === 0;
  function submit(event: FormEvent) {
    event.preventDefault();
    saving.mutate({ data: { day: form.day, weight_kg: parseMeasure(form.weight), waist_cm: parseMeasure(form.waist), hip_cm: parseMeasure(form.hip), note: form.note.trim() === "" ? null : form.note } });
  }
  return <main className="min-h-screen bg-background font-body text-foreground">
    <header className="border-b border-border"><div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-4"><Link to="/" className="font-display text-2xl">KIKE<span className="text-primary">.</span></Link><AccountButton /></div></header>
    <div className="mx-auto max-w-4xl px-5 py-8 md:py-12">
      <p className="text-xs font-semibold uppercase text-primary">{isOwner ? t("PROGRESO DE MIS CLIENTES", "MY CLIENTS' PROGRESS") : t("MI SEGUIMIENTO", "MY TRACKING")}</p>
      <h1 className="mt-2 font-display text-4xl md:text-5xl">{isOwner ? t("Progreso de clientes", "Client progress") : t("Mi progreso", "My progress")}</h1>
      <ServiceNav active="progreso" isOwner={isOwner} />
      {query.error && <p role="alert" className="text-destructive">{query.error.message}</p>}
      {query.isLoading && <p className="text-muted-foreground">{t("Cargando…", "Loading…")}</p>}
      {isOwner && <div className="mb-8 max-w-md"><label className="block text-sm font-semibold">{t("Cliente", "Client")}
        <select value={search.client ?? ""} onChange={(event) => void navigate({ search: event.target.value ? { client: event.target.value } : {} })} className={input}>
          <option value="">{t("Elige un cliente", "Choose a client")}</option>
          {query.data?.clients.map((client) => <option key={client.user_id} value={client.user_id}>{client.name} {client.surname}</option>)}
        </select></label>
        {query.data && query.data.clients.length === 0 && <p className="mt-3 text-sm text-muted-foreground">{t("Todavía ningún cliente ha apuntado su progreso.", "No client has logged any progress yet.")}</p>}</div>}
      {!isOwner && query.data && <form onSubmit={submit} className="grid gap-4 border-b border-border pb-8 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block text-sm font-semibold sm:col-span-2 lg:col-span-4">{t("Día", "Day")}<input required type="date" max={madridToday()} value={form.day} onChange={(event) => setForm({ ...form, day: event.target.value })} className={input} /></label>
        <label className="block text-sm font-semibold">{t("Peso (kg)", "Weight (kg)")}<input inputMode="decimal" value={form.weight} onChange={(event) => setForm({ ...form, weight: event.target.value })} className={input} /></label>
        <label className="block text-sm font-semibold">{t("Cintura (cm)", "Waist (cm)")}<input inputMode="decimal" value={form.waist} onChange={(event) => setForm({ ...form, waist: event.target.value })} className={input} /></label>
        <label className="block text-sm font-semibold">{t("Cadera (cm)", "Hips (cm)")}<input inputMode="decimal" value={form.hip} onChange={(event) => setForm({ ...form, hip: event.target.value })} className={input} /></label>
        <label className="block text-sm font-semibold sm:col-span-2 lg:col-span-4">{t("Nota o marca (opcional)", "Note or personal best (optional)")}<textarea maxLength={500} value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} placeholder={t("Por ejemplo: 10 dominadas seguidas", "For example: 10 pull-ups in a row")} className="mt-2 min-h-20 w-full rounded-md border border-input bg-background p-3" /></label>
        {needsConsent && <label className="flex items-start gap-3 text-sm sm:col-span-2 lg:col-span-4"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 size-5 accent-primary" /><span>{t("Doy mi consentimiento para que Kike vea estos datos de salud (peso, medidas y notas) y los use para preparar mi entrenamiento. Puedo borrarlos cuando quiera. ", "I consent to Kike seeing this health data (weight, measurements and notes) and using it to prepare my training. I can delete it at any time. ")}<Link to="/privacidad" className="underline">{t("Política de privacidad", "Privacy policy")}</Link></span></label>}
        {saving.error && <p role="alert" className="text-sm text-destructive sm:col-span-2 lg:col-span-4">{saving.error.message}</p>}
        <div className="sm:col-span-2 lg:col-span-4"><Button type="submit" size="lg" disabled={saving.isPending || (needsConsent && !consent)}>{saving.isPending ? t("Guardando…", "Saving…") : t("Guardar", "Save")}</Button></div>
      </form>}
      {(!isOwner || search.client) && query.data && <>
        <WeightChart entries={entries} />
        {entries.length === 0 ? <p className="mt-8 text-sm text-muted-foreground">{t("Todavía no hay datos apuntados.", "Nothing logged yet.")}</p> :
          <div className="mt-8 overflow-x-auto"><table className="w-full min-w-[32rem] text-left text-sm"><thead><tr className="border-b border-border text-muted-foreground"><th className="py-2 pr-3 font-semibold">{t("Día", "Day")}</th><th className="py-2 pr-3 font-semibold">{t("Peso", "Weight")}</th><th className="py-2 pr-3 font-semibold">{t("Cintura", "Waist")}</th><th className="py-2 pr-3 font-semibold">{t("Cadera", "Hips")}</th><th className="py-2 pr-3 font-semibold">{t("Nota", "Note")}</th><th className="py-2" /></tr></thead>
            <tbody>{[...entries].reverse().map((entry) => <tr key={entry.id} className="border-b border-border align-top">
              <td className="py-3 pr-3 whitespace-nowrap">{shortDay(entry.day)}</td><td className="py-3 pr-3">{entry.weight_kg ?? "–"}</td><td className="py-3 pr-3">{entry.waist_cm ?? "–"}</td><td className="py-3 pr-3">{entry.hip_cm ?? "–"}</td><td className="py-3 pr-3 break-words">{entry.note ?? ""}</td>
              <td className="py-2 text-right">{!isOwner && <Button size="icon" variant="ghost" title={t("Borrar", "Delete")} aria-label={t("Borrar", "Delete")} disabled={deleting.isPending} onClick={() => { if (window.confirm(t("¿Borrar este día?", "Delete this day?"))) deleting.mutate({ data: { id: entry.id } }); }}><Trash2 /></Button>}</td></tr>)}</tbody></table></div>}
      </>}
    </div>
  </main>;
}
