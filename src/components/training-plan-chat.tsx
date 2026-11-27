import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MessageCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getTrainingMessages, sendTrainingMessage } from "@/lib/training-plans.functions";
import { planMessageSchema } from "@/lib/training-plan-schema";

export function TrainingPlanChat({ planId, userId, other }: { planId: string; userId: string; other: string }) {
  const fetch = useServerFn(getTrainingMessages);
  const send = useServerFn(sendTrainingMessage);
  const queryClient = useQueryClient();
  const key = ["training-messages", planId];
  const messages = useQuery({ queryKey: key, queryFn: () => fetch({ data: { planId } }), refetchInterval: 4000 });
  const [body, setBody] = useState("");
  const mutation = useMutation({ mutationFn: send, onSuccess: () => { setBody(""); void queryClient.invalidateQueries({ queryKey: key }); } });
  function submit(event: FormEvent) {
    event.preventDefault();
    const result = planMessageSchema.safeParse({ planId, body });
    if (result.success) mutation.mutate({ data: result.data });
  }
  return <section aria-label="Chat del plan" className="min-w-0 border-t border-border pt-6 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
    <h2 className="flex items-center gap-2 text-lg font-bold"><MessageCircle className="size-5 text-primary" />Chat con {other}</h2>
    <div aria-live="polite" className="my-5 flex max-h-96 min-h-48 flex-col gap-3 overflow-y-auto">
      {messages.isLoading && <p className="text-sm text-muted-foreground">Cargando mensajes…</p>}
      {messages.error && <p role="alert" className="text-sm text-destructive">{messages.error.message}</p>}
      {messages.data?.length === 0 && <p className="text-sm text-muted-foreground">Todavía no hay mensajes.</p>}
      {messages.data?.map((message) => <div key={message.id} className={message.author_id === userId ? "ml-5 rounded-md bg-secondary p-3 text-secondary-foreground" : "mr-5 rounded-md bg-muted p-3"}>
        <p className="whitespace-pre-wrap break-words text-sm">{message.body}</p>
        <p className="mt-2 text-xs opacity-70">{message.author_id === userId ? "Tú" : other} · {new Date(message.created_at).toLocaleString("es", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
      </div>)}
    </div>
    <form onSubmit={submit} className="flex items-end gap-2">
      <textarea aria-label="Mensaje del plan" placeholder="Escribe a tu entrenador…" maxLength={2000} rows={3} value={body} onChange={(event) => setBody(event.target.value)} className="min-w-0 flex-1 rounded-md border border-input bg-background p-3 text-sm" />
      <Button type="submit" size="icon" aria-label="Enviar mensaje del plan" title="Enviar mensaje" disabled={!body.trim() || mutation.isPending}><Send /></Button>
    </form>
    {mutation.error && <p role="alert" className="mt-3 text-sm text-destructive">{mutation.error.message}</p>}
  </section>;
}