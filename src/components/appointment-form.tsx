import { useState, type FormEvent } from "react";
import { CalendarPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { appointmentSchema, type AppointmentInput } from "@/lib/appointment-schema";
import { madridToday } from "@/lib/calendar";

const fields = [
  { key: "name", label: "Nombre", autoComplete: "given-name", type: "text" },
  { key: "surname", label: "Apellidos", autoComplete: "family-name", type: "text" },
  { key: "phone", label: "Teléfono", autoComplete: "tel", type: "tel" },
  { key: "address", label: "Dirección", autoComplete: "street-address", type: "text" },
  { key: "day", label: "Día", autoComplete: "off", type: "date" },
] as const;

export function AppointmentForm({ onSubmit, pending = false, error }: {
  onSubmit: (data: AppointmentInput & { weekly: boolean }) => void;
  pending?: boolean;
  error?: string;
}) {
  const [form, setForm] = useState<AppointmentInput>({ name: "", surname: "", phone: "", address: "", day: "" });
  const [weekly, setWeekly] = useState(true);
  const [errors, setErrors] = useState<Partial<Record<keyof AppointmentInput, string>>>({});
  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = appointmentSchema.safeParse(form);
    if (!parsed.success) {
      const next: Partial<Record<keyof AppointmentInput, string>> = {};
      for (const issue of parsed.error.issues) {
        const field = fields.find((field) => field.key === issue.path[0]);
        if (field && !next[field.key]) next[field.key] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    onSubmit({ ...parsed.data, weekly });
  }
  return <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
    {fields.map((field) => <label key={field.key} className={field.key === "address" || field.key === "day" ? "sm:col-span-2" : ""}>
      <span className="mb-2 block text-sm font-semibold">{field.label}</span>
      <input required type={field.type} autoComplete={field.autoComplete} value={form[field.key]}
        min={field.type === "date" ? madridToday() : undefined}
        aria-invalid={Boolean(errors[field.key])} aria-describedby={errors[field.key] ? `request-${field.key}-error` : undefined}
        disabled={pending} onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.value }))}
        className="h-12 w-full min-w-0 rounded-md border border-input bg-background px-3 text-foreground outline-none focus:ring-2 focus:ring-ring disabled:opacity-50" />
      {errors[field.key] && <span id={`request-${field.key}-error`} className="mt-1 block text-sm text-destructive">{errors[field.key]}</span>}
    </label>)}
    <label className="flex items-center gap-3 text-sm font-semibold sm:col-span-2"><input type="checkbox" checked={weekly} disabled={pending} onChange={(event) => setWeekly(event.target.checked)} className="size-5 accent-primary" />Una vez a la semana (se repite cada semana ese día)</label>
    {error && <p role="alert" className="text-sm text-destructive sm:col-span-2">{error}</p>}
    <Button type="submit" size="lg" disabled={pending} className="w-full sm:col-span-2"><CalendarPlus />{pending ? "Enviando…" : "Solicitar cita"}</Button>
  </form>;
}