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

const forms = {
  "Booking request": {
    title: "Booking request",
    staff: "Booking Request",
    fields: { Services: 500, "Preferred day and time": 80, Specialist: 120, Message: 500 },
    receipt: "We received your booking request",
    copy: "Your appointment is not confirmed yet. We’ll contact you by email or phone to arrange a time.",
  },
  "Website message": {
    title: "Website inquiry",
    staff: "Website Inquiry",
    fields: { Topic: 80, Message: 1500 },
    receipt: "We received your message",
    copy: "Thank you for getting in touch. Our team will review your message and get back to you.",
  },
  "Careers enquiry": {
    title: "Job application",
    staff: "Job Application",
    fields: { Role: 80, "About me": 1000 },
    receipt: "We received your application",
    copy: "Thank you for your interest in joining Neha Salon & Spa. Our team will review your application and reach out if there’s a match.",
  },
};
const topics = ["General question", "A service", "Spa parties & packages", "Products", "Something else"];
const email = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;
type Fields = Record<string, string>;

function parse(input: { subject?: string; fields?: Fields } | null) {
  const fields = input?.fields;
  if (!fields || typeof fields !== "object" || Array.isArray(fields) || typeof fields.Name !== "string") return;
  const kind = (Object.keys(forms) as (keyof typeof forms)[]).find(
    key => input.subject === key + " — " + fields.Name,
  );
  if (!kind) return;
  const form = forms[kind];
  const limits: Record<string, number> = { Name: 120, Email: 254, Phone: 30, ...form.fields };
  for (const [label, value] of Object.entries(fields)) {
    if (!Object.hasOwn(limits, label) || typeof value !== "string" || value.length > limits[label]) return;
    if (label !== "Message" && label !== "About me" && /[\r\n\0]/.test(value)) return;
  }
  if (!/^[\p{L}][\p{L}\p{M} .'’,-]*$/u.test(fields.Name || "") ||
      (fields.Name.match(/\p{L}/gu) || []).length < 2 || !email.test(fields.Email || "")) return;
  if (kind === "Booking request" && !fields.Services?.trim()) return;
  if (kind === "Website message" && !topics.includes(fields.Topic)) return;
  return { form, fields, labels: Object.keys(limits).filter(label => fields[label]?.trim()) };
}

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;").replace(/\r?\n/g, "<br>");
}

// The logo is an email-compatible export of assets/img/neha-mark.svg.
const logo = "https://pasha0808.github.io/Spa_Salon_N/assets/img/neha-mark-email.png";
function layout(audience: string, title: string, content: string) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
body{margin:0;background:#f4f3eb;color:#303525;font:16px/1.55 Arial,sans-serif}
.card{max-width:570px;background:white;border-top:5px solid #626548;margin:24px auto}
.brand{padding:24px 30px 18px;border-bottom:1px solid #e4e5d9}
.wordmark{padding-left:10px;font:26px Georgia,serif;letter-spacing:4px;color:#414e34}
.small{font: bold 11px Arial,sans-serif;letter-spacing:2px;color:#626548;text-transform:uppercase}
.main{padding:28px 30px;word-break:break-word;overflow-wrap:anywhere}
h1{font:normal 30px/1.18 Georgia,serif;color:#35482d;margin:10px 0 20px}
p{margin:12px 0}.item{padding:11px 0;border-top:1px solid #e4e5d9}
.item strong{display:block;color:#626548;font-size:13px}
.note{padding:16px 30px;background:#e9ecdf;color:#424c38;font-size:14px}
@media(max-width:480px){.card{margin:0 auto}.main,.brand,.note{padding:20px}h1{font-size:26px}}
</style></head><body>
<table role="presentation" class="card" align="center" width="100%" cellspacing="0" cellpadding="0">
<tr><td class="brand"><table role="presentation" cellspacing="0" cellpadding="0"><tr>
<td><img src="${logo}" width="50" height="55" alt=""></td>
<td class="wordmark">NEHA<br><span class="small">Salon &amp; Spa</span></td>
</tr></table></td></tr>
<tr><td class="main"><div class="small">Test · ${audience}</div><h1>${title}</h1>${content}</td></tr>
<tr><td class="note">Test email only. No action is needed.</td></tr>
</table></body></html>`;
}

export function messages(request: NonNullable<ReturnType<typeof parse>>, inbox: string) {
  const { form, fields, labels } = request;
  // Sandbox: both envelopes go only to the configured inbox. No guest delivery.
  const envelope = { from: "Neha Salon & Spa <onboarding@resend.dev>", to: [inbox] };
  const subject = [form.staff, fields.Topic, fields.Name].filter(Boolean).join(" — ");
  const rows = labels.map(k => `<div class="item"><strong>${k}</strong>${escapeHtml(fields[k])}</div>`).join("");
  const greeting = "Hi " + fields.Name + ",";
  return [
    {
      ...envelope,
      subject: "[TEST] " + subject,
      reply_to: fields.Email,
      text: ["Test only. No action is needed.", form.title, "", ...labels.map(k => k + ": " + fields[k])].join("\n"),
      html: layout("Staff notification", form.title, rows),
    },
    {
      ...envelope,
      subject: "[TEST] " + form.receipt + " — Neha Salon & Spa",
      reply_to: inbox,
      text: ["Test only. No action is needed.", form.receipt, "", greeting, form.copy, "Neha Salon & Spa"].join("\n"),
      html: layout("Confirmation", form.receipt, `<p>${escapeHtml(greeting)}</p><p>${escapeHtml(form.copy)}</p><p>Neha Salon &amp; Spa</p>`),
    },
  ];
}

export async function handle(req: Request) {
  const fail = (status: number, error: string) => Response.json({ error }, { status });
  if (req.method !== "POST") return fail(405, "Use POST");
  if (!authorized(req.headers)) return fail(403, "Dashboard access required");
  const key = Deno.env.get("RESEND_API_KEY")?.trim();
  const inbox = Deno.env.get("BOOKING_TEST_TO")?.trim();
  if (!key || !inbox || !email.test(inbox)) return fail(503, "Check test secrets");
  const request = parse(await req.json().catch(() => null));
  if (!request) return fail(400, "Check form subject and fields");

  // Keep both test copies together and deduplicate identical retries for 24 hours.
  const body = JSON.stringify(messages(request, inbox));
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(body));
  const id = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, "0")).join("");
  try {
    const result = await fetch("https://api.resend.com/emails/batch", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
        "Idempotency-Key": "form-test/" + id,
      },
      body,
      signal: AbortSignal.timeout(10000),
    });
    if (!result.ok) return fail(502, "Resend returned " + result.status);
    const { data } = await result.json();
    if (data?.length === 2 && data[0]?.id && data[1]?.id) {
      return Response.json({ accepted: true, staff: data[0].id, confirmation: data[1].id });
    }
  } catch { /* Keep provider responses and credentials out of the logs. */ }
  return fail(502, "Check Resend activity before retrying");
}

export default { fetch: handle };
