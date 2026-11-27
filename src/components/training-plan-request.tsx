import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { planRequestSchema, type PlanRequestInput } from "@/lib/training-plan-schema";

export function TrainingPlanRequest({ name, surname, pending, error, onSubmit }: {
  name: string; surname: string; pending: boolean; error?: string; onSubmit: (input: PlanRequestInput) => void;
}) {
  const [form, setForm] = useState({ name, surname, goal: "", equipment: "" });
  const [validation, setValidation] = useState("");
  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = planRequestSchema.safeParse(form);
    if (!parsed.success) { setValidation(parsed.error.issues[0]?.message ?? "Revisa los datos"); return; }
    setValidation(""); onSubmit(parsed.data);
  }
  const input = "mt-2 w-full rounded-md border border-input bg-background px-3 py-3";
  return <form onSubmit={submit} className="max-w-xl space-y-5">
    <div className="grid gap-5 sm:grid-cols-2">
      <label className="text-sm font-semibold">Nombre<input required autoComplete="given-name" maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={input} /></label>
      <label className="text-sm font-semibold">Apellidos<input required autoComplete="family-name" maxLength={150} value={form.surname} onChange={(e) => setForm({ ...form, surname: e.target.value })} className={input} /></label>
    </div>
    <label className="block text-sm font-semibold">Tu objetivo<textarea required maxLength={2000} rows={3} placeholder="¿Qué te gustaría conseguir con el entrenamiento?" value={form.goal} onChange={(e) => setForm({ ...form, goal: e.target.value })} className={input} /></label>
    <label className="block text-sm font-semibold">Material disponible (opcional)<textarea maxLength={1000} rows={2} placeholder="Gomas, mancuernas, gimnasio o sin material…" value={form.equipment} onChange={(e) => setForm({ ...form, equipment: e.target.value })} className={input} /></label>
    {(validation || error) && <p role="alert" className="text-sm text-destructive">{validation || error}</p>}
    <Button type="submit" disabled={pending}>{pending ? "Enviando…" : "Solicitar plan a distancia"}</Button>
  </form>;
}