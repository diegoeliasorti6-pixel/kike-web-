import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";

/** Datos del titular. Rellénalos con los datos reales del negocio antes de publicar. */
export const OWNER = {
  name: "[NOMBRE Y APELLIDOS O RAZÓN SOCIAL]",
  taxId: "[NIF/CIF]",
  address: "[DIRECCIÓN POSTAL]",
  email: "[CORREO DE CONTACTO]",
  site: "[DIRECCIÓN DE LA WEB]",
};

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <main className="min-h-screen bg-background px-6 py-8 font-body text-foreground">
      <Link to="/" className="font-display text-3xl">KIKE<span className="text-primary">.</span></Link>
      <article className="mx-auto max-w-3xl py-10 [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-2xl [&_li]:mt-1 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6 text-sm leading-relaxed text-foreground/90">
        <h1 className="font-display text-4xl text-foreground">{title}</h1>
        <p className="text-muted-foreground">Última actualización: {updated}</p>
        {children}
      </article>
    </main>
  );
}
