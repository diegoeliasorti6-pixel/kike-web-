import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { occursOn } from "@/lib/appointment-schema";
import { buildReminderEmail, madridTime, tomorrowMadrid } from "@/lib/reminder-rules";

/**
 * Envía el recordatorio del día siguiente a cada cliente con cita aceptada.
 * Siempre consulta la base de datos (aunque no haya citas ni clave de Resend), así que ejecutarlo a diario
 * también evita que Supabase pause el proyecto gratuito por inactividad.
 */
export async function runReminders(now = new Date()) {
  const date = tomorrowMadrid(now);
  const apiKey = process.env["RESEND_API_KEY"];
  const from = process.env["REMINDER_FROM"];
  const { data, error } = await supabaseAdmin
    .from("appointments")
    .select("id,user_id,name,address,day,weekly,status,starts_at")
    .eq("status", "accepted")
    .or(`day.eq.${date},and(weekly.eq.true,day.lt.${date})`);
  if (error) throw new Error(error.message);
  const due = (data ?? []).filter((item) => item.starts_at && occursOn(item, date));
  const result = { date, due: due.length, sent: 0, skipped: 0, failed: 0, mailing: Boolean(apiKey && from) };
  if (!result.mailing || due.length === 0) return result;

  // Las citas añadidas a mano por Kike cuelgan de su propia cuenta: no se envía nada a un propietario.
  const owners = await supabaseAdmin.from("user_roles").select("user_id").in("user_id", [...new Set(due.map((item) => item.user_id))]);
  if (owners.error) throw new Error(owners.error.message);
  const ownerIds = new Set((owners.data ?? []).map((row) => row.user_id));

  for (const item of due) {
    if (ownerIds.has(item.user_id) || !item.starts_at) { result.skipped++; continue; }
    const logged = await supabaseAdmin.from("reminder_log").insert({ appointment_id: item.id, day: date });
    if (logged.error) { if (logged.error.code === "23505") result.skipped++; else result.failed++; continue; }
    const user = await supabaseAdmin.auth.admin.getUserById(item.user_id);
    const to = user.data.user?.email;
    let sent = false;
    if (to) {
      const message = buildReminderEmail({ name: item.name, day: date, time: madridTime(item.starts_at), address: item.address });
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [to], subject: message.subject, text: message.text, html: message.html }),
      });
      sent = response.ok;
      if (!sent) console.error(`[recordatorios] Resend respondió ${response.status}`);
    }
    if (sent) result.sent++;
    else { await supabaseAdmin.from("reminder_log").delete().eq("appointment_id", item.id).eq("day", date); result.failed++; }
  }
  return result;
}
