import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/lib/i18n";

/** Solo muestra reseñas reales aprobadas por Kike. Mientras no haya ninguna, la sección no aparece. */
export function PublicReviews() {
  const { t } = useLang();
  const reviews = useQuery({
    queryKey: ["public-reviews"],
    queryFn: async () => {
      const { data, error } = await supabase.from("reviews").select("id,author_name,rating,body").eq("status", "approved").order("created_at", { ascending: false }).limit(9);
      if (error) throw error;
      return data;
    },
    retry: false,
  });
  if (!reviews.data || reviews.data.length === 0) return null;
  return <section id="resenas" className="mx-auto max-w-6xl px-6 py-20">
    <h2 className="font-display text-5xl">{t("Lo que dicen", "What clients say")}</h2>
    <div className="mt-10 grid gap-6 md:grid-cols-3">
      {reviews.data.map((review) => <figure key={review.id} className="rounded-3xl border border-border bg-card p-7">
        <p aria-label={t(`${review.rating} de 5 estrellas`, `${review.rating} out of 5 stars`)} className="text-primary">{"★".repeat(review.rating)}<span className="text-muted-foreground">{"★".repeat(5 - review.rating)}</span></p>
        <blockquote className="mt-3 whitespace-pre-wrap break-words">“{review.body}”</blockquote>
        <figcaption className="mt-4 text-sm font-semibold">{review.author_name}</figcaption>
      </figure>)}
    </div>
    <p className="mt-8 text-sm text-muted-foreground">{t("¿Entrenas con Kike? ", "Do you train with Kike? ")}<Link to="/resenas" className="underline">{t("Deja tu reseña", "Leave your review")}</Link></p>
  </section>;
}
