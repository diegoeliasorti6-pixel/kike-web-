import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useLang } from "@/lib/i18n";

export type Theme = "night" | "day";

/** Se ejecuta en <head> antes de pintar, para que no haya parpadeo. Por defecto: noche. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");document.documentElement.dataset.theme=t==="day"?"day":"night"}catch(e){document.documentElement.dataset.theme="night"}`;

export function ThemeSwitch() {
  const { t } = useLang();
  const [theme, setTheme] = useState<Theme>("night");
  useEffect(() => { setTheme(document.documentElement.dataset["theme"] === "day" ? "day" : "night"); }, []);
  function choose(next: Theme) {
    setTheme(next);
    document.documentElement.dataset["theme"] = next;
    try { localStorage.setItem("theme", next); } catch { /* sin almacenamiento: solo dura esta visita */ }
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "day" ? "#fafafa" : "#000000");
  }
  const day = theme === "day";
  const label = day ? t("Cambiar a versión de noche", "Switch to night version") : t("Cambiar a versión de día", "Switch to day version");
  return <button type="button" onClick={() => choose(day ? "night" : "day")} aria-label={label} title={label} className="inline-flex size-9 items-center justify-center rounded-md border border-border text-foreground hover:bg-accent">
    {day ? <Moon className="size-4" /> : <Sun className="size-4" />}
  </button>;
}
