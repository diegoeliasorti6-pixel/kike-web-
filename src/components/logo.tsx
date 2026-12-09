import { useLang } from "@/lib/i18n";

/** Símbolo de Kike: blanco sobre negro de noche, negro sobre blanco de día (se elige con CSS, sin parpadeo). */
export function Logo({ className = "" }: { className?: string }) {
  const { t } = useLang();
  const alt = t("Logo de Kike Bogantes", "Kike Bogantes logo");
  return <>
    <img src="/kike-bogantes-simbolo.png" alt={alt} width={374} height={374} className={`logo-night ${className}`} />
    <img src="/kike-bogantes-simbolo-dia.png" alt={alt} width={374} height={374} className={`logo-day ${className}`} />
  </>;
}
