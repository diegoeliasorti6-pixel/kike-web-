import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, UserPlus, UserMinus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AccountButton } from "@/components/account-button";
import { listOwners, setOwner } from "@/lib/team.functions";

export const Route = createFileRoute("/_authenticated/equipo")({
  head: () => ({ meta: [{ title: "Equipo · Kike Bogantes" }, { name: "robots", content: "noindex" }] }),
  component: Team,
});

function Team() {
  const queryClient = useQueryClient();
  const list = useServerFn(listOwners); const change = useServerFn(setOwner);
  const owners = useQuery({ queryKey: ["owners"], queryFn: () => list(), retry: false });
  const [email, setEmail] = useState(""); const [done, setDone] = useState("");
  const mutation = useMutation({ mutationFn: change, onSuccess: (_r, vars) => { setDone(vars.data.enable ? `${vars.data.email} ya es propietario.` : `${vars.data.email} ya no es propietario.`); setEmail(""); void queryClient.invalidateQueries({ queryKey: ["owners"] }); } });
  function submit(event: FormEvent) { event.preventDefault(); setDone(""); mutation.mutate({ data: { email, enable: true } }); }
  return <main className="min-h-screen bg-background font-body text-foreground">
    <header className="border-b border-border"><div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-4"><Link to="/" className="font-display text-2xl">KIKE<span className="text-primary">.</span></Link><AccountButton /></div></header>
    <div className="mx-auto max-w-3xl px-5 py-8 md:py-12">
      <Button variant="ghost" asChild><Link to="/agenda"><ArrowLeft />Agenda</Link></Button>
      <p className="mt-4 text-xs font-semibold uppercase text-primary">PROPIETARIOS</p>
      <h1 className="mt-2 font-display text-4xl md:text-5xl">Equipo</h1>
      <p className="mt-3 max-w-xl text-sm text-muted-foreground">Un propietario ve todas las citas, planes y chats, y los gestiona. Para añadir a Kike, pídele que se registre en la web con su correo y confirme el enlace; después escribe aquí ese mismo correo.</p>
      <form onSubmit={submit} className="mt-8 flex flex-wrap items-end gap-3 border-b border-border pb-8">
        <label className="block min-w-0 flex-1 text-sm font-semibold basis-64">Correo de la cuenta<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" className="mt-2 h-12 w-full min-w-0 rounded-md border border-input bg-background px-3"/></label>
        <Button type="submit" size="lg" disabled={mutation.isPending}><UserPlus />{mutation.isPending ? "Guardando…" : "Hacer propietario"}</Button>
      </form>
      {mutation.error && <p role="alert" className="mt-4 text-sm text-destructive">{mutation.error.message}</p>}
      {done && <p role="status" className="mt-4 text-sm text-primary">{done}</p>}
      <h2 className="mt-10 font-display text-3xl">Propietarios actuales</h2>
      {owners.error && <p role="alert" className="mt-4 text-destructive">{owners.error.message}</p>}
      <ul className="mt-4 divide-y divide-border">
        {owners.data?.map((owner) => <li key={owner.user_id} className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="min-w-0"><p className="break-words font-bold">{owner.name || "Sin nombre"}</p><p className="break-all text-sm text-muted-foreground">{owner.email}</p></div>
          <Button variant="outline" size="sm" disabled={mutation.isPending} onClick={() => { setDone(""); mutation.mutate({ data: { email: owner.email, enable: false } }); }}><UserMinus />Quitar acceso</Button>
        </li>)}
      </ul>
    </div>
  </main>;
}
