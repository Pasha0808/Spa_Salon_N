// Deno tests run without network access. All outgoing requests are intercepted.
import { strict as assert } from "node:assert";
import { handle } from "../supabase/functions/website-requests/index.ts";

Deno.test("review forms validate and throttle before sending only to the fixed inbox", async () => {
  const env = {
    SUPABASE_URL: "https://project.example.com",
    SUPABASE_SECRET_KEYS: JSON.stringify({ default: crypto.randomUUID() }),
    RESEND_API_KEY: crypto.randomUUID(),
    BOOKING_TEST_TO: "salon@example.com",
  };
  const original = globalThis.fetch;
  const saved = Object.keys(env).map(k => [k, Deno.env.get(k)] as const);
  const origin = "https://pasha0808.github.io";
  const person = { Name: "Test Visitor", Email: "visitor@example.com" };
  const input = { requestId: crypto.randomUUID(), website: "", subject: "Booking request — Test Visitor",
    fields: { ...person, Services: "Threading", Message: "<test> & more" } };
  const submit = (data: object, site = origin, method = "POST") => handle(new Request("https://example.com", {
    method, headers: { origin: site, "Content-Type": "application/json" }, body: JSON.stringify(data),
  }));
  const calls: Request[] = [];
  let throttle = true, available = true;
  try {
    for (const [k, v] of Object.entries(env)) Deno.env.set(k, v);
    globalThis.fetch = (url, init) => {
      const call = new Request(url, init);
      calls.push(call);
      if (call.url.endsWith("/allow_form_attempt")) return Promise.resolve(Response.json(throttle));
      return Promise.resolve(Response.json({ id: "hidden" }, { status: available ? 200 : 502 }));
    };
    const preflight = await submit({}, origin, "OPTIONS");
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers.get("access-control-allow-origin"), origin);
    assert.equal((await submit(input, "https://elsewhere.example.com")).status, 403);
    assert.equal((await submit({ ...input, website: "spam" })).status, 400);
    assert.equal((await submit({ ...input, fields: person })).status, 400);
    assert.equal((await submit({ ...input, requestId: "x" })).status, 400);
    assert.equal((await submit({ ...input, fields: { ...input.fields, Email: "foo@example.com\nBcc: someone" } })).status, 400);
    assert.equal((await submit({ ...input, website: "x".repeat(17000) })).status, 413);
    assert.equal(calls.length, 0);
    for (const form of [
      input,
      { ...input, subject: "Website message — Test Visitor", fields: { ...person, Topic: "Products" } },
      { ...input, subject: "Careers enquiry — Test Visitor", fields: { ...person, Role: "Stylist" } },
    ]) {
      const r = await submit({ ...form, to: "attacker@example.com" });
      assert.deepEqual(await r.json(), { accepted: true });
      assert.equal(r.headers.get("access-control-allow-origin"), origin);
      assert.equal(calls.length, 2);
      const [limit, mail] = calls.splice(0);
      assert.match(await limit.text(), /^\{"fingerprint":"[a-f0-9]{64}"\}$/);
      assert.equal(mail.url, "https://api.resend.com/emails");
      assert.equal(mail.headers.get("Idempotency-Key"), "website-request/" + input.requestId);
      const payload = await mail.json();
      assert.deepEqual(payload.to, [env.BOOKING_TEST_TO]);
      assert.equal(payload.reply_to, person.Email);
      assert.ok(!payload.html.includes("<test>"));
      assert.match(payload.subject, /^\[TEST\]/);
    }
    throttle = false;
    assert.equal((await submit(input)).status, 429);
    assert.equal(calls.length, 1);
    throttle = true;
    available = false;
    assert.equal((await submit(input)).status, 502);
    globalThis.fetch = () => Promise.reject(new Error("offline"));
    assert.equal((await submit(input)).status, 503);
  } finally {
    globalThis.fetch = original;
    for (const [k, v] of saved) {
      if (v === undefined) Deno.env.delete(k);
      else Deno.env.set(k, v);
    }
  }
});
