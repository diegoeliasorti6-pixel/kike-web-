import { createFileRoute, Link } from "@tanstack/react-router";
import { House, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { AccountButton } from "@/components/account-button";
import { RequestSection } from "@/components/request-section";
import { SERVICE_ZONE, WA_GENERAL, WHATSAPP_DISPLAY } from "@/lib/site";
const logoAsset = { url: "/kike-bogantes-simbolo.png" };

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kike Bogantes · Entrenador personal a domicilio en Madrid" },
      {
        name: "description",
        content:
          "Entrena con Kike Bogantes a domicilio en Madrid o con un plan semanal a distancia y chat privado. Solicita tu entrenamiento personalizado.",
      },
      { property: "og:title", content: "Kike Bogantes · Entrenador personal a domicilio" },
      {
        property: "og:description",
        content: "Tu salón es el gimnasio. Va a tu casa, lo lleva todo y hace un plan para ti.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const FEATURES: Array<[string, string, string]> = [
  ["01", "Voy a ti", "Sin desplazamientos ni cuotas de gimnasio. Entrenas donde estás cómodo."],
  [
    "02",
    "Yo lo llevo todo",
    "Gomas y equipamiento ligero: no necesitas nada. Tú solo pon las ganas.",
  ],
  ["03", "Plan a tu medida", "Fuerza, pérdida de peso, movilidad o volver a ponerte en forma."],
];

const STEPS: Array<[string, string]> = [
  ["Hablamos.", "Me cuentas tu objetivo, tu zona y tu disponibilidad."],
  ["Primera sesión.", "Valoro tu nivel y preparamos tu plan."],
  ["A entrenar.", "Sesiones de 1 hora, a tu ritmo, con seguimiento real."],
];

const FAQ: Array<[string, string]> = [
  ["¿Qué material llevas?", "Todo: gomas y equipamiento ligero. Tú no tienes que poner nada, solo las ganas."],
  ["¿Cuánto dura una sesión?", "1 hora, calentamiento y vuelta a la calma incluidos."],
  ["¿Hace falta que tenga material?", "No. Lo llevo yo todo; tú pones las ganas."],
  ["¿Puedo entrenar con mi pareja o un amigo?", "Sí, dime cuántos sois cuando hablemos y lo organizamos."],
  [`¿Qué zona cubres?`, SERVICE_ZONE + ". Si estás un poco más lejos, escríbeme y lo vemos."],
];

function Index() {
  return (
    <main className="min-h-screen bg-background text-foreground font-body">
      <Header />
      <Hero />
      <Features />
      <Services />
      <HowItWorks />
      <RequestSection />
      <Reviews />
      <Faq />
      <FinalCta />
      <footer className="px-6 py-10 text-center text-sm text-muted-foreground">
        <img src={logoAsset.url} alt="Logo de Kike Bogantes" width={374} height={374} className="mx-auto mb-6 h-20 w-20" loading="lazy" />
        © Kike Bogantes · Entrenador personal a domicilio · {SERVICE_ZONE} · WhatsApp {WHATSAPP_DISPLAY}
        <nav aria-label="Información legal" className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2"><Link to="/aviso-legal" className="underline">Aviso legal</Link><Link to="/privacidad" className="underline">Privacidad</Link><Link to="/cookies" className="underline">Cookies</Link></nav>
      </footer>
      <WhatsAppFloat />
    </main>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 md:gap-4 md:px-6">
        <a href="/" aria-label="Kike Bogantes · Inicio" className="flex min-w-0 items-center gap-2 md:gap-3">
          <img src={logoAsset.url} alt="Logo de Kike Bogantes" width={374} height={374} className="h-14 w-14 shrink-0 md:h-16 md:w-16" />
          <span className="max-w-28 text-base font-bold leading-tight md:max-w-none md:text-xl">Kike Bogantes</span>
        </a>
        <nav className="hidden items-center gap-6 text-sm font-semibold md:flex">
          <a className="hover:text-primary" href="#como-funciona">
            Cómo funciona
          </a>
          <Link className="hover:text-primary" to="/planes">Planes a distancia</Link>
          <a className="hover:text-primary" href="#preguntas">
            Preguntas
          </a>
        </nav>
        <AccountButton />
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-16 pt-12 md:pb-24 md:pt-20">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
        Entrenador personal a domicilio
      </p>
      <h1 className="mt-4 font-display text-6xl leading-[0.9] md:text-8xl">
        Tu salón es
        <br />
        el gimnasio.
      </h1>
      <p className="mt-6 max-w-xl text-lg text-muted-foreground">
        Voy a tu casa con mi material y entrenamos juntos. Tú pones las ganas, yo pongo el resto.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <a
          href={WA_GENERAL}
          className="rounded-full bg-primary px-8 py-4 font-semibold text-primary-foreground shadow-glow"
        >
          Escríbeme por WhatsApp
        </a>
        <a
          href="#reserva"
          className="rounded-full border border-border bg-card px-8 py-4 font-semibold hover:bg-accent"
        >
          Pedir cita
        </a>
      </div>
      <p className="mt-6 text-sm text-muted-foreground">
        Zona: {SERVICE_ZONE} · Sesiones de 1 hora · Material incluido
      </p>
    </section>
  );
}

function Features() {
  return (
    <section className="bg-secondary px-6 py-20 text-secondary-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-3">
        {FEATURES.map(([n, t, d]) => (
          <div key={n}>
            <span className="font-display text-5xl text-primary">{n}</span>
            <h2 className="mt-2 font-display text-3xl">{t}</h2>
            <p className="mt-3 opacity-80">{d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Services() {
  return <section className="border-b border-border px-6 py-20">
    <div className="mx-auto max-w-6xl"><h2 className="font-display text-5xl">Dos formas de entrenar</h2><div className="mt-10 grid gap-10 md:grid-cols-2">
      <div><House className="size-8 text-primary" /><h3 className="mt-4 font-display text-3xl">A domicilio</h3><p className="mt-4 max-w-md text-muted-foreground">Kike va a tu casa en Madrid y alrededores con todo el material. Una sesión a la semana, a tu medida.</p><Button className="mt-6" asChild><a href="#reserva">Pedir cita a domicilio</a></Button></div>
      <div className="border-t border-border pt-8 md:border-l md:border-t-0 md:pl-10 md:pt-0"><ClipboardList className="size-8 text-primary" /><h3 className="mt-4 font-display text-3xl">Plan a distancia</h3><p className="mt-4 max-w-md text-muted-foreground">Entrena por tu cuenta, sin visitas a casa. Kike prepara tu agenda semanal con lo que debes hacer cada día y te acompaña por chat.</p><Button className="mt-6" variant="outline" asChild><Link to="/planes">Solicitar plan a distancia</Link></Button></div>
    </div></div>
  </section>;
}

function HowItWorks() {
  return (
    <section id="como-funciona" className="mx-auto max-w-6xl px-6 py-20">
      <h2 className="font-display text-5xl">Cómo funciona</h2>
      <ol className="mt-8 space-y-6 text-lg">
        {STEPS.map(([t, d], i) => (
          <li key={t} className="flex gap-4">
            <span className="font-display text-3xl text-primary">{i + 1}</span>
            <span>
              <b className="text-primary">{t}</b> {d}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

const REVIEWS: Array<[string, string, string]> = [
  ["Laura M.", "Chamberí", "En tres meses he ganado fuerza y ya no me duele la espalda. Kike llega puntual con todo y yo solo me cambio de ropa."],
  ["Javier R.", "Pozuelo", "Llevaba años pagando un gimnasio al que no iba. Con Kike en casa no hay excusa. Muy profesional y cercano."],
  ["Carmen y Luis", "Getafe", "Entrenamos los dos juntos una vez a la semana. Las sesiones se pasan volando y se nota el cambio."],
];

function Reviews() {
  return (
    <section id="resenas" className="mx-auto max-w-6xl px-6 py-20">
      <h2 className="font-display text-5xl">Lo que dicen</h2>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {REVIEWS.map(([name, zone, text]) => (
          <figure key={name} className="rounded-3xl border border-border bg-card p-7">
            <p aria-label="5 de 5 estrellas" className="text-primary">★★★★★</p>
            <blockquote className="mt-3">“{text}”</blockquote>
            <figcaption className="mt-4 text-sm font-semibold">{name} <span className="font-normal text-muted-foreground">· {zone}</span></figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section id="preguntas" className="border-t border-border bg-muted/40 px-6 py-20">
      <div className="mx-auto max-w-3xl">
        <h2 className="font-display text-5xl">Preguntas</h2>
        <Accordion type="single" collapsible className="mt-8">
          {FAQ.map(([q, a], i) => (
            <AccordionItem key={q} value={`item-${i}`}>
              <AccordionTrigger className="text-left text-lg font-semibold">{q}</AccordionTrigger>
              <AccordionContent>{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="bg-primary px-6 py-20 text-center text-primary-foreground">
      <h2 className="font-display text-5xl md:text-7xl">¿Empezamos esta semana?</h2>
      <a
        href={WA_GENERAL}
        className="mt-8 inline-block rounded-full bg-background px-8 py-4 font-semibold text-foreground"
      >
        Escríbeme por WhatsApp
      </a>
    </section>
  );
}

function WhatsAppFloat() {
  return (
    <a
      href={WA_GENERAL}
      aria-label="Escribir a Kike Bogantes por WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground shadow-glow"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      WhatsApp
    </a>
  );
}
