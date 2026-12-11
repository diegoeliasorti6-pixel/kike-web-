import { createFileRoute, Link } from "@tanstack/react-router";
import { House, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { AccountButton } from "@/components/account-button";
import { Logo } from "@/components/logo";
import { PublicReviews } from "@/components/public-reviews";
import { RequestSection } from "@/components/request-section";
import { useLang } from "@/lib/i18n";
import { ABOUT_FACTS } from "@/lib/about";
import { SERVICE_ZONE, WA_GENERAL, WHATSAPP_DISPLAY } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kike Bogantes · Entrenador personal a domicilio en Madrid" },
      {
        name: "description",
        content:
          "Entrena con Kike Bogantes a domicilio en Madrid o con un plan semanal a distancia y chat privado. Solicita tu entrenamiento personalizado. Personal trainer at home in Madrid.",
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

function useZone() {
  const { lang } = useLang();
  return lang === "en" ? "Madrid and surroundings" : SERVICE_ZONE;
}

function Index() {
  const { t } = useLang();
  const zone = useZone();
  return (
    <main className="min-h-screen bg-background text-foreground font-body">
      <Header />
      <Hero />
      <Features />
      <About />
      <Services />
      <HowItWorks />
      <RequestSection />
      <PublicReviews />
      <Faq />
      <FinalCta />
      <footer className="px-6 py-10 text-center text-sm text-muted-foreground">
        <Logo className="mx-auto mb-6 h-20 w-20" />
        <nav aria-label={t("Información legal", "Legal information")} className="mb-4 flex flex-wrap justify-center gap-x-5 gap-y-2"><Link to="/aviso-legal" className="underline">{t("Aviso legal", "Legal notice")}</Link><Link to="/privacidad" className="underline">{t("Privacidad", "Privacy")}</Link><Link to="/cookies" className="underline">Cookies</Link></nav>
        © Kike Bogantes · {t("Entrenador personal a domicilio", "Personal trainer at home")} · {zone} · WhatsApp {WHATSAPP_DISPLAY}
      </footer>
      <WhatsAppFloat />
    </main>
  );
}

function Header() {
  const { t } = useLang();
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 md:gap-4 md:px-6">
        <a href="/" aria-label={t("Kike Bogantes · Inicio", "Kike Bogantes · Home")} className="flex min-w-0 items-center gap-2 md:gap-3">
          <Logo className="h-14 w-14 shrink-0 md:h-16 md:w-16" />
          <span className="max-w-28 text-base font-bold leading-tight md:max-w-none md:text-xl">Kike Bogantes</span>
        </a>
        <nav className="hidden items-center gap-6 text-sm font-semibold md:flex">
          <a className="hover:text-primary" href="#como-funciona">
            {t("Cómo funciona", "How it works")}
          </a>
          <Link className="hover:text-primary" to="/planes">{t("Planes a distancia", "Remote plans")}</Link>
          <a className="hover:text-primary" href="#preguntas">
            {t("Preguntas", "FAQ")}
          </a>
        </nav>
        <AccountButton />
      </div>
    </header>
  );
}

function Hero() {
  const { t } = useLang();
  const zone = useZone();
  return (
    <section className="mx-auto max-w-6xl px-6 pb-16 pt-12 md:pb-24 md:pt-20">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
        {t("Entrenador personal a domicilio", "Personal trainer at your home")}
      </p>
      <h1 className="mt-4 font-display text-6xl leading-[0.9] md:text-8xl">
        {t("Tu salón es", "Your living room is")}
        <br />
        {t("el gimnasio.", "the gym.")}
      </h1>
      <p className="mt-6 max-w-xl text-lg text-muted-foreground">
        {t("Voy a tu casa con mi material y entrenamos juntos. Tú pones las ganas, yo pongo el resto.", "I come to your home with my equipment and we train together. You bring the motivation, I bring the rest.")}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <a
          href={WA_GENERAL}
          className="rounded-full bg-primary px-8 py-4 font-semibold text-primary-foreground shadow-glow"
        >
          {t("Escríbeme por WhatsApp", "Message me on WhatsApp")}
        </a>
        <a
          href="#reserva"
          className="rounded-full border border-border bg-card px-8 py-4 font-semibold hover:bg-accent"
        >
          {t("Pedir cita", "Book a session")}
        </a>
      </div>
      <p className="mt-6 text-sm text-muted-foreground">
        {t("Zona", "Area")}: {zone} · {t("Sesiones de 1 hora · Material incluido", "1-hour sessions · Equipment included")}
      </p>
    </section>
  );
}

function Features() {
  const { t } = useLang();
  const features: Array<[string, string, string]> = [
    ["01", t("Voy a ti", "I come to you"), t("Sin desplazamientos ni cuotas de gimnasio. Entrenas donde estás cómodo.", "No commuting or gym fees. You train where you feel comfortable.")],
    ["02", t("Yo lo llevo todo", "I bring everything"), t("Gomas y equipamiento ligero: no necesitas nada. Tú solo pon las ganas.", "Bands and light equipment: you need nothing. Just bring the motivation.")],
    ["03", t("Plan a tu medida", "A plan made for you"), t("Fuerza, pérdida de peso, movilidad o volver a ponerte en forma.", "Strength, weight loss, mobility or getting back in shape.")],
  ];
  return (
    <section className="bg-secondary px-6 py-20 text-secondary-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-3">
        {features.map(([n, title, description]) => (
          <div key={n}>
            <span className="font-display text-5xl text-primary">{n}</span>
            <h2 className="mt-2 font-display text-3xl">{title}</h2>
            <p className="mt-3 opacity-80">{description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function About() {
  const { t, lang } = useLang();
  return (
    <section id="sobre-mi" className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-20 md:grid-cols-[minmax(0,320px)_1fr] md:gap-16">
      <img src="/kike.jpg" alt={t("Kike Bogantes, entrenador personal", "Kike Bogantes, personal trainer")} width={900} height={900} loading="lazy" className="aspect-square w-full max-w-xs rounded-2xl object-cover shadow-glow md:max-w-none" />
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">{t("Sobre mí", "About me")}</p>
        <h2 className="mt-3 font-display text-5xl">{t("Hola, soy Kike", "Hi, I'm Kike")}</h2>
        <p className="mt-5 max-w-xl text-lg text-muted-foreground">{t("Soy entrenador personal y trabajo a domicilio en Madrid y alrededores. Voy a tu casa con todo el material, así que no necesitas gimnasio ni desplazarte: solo tener ganas de empezar.", "I'm a personal trainer working at clients' homes in Madrid and surroundings. I bring all the equipment, so you don't need a gym or any commute: just the will to start.")}</p>
        <p className="mt-4 max-w-xl text-lg text-muted-foreground">{t("Cada plan se hace a tu medida, ya sea para ganar fuerza, perder peso, mover mejor el cuerpo o volver a ponerte en forma. Sesiones de una hora, a tu ritmo y con seguimiento real.", "Every plan is tailored to you, whether you want to get stronger, lose weight, move better or get back in shape. One-hour sessions at your pace, with real follow-up.")}</p>
        {ABOUT_FACTS.length > 0 && <ul className="mt-6 grid gap-2 text-sm font-semibold sm:grid-cols-2">{ABOUT_FACTS.map((fact) => <li key={fact.es} className="rounded-md border border-border px-4 py-3">{lang === "en" ? fact.en : fact.es}</li>)}</ul>}
        <a href="#reserva" className="mt-8 inline-block rounded-full bg-primary px-8 py-4 font-semibold text-primary-foreground shadow-glow">{t("Pedir cita", "Book a session")}</a>
      </div>
    </section>
  );
}

function Services() {
  const { t } = useLang();
  return <section className="border-b border-border px-6 py-20">
    <div className="mx-auto max-w-6xl"><h2 className="font-display text-5xl">{t("Dos formas de entrenar", "Two ways to train")}</h2><div className="mt-10 grid gap-10 md:grid-cols-2">
      <div><House className="size-8 text-primary" /><h3 className="mt-4 font-display text-3xl">{t("A domicilio", "At your home")}</h3><p className="mt-4 max-w-md text-muted-foreground">{t("Kike va a tu casa en Madrid y alrededores con todo el material. Una sesión a la semana, a tu medida.", "Kike comes to your home in Madrid and surroundings with all the equipment. One session a week, tailored to you.")}</p><Button className="mt-6" asChild><a href="#reserva">{t("Pedir cita a domicilio", "Book a home session")}</a></Button></div>
      <div className="border-t border-border pt-8 md:border-l md:border-t-0 md:pl-10 md:pt-0"><ClipboardList className="size-8 text-primary" /><h3 className="mt-4 font-display text-3xl">{t("Plan a distancia", "Remote plan")}</h3><p className="mt-4 max-w-md text-muted-foreground">{t("Entrena por tu cuenta, sin visitas a casa. Kike prepara tu agenda semanal con lo que debes hacer cada día y te acompaña por chat.", "Train on your own, no home visits. Kike prepares your weekly schedule with what to do each day and supports you by chat.")}</p><Button className="mt-6" variant="outline" asChild><Link to="/planes">{t("Solicitar plan a distancia", "Request a remote plan")}</Link></Button></div>
    </div></div>
  </section>;
}

function HowItWorks() {
  const { t } = useLang();
  const steps: Array<[string, string]> = [
    [t("Hablamos.", "We talk."), t("Me cuentas tu objetivo, tu zona y tu disponibilidad.", "Tell me your goal, your area and your availability.")],
    [t("Primera sesión.", "First session."), t("Valoro tu nivel y preparamos tu plan.", "I assess your level and we prepare your plan.")],
    [t("A entrenar.", "Let's train."), t("Sesiones de 1 hora, a tu ritmo, con seguimiento real.", "1-hour sessions at your pace, with real follow-up.")],
  ];
  return (
    <section id="como-funciona" className="mx-auto max-w-6xl px-6 py-20">
      <h2 className="font-display text-5xl">{t("Cómo funciona", "How it works")}</h2>
      <ol className="mt-8 space-y-6 text-lg">
        {steps.map(([title, description], i) => (
          <li key={title} className="flex gap-4">
            <span className="font-display text-3xl text-primary">{i + 1}</span>
            <span>
              <b className="text-primary">{title}</b> {description}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Faq() {
  const { t } = useLang();
  const zone = useZone();
  const faq: Array<[string, string]> = [
    [t("¿Qué material llevas?", "What equipment do you bring?"), t("Todo: gomas y equipamiento ligero. Tú no tienes que poner nada, solo las ganas.", "Everything: bands and light equipment. You don't need to provide anything, just the motivation.")],
    [t("¿Cuánto dura una sesión?", "How long is a session?"), t("1 hora, calentamiento y vuelta a la calma incluidos.", "1 hour, warm-up and cool-down included.")],
    [t("¿Hace falta que tenga material?", "Do I need my own equipment?"), t("No. Lo llevo yo todo; tú pones las ganas.", "No. I bring everything; you bring the motivation.")],
    [t("¿Puedo entrenar con mi pareja o un amigo?", "Can I train with my partner or a friend?"), t("Sí, dime cuántos sois cuando hablemos y lo organizamos.", "Yes, tell me how many you are when we talk and we'll sort it out.")],
    [t("¿Qué zona cubres?", "What area do you cover?"), zone + t(". Si estás un poco más lejos, escríbeme y lo vemos.", ". If you're a bit further away, write to me and we'll see.")],
  ];
  return (
    <section id="preguntas" className="border-t border-border bg-muted/40 px-6 py-20">
      <div className="mx-auto max-w-3xl">
        <h2 className="font-display text-5xl">{t("Preguntas", "Questions")}</h2>
        <Accordion type="single" collapsible className="mt-8">
          {faq.map(([q, a], i) => (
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
  const { t } = useLang();
  return (
    <section className="bg-primary px-6 py-20 text-center text-primary-foreground">
      <h2 className="font-display text-5xl md:text-7xl">{t("¿Empezamos esta semana?", "Shall we start this week?")}</h2>
      <a
        href={WA_GENERAL}
        className="mt-8 inline-block rounded-full bg-background px-8 py-4 font-semibold text-foreground"
      >
        {t("Escríbeme por WhatsApp", "Message me on WhatsApp")}
      </a>
    </section>
  );
}

function WhatsAppFloat() {
  const { t } = useLang();
  return (
    <a
      href={WA_GENERAL}
      aria-label={t("Escribir a Kike Bogantes por WhatsApp", "Message Kike Bogantes on WhatsApp")}
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground shadow-glow"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      WhatsApp
    </a>
  );
}
