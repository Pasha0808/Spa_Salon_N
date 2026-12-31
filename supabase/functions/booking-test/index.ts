// Private dashboard test only. Never put the admin key in the site.
import { timingSafeEqual } from "node:crypto";

function authorized(headers: Headers) {
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
  const encoder = new TextEncoder();
  function matches(value: string | null, key?: string) {
    if (!value || !key) return false;
    const a = encoder.encode(value);
    const b = encoder.encode(key);
    return a.length === b.length && timingSafeEqual(a, b);
  }
  const bearer = headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];
  return matches(bearer || null, legacy) || matches(headers.get("apikey"), keys.default);
}

export async function handle(req: Request) {
  const fail = (status: number, error: string) => Response.json({ error }, { status });
  if (req.method !== "POST") return fail(405, "Use POST");
  if (!authorized(req.headers)) return fail(403, "Dashboard access required");
  const key = Deno.env.get("RESEND_API_KEY")?.trim();
  const to = Deno.env.get("BOOKING_TEST_TO")?.trim();
  const email = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;
  if (!key || !to || !email.test(to)) return fail(503, "Check test secrets");

  const input = await req.json().catch(() => null);
  const fields = input?.fields;
  const labels = ["Name", "Email", "Phone", "Services", "Preferred day and time", "Specialist", "Message"];
  if (!fields || typeof fields !== "object" ||
      Object.entries(fields).some(([k, v]) => !labels.includes(k) || typeof v !== "string" || v.length > 500) ||
      !fields.Name?.trim() || !email.test(fields.Email) || !fields.Services?.trim() ||
      input.subject !== "Booking request — " + fields.Name) {
    return fail(400, "Expected a booking request with name, email and services");
  }
  const text = ["Test only. No appointment requested.", "",
    ...labels.filter(k => fields[k]).map(k => k + ": " + fields[k])].join("\n");
  // Replaying the same test after a timeout must not send a second copy.
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(to + "\n" + text));
  const id = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, "0")).join("");
  try {
    const result = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
        "Idempotency-Key": "booking-test/" + id,
      },
      body: JSON.stringify({
        from: "Neha Salon & Spa <onboarding@resend.dev>",
        to: [to],
        subject: "[TEST] Neha Salon & Spa booking request",
        reply_to: fields.Email,
        text,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!result.ok) return fail(502, "Resend returned " + result.status);
    const { id: emailId } = await result.json();
    if (emailId) return Response.json({ accepted: true, id: emailId });
  } catch { /* Keep provider responses and credentials out of the logs. */ }
  return fail(502, "Check Resend activity before retrying");
}

export default { fetch: handle };
