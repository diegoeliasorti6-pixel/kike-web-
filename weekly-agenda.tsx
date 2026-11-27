import { useState } from "react";
import { addDays, format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WEEKDAYS, weekDays } from "@/lib/calendar";
import { APPOINTMENT_STATUS, occursOn } from "@/lib/appointment-schema";

export interface AgendaAppointment {
  id: string;
  name: string;
  surname: string;
  day: string;
  address: string;
  status: keyof typeof APPOINTMENT_STATUS;
  time?: string | null;
  weekly?: boolean;
}

export function WeeklyAgenda({ appointments, initialDay, onSelect }: {
  appointments: AgendaAppointment[];
  initialDay: string;
  onSelect: (appointment: AgendaAppointment) => void;
}) {
  const [day, setDay] = useState(initialDay);
  const days = weekDays(day);
  const first = days[0];
  const last = days[6];
  if (!first || !last) return null;
  const move = (offset: number) => setDay(format(addDays(parseISO(day), offset), "yyyy-MM-dd"));
  return <section aria-label="Agenda semanal" className="min-w-0">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div><h2 className="font-display text-3xl">Agenda</h2><p className="mt-1 text-sm text-muted-foreground">{format(parseISO(first), "d MMM", { locale: es })} — {format(parseISO(last), "d MMM yyyy", { locale: es })}</p></div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="icon" aria-label="Semana anterior" title="Semana anterior" onClick={() => move(-7)}><ChevronLeft /></Button>
        <Button variant="outline" onClick={() => setDay(initialDay)}><CalendarDays />Hoy</Button>
        <Button variant="outline" size="icon" aria-label="Semana siguiente" title="Semana siguiente" onClick={() => move(7)}><ChevronRight /></Button>
      </div>
    </div>
    <div className="grid grid-cols-1 border-t border-border md:grid-cols-7">
      {days.map((date, index) => {
        const items = appointments.filter((appointment) => occursOn(appointment, date));
        return <div key={date} className="min-w-0 border-b border-border py-4 md:min-h-72 md:border-r md:px-2 md:last:border-r-0">
          <div className="mb-4 flex items-center gap-2 md:flex-col md:items-start"><span className="text-xs font-bold text-muted-foreground">{WEEKDAYS[index]}</span><span className={date === initialDay ? "font-display text-2xl text-primary" : "font-display text-2xl"}>{format(parseISO(date), "d")}</span></div>
          <div className="space-y-2">{items.length ? items.map((appointment) => <Button key={appointment.id} variant="outline" onClick={() => onSelect(appointment)} className="h-auto w-full items-start justify-start whitespace-normal border-primary/30 bg-primary/5 px-3 py-3 text-left">
            <span className="min-w-0"><span className="block text-xs text-primary">{appointment.time || "Hora por acordar"}{appointment.weekly ? " · Semanal" : ""}</span><span className="mt-1 block break-words font-semibold">{appointment.name} {appointment.surname}</span><span className="mt-1 block break-words text-xs font-normal text-muted-foreground">{appointment.address}</span></span>
          </Button>) : <p className="text-xs text-muted-foreground">Sin citas</p>}</div>
        </div>;
      })}
    </div>
  </section>;
}