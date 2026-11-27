import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CalendarDays, ClipboardList, Check, X, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AccountButton } from "@/components/account-button";
import { TrainingPlanRequest } from "@/components/training-plan-request";
import { TrainingPlanChat } from "@/components/training-plan-chat";
import { TrainingWeek } from "@/components/training-week";
import { getTrainingPlans, requestTrainingPlan, reviewTrainingPlan } from "@/lib/training-plans.functions";
import { PLAN_STATUS, mayEditWorkout, mayReviewPlan } from "@/lib/training-plan-schema";
const logoAsset = { url: "/kike-bogantes-simbolo.png" };

const plansOptions = queryOptions({ queryKey: ["training-plans"], queryFn: () => getTrainingPlans(), refetchInterval: 10000 });
export const Route = createFileRoute("/_authenticated/planes")({
  loader: ({ context }) => context.queryClient.ensureQueryData(plansOptions),
  head: () => ({ meta: [
    { title: "Planes de entrenamiento · Kike Bogantes" },
    { name: "description", content: "Tu plan semanal de entrenamiento a distancia y chat privado con Kike Bogantes." },
    { property: "og:title", content: "Planes de entrenamiento · Kike Bogantes" },
    { property: "og:description", content: "Entrenamientos personalizados para cada día de la semana y seguimiento con Kike Bogantes." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  component: Plans,
});

function Plans() {
  const { data } = useSuspenseQuery(plansOptions);
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState("");
  const [newRequest, setNewRequest] = useState(false);
  const request = useServerFn(requestTrainingPlan);
  const review = useServerFn(reviewTrainingPlan);
  const create = useMutation({ mutationFn: request, onSuccess: async (id) => { await queryClient.invalidateQueries({ queryKey: ["training-plans"] }); setSelected(id); setNewRequest(false); } });
  const change = useMutation({ mutationFn: review, onSuccess: () => queryClient.invalidateQueries({ queryKey: ["training-plans"] }) });
  const live = data.plans.find((plan) => plan.status === "active" || plan.status === "pending");
  const plan = data.plans.find((item) => item.id === selected) ?? live ?? data.plans[0];
  const status = plan && (plan.status === "active" || plan.status === "pending" || plan.status === "rejected") ? PLAN_STATUS[plan.status] : "";
  const showForm = !data.isOwner && !live && (newRequest || data.plans.length === 0);
  return <main className="min-h-screen bg-background font-body text-foreground">
    <header className="border-b border-border"><div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 md:px-5"><Link to="/" aria-label="Kike Bogantes · Inicio" className="flex min-w-0 items-center gap-2"><img src={logoAsset.url} alt="Logo de Kike Bogantes" width={374} height={374} className="size-12 shrink-0" /><span className="max-w-28 text-base font-bold leading-tight md:max-w-none md:text-xl">Kike Bogantes</span></Link><AccountButton /></div></header>
    <div className="mx-auto max-w-7xl px-5 py-8 md:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase text-primary">ENTRENAMIENTO A DISTANCIA</p><h1 className="mt-2 font-display text-4xl md:text-5xl">{data.isOwner ? "Planes de mis clientes" : "Mi plan de entrenamiento"}</h1></div>{!data.isOwner && !live && !showForm && <Button onClick={() => setNewRequest(true)}><Plus />Solicitar un plan</Button>}</div>
      <nav aria-label="Servicios de mi cuenta" className="my-8 flex flex-wrap gap-2 border-b border-border pb-4"><Button variant="ghost" asChild><Link to="/agenda"><CalendarDays />Citas a domicilio</Link></Button><Button variant="secondary" asChild><Link to="/planes"><ClipboardList />Planes a distancia</Link></Button></nav>
      {showForm && <section className="mb-8 border-b border-border pb-8"><h2 className="mb-3 font-display text-3xl">Solicitar un plan a distancia</h2><p className="mb-6 max-w-xl text-sm text-muted-foreground">Entrena por tu cuenta con un plan personalizado. Kike revisará tu solicitud antes de preparar tus entrenamientos.</p><TrainingPlanRequest name={data.profile?.name ?? ""} surname={data.profile?.surname ?? ""} pending={create.isPending} {...(create.error ? { error: create.error.message } : {})} onSubmit={(input) => create.mutate({ data: input })} /></section>}
      {data.plans.length === 0 && data.isOwner && <p className="py-12 text-muted-foreground">Todavía no hay solicitudes de planes a distancia.</p>}
      {plan && <div className={data.isOwner ? "grid min-w-0 gap-8 xl:grid-cols-[220px_minmax(0,1fr)]" : "min-w-0"}>
        {data.isOwner && <aside aria-label="Clientes de planes" className="min-w-0"><h2 className="mb-4 text-sm font-bold">CLIENTES · {data.plans.length}</h2><div className="space-y-2">{data.plans.map((item) => <Button key={item.id} variant={item.id === plan.id ? "secondary" : "ghost"} className="h-auto w-full justify-start whitespace-normal p-3 text-left" onClick={() => { setSelected(item.id); change.reset(); }}><span className="min-w-0"><span className="block break-words font-bold">{item.name} {item.surname}</span><span className="mt-1 block text-xs font-normal">{item.status === "pending" ? "Pendiente" : item.status === "active" ? "Activo" : "Rechazado"}</span></span></Button>)}</div></aside>}
        <div className="min-w-0">
          <section className="mb-8 border-b border-border pb-6"><div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="font-display text-3xl">{plan.name} {plan.surname}</h2><p role="status" className="mt-2 text-sm font-semibold text-primary">{status}</p></div>{mayReviewPlan(data.isOwner, plan.status) && <div className="flex flex-wrap gap-2"><Button disabled={change.isPending} onClick={() => change.mutate({ data: { id: plan.id, status: "active" } })}><Check />Aceptar plan</Button><Button variant="outline" disabled={change.isPending} onClick={() => change.mutate({ data: { id: plan.id, status: "rejected" } })}><X />Rechazar plan</Button></div>}</div>
            <dl className="mt-5 grid gap-4 text-sm md:grid-cols-2"><div><dt className="font-bold">Objetivo</dt><dd className="mt-1 whitespace-pre-wrap break-words text-muted-foreground">{plan.goal}</dd></div><div><dt className="font-bold">Material disponible</dt><dd className="mt-1 whitespace-pre-wrap break-words text-muted-foreground">{plan.equipment || "No indicado"}</dd></div></dl>
            {change.error && <p role="alert" className="mt-4 text-sm text-destructive">{change.error.message}</p>}
          </section>
          <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
            {plan.status === "active" ? <TrainingWeek key={plan.id} planId={plan.id} canEdit={mayEditWorkout(data.isOwner, plan.status)} /> : <section className="py-6"><ClipboardList className="size-8 text-primary" /><h2 className="mt-4 font-display text-3xl">{plan.status === "pending" ? "Solicitud enviada" : "Solicitud rechazada"}</h2><p className="mt-3 text-sm text-muted-foreground">{plan.status === "pending" ? "El plan semanal estará disponible cuando Kike acepte la solicitud y asigne los entrenamientos." : "Puedes hablar con Kike en el chat o enviar una nueva solicitud."}</p></section>}
            <TrainingPlanChat key={plan.id} planId={plan.id} userId={data.userId} other={data.isOwner ? plan.name : "Kike Bogantes"} />
          </div>
        </div>
      </div>}
    </div>
  </main>;
}