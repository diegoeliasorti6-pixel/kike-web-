import { useMemo, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CalendarPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { appointmentSchema, type AppointmentInput } from "@/lib/appointment-schema";
import { getFreeSlots } from "@/lib/availability.functions";
import { madridToday } from "@/lib/calendar";
import { useLang } from "@/lib/i18n";

const fields = [
  { key: "name", es: "Nombre", en: "First name", autoComplete: "given-name", type: "text" },
  { key: "surname", es: "Apellidos", en: "Last name", autoComplete: "family-name", type: "text" },
  { key: "phone", es: "Teléfono", en: "Phone", autoComplete: "tel", type: "tel" },
  { key: "address", es: "Dirección", en: "Address", autoComplete: "street-address", type: "text" },
  { key: "day", es: "Día", en: "Day", autoComplete: "off", type: "date" },
] as const;

/**
 * Con `slots`, si Kike ha marcado su disponibilidad, se eligen huecos libres de los próximos 28 días.
 * Si no hay disponibilidad configurada, se elige el día con el calendario de siempre.
 */
export function AppointmentForm({ onSubmit, pending = false, error, slots = false }: {
  onSubmit: (data: AppointmentInput & { weekly: boolean; time?: string }) => void;
  pending?: boolean;
  error?: string;
  slots?: boolean;
}) {
  const { lang, t } = useLang();
  const [form, setForm] = useState<AppointmentInput>({ name: "", surname: "", phone: "", address: "", day: "" });
  const [weekly, setWeekly] = useState(true);
  const [slot, setSlot] = useState<{ day: string; time: string } | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof AppointmentInput, string>>>({});
  const loadSlots = useServerFn(getFreeSlots);
  const range = useMemo(() => {
    const from = madridToday();
    const end = new Date(`${from}T12:00:00Z`);
    end.setUTCDate(end.getUTCDate() + 28);
    return { from, to: end.toISOString().slice(0, 10) };
  }, []);
  const slotsQuery = useQuery({ queryKey: ["free-slots", range.from], queryFn: () => loadSlots({ data: range }), enabled: slots, retry: false });
  const byDay = useMemo(() => {
    const days = new Map<string, string[]>();
    for (const item of slotsQuery.data ?? []) days.set(item.day, [...(days.get(item.day) ?? []), item.time]);
    return [...days.entries()].slice(0, 14);
  }, [slotsQuery.data]);
  const picker = slots && byDay.length > 0;
  const dayLabel = (day: string) => new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "es-ES", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(new Date(`${day}T12:00:00Z`));
  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = appointmentSchema.safeParse({ ...form, day: picker ? (slot?.day ?? "") : form.day });
    if (!parsed.success) {
      const next: Partial<Record<keyof AppointmentInput, string>> = {};
      for (const issue of parsed.error.issues) {
        const field = fields.find((field) => field.key === issue.path[0]);
        if (field && !next[field.key]) next[field.key] = issue.message;
      }
      if (picker && !slot) next.day = t("Elige un hueco libre", "Pick a free slot");
      setErrors(next);
      return;
    }
    setErrors({});
    onSubmit({ ...parsed.data, weekly, ...(picker && slot ? { time: slot.time } : {}) });
  }
  return <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
    {fields.filter((field) => !(picker && field.key === "day")).map((field) => <label key={field.key} className={field.key === "address" || field.key === "day" ? "sm:col-span-2" : ""}>
      <span className="mb-2 block text-sm font-semibold">{t(field.es, field.en)}</span>
      <input required type={field.type} autoComplete={field.autoComplete} value={form[field.key]}
        min={field.type === "date" ? madridToday() : undefined}
        aria-invalid={Boolean(errors[field.key])} aria-describedby={errors[field.key] ? `request-${field.key}-error` : undefined}
        disabled={pending} onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.value }))}
        className="h-12 w-full min-w-0 rounded-md border border-input bg-background px-3 text-foreground outline-none focus:ring-2 focus:ring-ring disabled:opacity-50" />
      {errors[field.key] && <span id={`request-${field.key}-error`} className="mt-1 block text-sm text-destructive">{errors[field.key]}</span>}
    </label>)}
    {picker && <fieldset className="sm:col-span-2">
      <legend className="mb-2 text-sm font-semibold">{t("Elige un hueco libre", "Pick a free slot")}</legend>
      <div className="space-y-4">
        {byDay.map(([day, times]) => <div key={day}>
          <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">{dayLabel(day)}</p>
          <div className="flex flex-wrap gap-2">
            {times.map((time) => {
              const selected = slot?.day === day && slot.time === time;
              return <button key={time} type="button" aria-pressed={selected} disabled={pending} onClick={() => setSlot({ day, time })} className={`h-10 rounded-md border px-3 text-sm font-semibold disabled:opacity-50 ${selected ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background"}`}>{time}</button>;
            })}
          </div>
        </div>)}
      </div>
      {errors.day && <span role="alert" className="mt-2 block text-sm text-destructive">{errors.day}</span>}
      <p className="mt-3 text-xs text-muted-foreground">{t("Kike confirmará tu solicitud. Si ningún hueco te encaja, escríbele por WhatsApp.", "Kike will confirm your request. If no slot suits you, message him on WhatsApp.")}</p>
    </fieldset>}
    <label className="flex items-center gap-3 text-sm font-semibold sm:col-span-2"><input type="checkbox" checked={weekly} disabled={pending} onChange={(event) => setWeekly(event.target.checked)} className="size-5 accent-primary" />{t("Una vez a la semana (se repite cada semana ese día)", "Once a week (repeats every week on that day)")}</label>
    {error && <p role="alert" className="text-sm text-destructive sm:col-span-2">{error}</p>}
    <Button type="submit" size="lg" disabled={pending} className="w-full sm:col-span-2"><CalendarPlus />{pending ? t("Enviando…", "Sending…") : t("Solicitar cita", "Request a session")}</Button>
  </form>;
}
