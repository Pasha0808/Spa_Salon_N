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
export const email = /^(?!\.)(?![^@]*\.\.)(?![^@]*\.@)[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
type Fields = Record<string, string>;

export function parse(input: { subject?: string; fields?: Fields } | null) {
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
function layout(audience: string, title: string, content: string, preview: boolean) {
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
<tr><td class="main"><div class="small">${preview ? "Test · " : ""}${audience}</div><h1>${title}</h1>${content}</td></tr>
<tr><td class="note">${preview ? "Sent from the Neha Salon &amp; Spa review site." : "Neha Salon &amp; Spa"}</td></tr>
</table></body></html>`;
}

type Submission = NonNullable<ReturnType<typeof parse>>;
const testSender = "onboarding@resend.dev";

export function staffMail(request: Submission, inbox: string, sender?: string) {
  const { form, fields, labels } = request;
  const subject = [form.staff, fields.Topic, fields.Name].filter(Boolean).join(" — ");
  const rows = labels.map(k => `<div class="item"><strong>${k}</strong>${escapeHtml(fields[k])}</div>`).join("");
  return {
    from: `Neha Salon & Spa <${sender || testSender}>`,
    to: [inbox],
    subject: (sender ? "" : "[TEST] ") + subject,
    reply_to: fields.Email,
    text: [sender ? "Neha Salon & Spa" : "Neha Salon & Spa website test.", form.title, "",
      ...labels.map(k => k + ": " + fields[k])].join("\n"),
    html: layout("Staff notification", form.title, rows, !sender),
  };
}

export function confirmation(request: Submission, inbox: string, sender?: string) {
  const { form, fields } = request;
  // Public replies use fixed copy only. Never echo visitor-supplied content
  // to an address that someone else could have typed into the form.
  const greeting = sender ? "Hello," : "Hi " + fields.Name + ",";
  return {
    from: `Neha Salon & Spa <${sender || testSender}>`,
    to: [sender ? fields.Email : inbox],
    subject: (sender ? "" : "[TEST] ") + form.receipt + " — Neha Salon & Spa",
    reply_to: inbox,
    headers: { "Auto-Submitted": "auto-replied" },
    text: [sender ? "" : "Neha Salon & Spa website test.", form.receipt, "", greeting,
      form.copy, "Neha Salon & Spa"].join("\n").trim(),
    html: layout("Confirmation", form.receipt, `<p>${escapeHtml(greeting)}</p><p>${escapeHtml(form.copy)}</p>`, !sender),
  };
}

// The dashboard always uses the sandbox sender and the fixed test inbox.
export function messages(request: Submission, inbox: string) {
  return [staffMail(request, inbox), confirmation(request, inbox)];
}
