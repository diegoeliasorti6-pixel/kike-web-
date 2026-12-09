import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AccountButton } from "@/components/account-button";
import { ServiceNav } from "@/components/service-nav";
import { getReviewsPanel, submitReview, moderateReview } from "@/lib/reviews.functions";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/resenas")({
  head: () => ({ meta: [{ title: "Reseñas · Kike Bogantes" }, { name: "robots", content: "noindex" }] }),
  component: Reviews,
});

function Stars({ value, onChange }: { value: number; onChange?: (value: number) => void }) {
  const { t } = useLang();
  return <div role={onChange ? "radiogroup" : "img"} aria-label={t(`${value} de 5 estrellas`, `${value} out of 5 stars`)} className="flex gap-1 text-2xl text-primary">
    {[1, 2, 3, 4, 5].map((star) => onChange
      ? <button key={star} type="button" role="radio" aria-checked={value === star} aria-label={t(`${star} estrellas`, `${star} stars`)} onClick={() => onChange(star)} className="leading-none">{star <= value ? "★" : "☆"}</button>
      : <span key={star} aria-hidden="true">{star <= value ? "★" : "☆"}</span>)}
  </div>;
}

function Reviews() {
  const { t } = useLang();
  const queryClient = useQueryClient();
  const load = useServerFn(getReviewsPanel); const send = useServerFn(submitReview); const moderate = useServerFn(moderateReview);
  const panel = useQuery({ queryKey: ["reviews-panel"], queryFn: () => load(), retry: false });
  const refresh = () => { void queryClient.invalidateQueries({ queryKey: ["reviews-panel"] }); void queryClient.invalidateQueries({ queryKey: ["public-reviews"] }); };
  const sending = useMutation({ mutationFn: send, onSuccess: () => { setConsent(false); refresh(); } });
  const moderating = useMutation({ mutationFn: moderate, onSuccess: refresh });
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");
  const [consent, setConsent] = useState(false);
  const isOwner = panel.data?.isOwner === true;
  const mine = panel.data?.mine ?? null;
  const statusText = { pending: t("Pendiente de aprobación", "Waiting for approval"), approved: t("Publicada en la web", "Published on the website"), rejected: t("No publicada", "Not published") } as const;
  function submit(event: FormEvent) { event.preventDefault(); sending.mutate({ data: { rating, body } }); }
  return <main className="min-h-screen bg-background font-body text-foreground">
    <header className="border-b border-border"><div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-4"><Link to="/" className="font-display text-2xl">KIKE<span className="text-primary">.</span></Link><AccountButton /></div></header>
    <div className="mx-auto max-w-3xl px-5 py-8 md:py-12">
      <p className="text-xs font-semibold uppercase text-primary">{t("OPINIONES REALES", "REAL REVIEWS")}</p>
      <h1 className="mt-2 font-display text-4xl md:text-5xl">{isOwner ? t("Moderar reseñas", "Moderate reviews") : t("Tu reseña", "Your review")}</h1>
      <ServiceNav active="resenas" isOwner={isOwner} />
      {panel.error && <p role="alert" className="text-destructive">{panel.error.message}</p>}
      {panel.isLoading && <p className="text-muted-foreground">{t("Cargando…", "Loading…")}</p>}
      {panel.data && !isOwner && <>
        <p className="max-w-xl text-sm text-muted-foreground">{t("Solo pueden opinar quienes han entrenado con Kike. Tu reseña se publica en la portada cuando Kike la aprueba, con tu nombre y la inicial de tu apellido.", "Only people who have trained with Kike can leave a review. It appears on the home page once Kike approves it, with your first name and the initial of your last name.")}</p>
        {mine && <div className="mt-6 rounded-md border border-border p-4"><p className="text-sm font-semibold">{t("Tu última reseña", "Your latest review")} · <span className="text-primary">{statusText[mine.status as keyof typeof statusText] ?? mine.status}</span></p><div className="mt-2"><Stars value={mine.rating} /></div><p className="mt-2 whitespace-pre-wrap break-words text-sm">{mine.body}</p></div>}
        <form onSubmit={submit} className="mt-8 space-y-4">
          <h2 className="font-display text-3xl">{mine ? t("Cambiar mi reseña", "Edit my review") : t("Escribir una reseña", "Write a review")}</h2>
          <Stars value={rating} onChange={setRating} />
          <label className="block text-sm font-semibold">{t("Tu opinión", "Your review")}<textarea required minLength={10} maxLength={800} value={body} onChange={(event) => setBody(event.target.value)} className="mt-2 min-h-32 w-full rounded-md border border-input bg-background p-3" /></label>
          <label className="flex items-start gap-3 text-sm"><input type="checkbox" required checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 size-5 accent-primary" /><span>{t("Autorizo que se publique mi reseña en la web con mi nombre y la inicial de mi apellido.", "I allow my review to be published on the website with my first name and the initial of my last name.")}</span></label>
          {sending.error && <p role="alert" className="text-sm text-destructive">{sending.error.message}</p>}
          {sending.isSuccess && <p role="status" className="text-sm text-primary">{t("Gracias. Kike la revisará antes de publicarla.", "Thank you. Kike will review it before publishing.")}</p>}
          <Button type="submit" size="lg" disabled={sending.isPending || !consent}>{sending.isPending ? t("Enviando…", "Sending…") : t("Enviar reseña", "Send review")}</Button>
        </form>
      </>}
      {panel.data && isOwner && <>
        {moderating.error && <p role="alert" className="mb-4 text-sm text-destructive">{moderating.error.message}</p>}
        <ul className="divide-y divide-border">
          {panel.data.all.length === 0 && <li className="py-6 text-sm text-muted-foreground">{t("Todavía no hay reseñas.", "No reviews yet.")}</li>}
          {panel.data.all.map((review) => <li key={review.id} className="py-5">
            <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-semibold">{review.author_name}</p><Stars value={review.rating} /></div><p className="text-sm font-semibold text-primary">{statusText[review.status as keyof typeof statusText] ?? review.status}</p></div>
            <p className="mt-3 whitespace-pre-wrap break-words text-sm">{review.body}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {review.status !== "approved" && <Button size="sm" disabled={moderating.isPending} onClick={() => moderating.mutate({ data: { id: review.id, status: "approved" } })}><Check />{t("Publicar", "Publish")}</Button>}
              {review.status !== "rejected" && <Button size="sm" variant="outline" disabled={moderating.isPending} onClick={() => moderating.mutate({ data: { id: review.id, status: "rejected" } })}><X />{t("No publicar", "Don't publish")}</Button>}
            </div>
          </li>)}
        </ul>
      </>}
    </div>
  </main>;
}
