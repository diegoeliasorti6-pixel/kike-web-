import { Link } from "@tanstack/react-router";
import { CalendarDays, ClipboardList, Clock, Star, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";

export type ServiceId = "agenda" | "planes" | "progreso" | "resenas" | "disponibilidad";

export function ServiceNav({ active, isOwner }: { active: ServiceId; isOwner: boolean }) {
  const { t } = useLang();
  const items = [
    { id: "agenda", to: "/agenda", Icon: CalendarDays, label: t("Citas a domicilio", "Home sessions") },
    { id: "planes", to: "/planes", Icon: ClipboardList, label: t("Planes a distancia", "Remote plans") },
    { id: "progreso", to: "/progreso", Icon: TrendingUp, label: t("Progreso", "Progress") },
    { id: "resenas", to: "/resenas", Icon: Star, label: t("Reseñas", "Reviews") },
    ...(isOwner ? [{ id: "disponibilidad", to: "/disponibilidad", Icon: Clock, label: t("Disponibilidad", "Availability") }] : []),
  ] as const;
  return <nav aria-label={t("Servicios de mi cuenta", "My account services")} className="my-6 flex flex-wrap gap-2 border-b border-border pb-4">
    {items.map(({ id, to, Icon, label }) => <Button key={id} variant={active === id ? "secondary" : "ghost"} asChild><Link to={to}><Icon />{label}</Link></Button>)}
  </nav>;
}
