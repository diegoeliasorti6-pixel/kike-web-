import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "es" | "en";
const LangContext = createContext<{ lang: Lang; setLang: (lang: Lang) => void }>({ lang: "es", setLang: () => {} });

/** El primer render es siempre en español (igual que el servidor); después se aplica el idioma guardado o el del navegador. */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("es");
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("lang");
      if (saved === "es" || saved === "en") { setLangState(saved); return; }
    } catch { /* sin almacenamiento: se usa el idioma del navegador */ }
    if (window.navigator.language.toLowerCase().startsWith("en")) setLangState("en");
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = (next: Lang) => {
    setLangState(next);
    try { window.localStorage.setItem("lang", next); } catch { /* ignorar */ }
  };
  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}

/** t("texto en español", "text in English") devuelve el que toque según el idioma elegido. */
export function useLang() {
  const { lang, setLang } = useContext(LangContext);
  const t = (es: string, en: string) => (lang === "en" ? en : es);
  return { lang, setLang, t };
}

export function LangSwitch() {
  const { lang, setLang } = useLang();
  const base = "rounded px-2 py-1 text-xs font-bold";
  return <div role="group" aria-label="Idioma / Language" className="flex items-center gap-1 rounded-md border border-border p-0.5">
    <button type="button" aria-pressed={lang === "es"} onClick={() => setLang("es")} className={`${base} ${lang === "es" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>ES</button>
    <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")} className={`${base} ${lang === "en" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>EN</button>
  </div>;
}
