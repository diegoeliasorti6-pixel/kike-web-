import { useState } from "react";
import { addDays, format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ChevronLeft, ChevronRight, CalendarDays, Pencil, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WEEKDAYS, weekDays, madridToday } from "@/lib/calendar";
import { getTrainingWeek, saveTrainingWorkout } from "@/lib/training-plans.functions";
import { workoutSchema } from "@/lib/training-plan-schema";
import type { Tables } from "@/integrations/supabase/types";

export function TrainingWeek({ planId, canEdit }: { planId: string; canEdit: boolean }) {
  const [week, setWeek] = useState(madridToday);
  const [selectedDay, setSelectedDay] = useState("");
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [validation, setValidation] = useState("");
  const fetch = useServerFn(getTrainingWeek);
  const save = useServerFn(saveTrainingWorkout);
  const queryClient = useQueryClient();
  const days = weekDays(week);
  const first = days[0] ?? week;
  const last = days[6] ?? week;
  const key = ["training-week", planId, first];
  const workouts = useQuery({ queryKey: key, queryFn: () => fetch({ data: { planId, first, last } }), refetchInterval: 10000 });
  const mutation = useMutation({ mutationFn: save, onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["training-week", planId] }); setSelectedDay(""); } });
  function edit(day: string, workout?: Tables<"training_workouts">) {
    setSelectedDay(day); setTitle(workout?.title ?? ""); setInstructions(workout?.instructions ?? ""); setValidation(""); mutation.reset();
  }
  function move(offset: number) { setWeek(format(addDays(parseISO(week), offset), "yyyy-MM-dd")); setSelectedDay(""); }
  return <section aria-label="Plan semanal" className="min-w-0">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div><h2 className="font-display text-3xl">Plan semanal</h2><p className="mt-1 text-sm text-muted-foreground">{format(parseISO(first), "d MMM", { locale: es })} — {format(parseISO(last), "d MMM yyyy", { locale: es })}</p></div>
      <div className="flex items-center gap-2"><Button variant="outline" size="icon" title="Semana anterior" aria-label="Semana anterior del plan" onClick={() => move(-7)}><ChevronLeft /></Button><Button variant="outline" onClick={() => { setWeek(madridToday()); setSelectedDay(""); }}><CalendarDays />Hoy</Button><Button variant="outline" size="icon" title="Semana siguiente" aria-label="Semana siguiente del plan" onClick={() => move(7)}><ChevronRight /></Button></div>
    </div>
    {workouts.isLoading && <p className="mb-4 text-sm text-muted-foreground">Cargando entrenamientos…</p>}
    {workouts.error && <p role="alert" className="mb-4 text-sm text-destructive">{workouts.error.message}</p>}
    <div className="grid border-t border-border md:grid-cols-7">
      {days.map((day, index) => {
        const workout = workouts.data?.find((item) => item.day === day);
        return <article key={day} aria-label={`Entrenamiento ${day}`} className="min-w-0 border-b border-border py-4 md:min-h-64 md:border-r md:px-2 md:last:border-r-0">
          <div className="mb-4 flex items-center gap-2 md:flex-col md:items-start"><span className="text-xs font-bold text-muted-foreground">{WEEKDAYS[index]}</span><span className={day === madridToday() ? "font-display text-2xl text-primary" : "font-display text-2xl"}>{format(parseISO(day), "d")}</span></div>
          {workout ? <><h3 className="break-words text-sm font-bold">{workout.title}</h3><p className="mt-3 whitespace-pre-wrap break-words text-sm text-muted-foreground">{workout.instructions}</p></> : <p className="text-xs text-muted-foreground">Sin entrenamiento asignado</p>}
          {canEdit && <Button variant="ghost" size="sm" className="mt-4 h-auto w-full justify-start whitespace-normal px-0 text-primary" aria-label={`Editar entrenamiento ${day}`} onClick={() => edit(day, workout)}><Pencil className="shrink-0" />{workout ? "Editar" : "Añadir"}</Button>}
        </article>;
      })}
    </div>
    {canEdit && selectedDay && <form className="mt-6 space-y-4 border-t border-border pt-6" onSubmit={(event) => {
      event.preventDefault(); const result = workoutSchema.safeParse({ planId, day: selectedDay, title, instructions });
      if (!result.success) { setValidation(result.error.issues[0]?.message ?? "Revisa el entrenamiento"); return; }
      setValidation(""); mutation.mutate({ data: result.data });
    }}>
      <h3 className="font-bold">{format(parseISO(selectedDay), "EEEE d 'de' MMMM", { locale: es })}</h3>
      <label className="block text-sm font-semibold">Entrenamiento del día<input required maxLength={150} placeholder="Fuerza, movilidad, descanso…" value={title} onChange={(event) => setTitle(event.target.value)} className="mt-2 h-12 w-full rounded-md border border-input bg-background px-3" /></label>
      <label className="block text-sm font-semibold">Ejercicios e indicaciones<textarea rows={6} maxLength={5000} placeholder="Ejercicios, series, repeticiones, descansos…" value={instructions} onChange={(event) => setInstructions(event.target.value)} className="mt-2 w-full rounded-md border border-input bg-background p-3" /></label>
      {(validation || mutation.error) && <p role="alert" className="text-sm text-destructive">{validation || mutation.error?.message}</p>}
      <div className="flex flex-wrap gap-3"><Button type="submit" disabled={mutation.isPending}><Save />{mutation.isPending ? "Guardando…" : "Guardar entrenamiento"}</Button><Button type="button" variant="ghost" onClick={() => setSelectedDay("")}>Cancelar</Button></div>
    </form>}
  </section>;
}