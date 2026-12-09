import { createFileRoute } from "@tanstack/react-router";

function sameSecret(received: string, expected: string) {
  if (received.length !== expected.length) return false;
  let diff = 0;
  for (let index = 0; index < expected.length; index++) diff |= received.charCodeAt(index) ^ expected.charCodeAt(index);
  return diff === 0;
}

// Lo llama a diario un cron externo (ver extras/recordatorios.yml) con "Authorization: Bearer <CRON_SECRET>".
export const Route = createFileRoute("/api/reminders")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["CRON_SECRET"];
        if (!secret) return Response.json({ error: "CRON_SECRET no está configurado" }, { status: 503 });
        if (!sameSecret(request.headers.get("authorization") ?? "", `Bearer ${secret}`)) return Response.json({ error: "No autorizado" }, { status: 401 });
        try {
          const { runReminders } = await import("@/lib/reminders.server");
          return Response.json(await runReminders());
        } catch (error) {
          console.error(error);
          return Response.json({ error: "No se pudieron procesar los recordatorios" }, { status: 500 });
        }
      },
    },
  },
});
