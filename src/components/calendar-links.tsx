import { CalendarPlus, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildIcs, googleCalendarUrl } from "@/lib/ics";
import { useLang } from "@/lib/i18n";
import type { Tables } from "@/integrations/supabase/types";

/** Para citas aceptadas: descarga un .ics (Apple, Outlook, Google) o abre Google Calendar con la cita ya rellena. */
export function CalendarLinks({ appointment }: { appointment: Tables<"appointments"> }) {
  const { t } = useLang();
  if (appointment.status !== "accepted" || !appointment.starts_at || !appointment.ends_at) return null;
  const event = { id: appointment.id, address: appointment.address, starts_at: appointment.starts_at, ends_at: appointment.ends_at, weekly: appointment.weekly };
  function download() {
    const url = URL.createObjectURL(new Blob([buildIcs(event)], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "cita-kike-bogantes.ics";
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }
  return <div className="mt-4 flex flex-wrap gap-2">
    <Button size="sm" variant="outline" onClick={download}><CalendarPlus />{t("Añadir a mi calendario (.ics)", "Add to my calendar (.ics)")}</Button>
    <Button size="sm" variant="outline" asChild><a href={googleCalendarUrl(event)} target="_blank" rel="noreferrer"><ExternalLink />Google Calendar</a></Button>
  </div>;
}
