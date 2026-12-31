import { email, parse, staffMail } from "../_shared/forms.ts";

const origin = "https://pasha0808.github.io";
const cors = {
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store",
  "Vary": "Origin",
};

async function allowAttempt(address: string) {
  const url = Deno.env.get("SUPABASE_URL");
  const secret = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}").default;
  if (!url || !secret) throw new Error("Missing throttle configuration");
  // Only a keyed fingerprint reaches the counter. No addresses or form contents.
  const encode = (value: string) => new TextEncoder().encode(value);
  const hmac = await crypto.subtle.importKey("raw", encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const bytes = await crypto.subtle.sign("HMAC", hmac, encode("form-limit:" + address.toLowerCase()));
  const fingerprint = Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2, "0")).join("");
  const result = await fetch(url + "/rest/v1/rpc/allow_form_attempt", {
    method: "POST",
    headers: { apikey: secret, "Content-Type": "application/json" },
    body: JSON.stringify({ fingerprint }),
    signal: AbortSignal.timeout(5000),
  });
  if (!result.ok) throw new Error("Throttle unavailable");
  return await result.json() === true;
}

export async function handle(req: Request) {
  const reply = (status: number) => Response.json({ accepted: status === 200 }, { status, headers: cors });
  if (req.headers.get("origin") !== origin) return reply(403);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return reply(405);
  if (req.headers.get("content-type")?.split(";")[0] !== "application/json") return reply(415);
  const length = Number(req.headers.get("content-length"));
  if (length > 16384) return reply(413);
  let input;
  try {
    if (!req.body) return reply(400);
    const bytes = new Uint8Array(16384);
    let used = 0;
    for await (const chunk of req.body) {
      if (used + chunk.length > bytes.length) return reply(413);
      bytes.set(chunk, used);
      used += chunk.length;
    }
    input = JSON.parse(new TextDecoder().decode(bytes.subarray(0, used)));
  } catch { return reply(400); }
  if (input?.website !== "" || typeof input.requestId !== "string" ||
      !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(input.requestId)) return reply(400);
  const submission = parse(input);
  if (!submission) return reply(400);

  // The review site can only notify the salon's Resend account inbox.
  const key = Deno.env.get("RESEND_API_KEY")?.trim();
  const inbox = Deno.env.get("BOOKING_TEST_TO")?.trim();
  if (!key || !inbox || !email.test(inbox)) return reply(503);
  try {
    if (!await allowAttempt(submission.fields.Email)) return reply(429);
    const result = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
        "Idempotency-Key": "website-request/" + input.requestId,
      },
      body: JSON.stringify(staffMail(submission, inbox)),
      signal: AbortSignal.timeout(10000),
    });
    if (!result.ok || !(await result.json())?.id) return reply(502);
    return reply(200);
  } catch {
    return reply(503);
  }
}

export default { fetch: handle };
