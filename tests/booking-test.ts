// See README §5. All Resend calls are intercepted. No network permission needed.
import { strict as assert } from "node:assert";
import { handle } from "../supabase/functions/booking-test/index.ts";

Deno.test("private previews send one safe pair to the configured test inbox for each form", async () => {
  const env = {
    SUPABASE_SERVICE_ROLE_KEY: crypto.randomUUID(),
    SUPABASE_SECRET_KEYS: JSON.stringify({ default: crypto.randomUUID() }),
    RESEND_API_KEY: crypto.randomUUID(),
    BOOKING_TEST_TO: "test@example.com",
  };
  const saved = Object.keys(env).map(k => [k, Deno.env.get(k)] as const);
  const original = globalThis.fetch;
  const calls: Request[] = [];
  const person = { Name: "Jessica Smith", Email: "jessica@example.com" };
  const booking = { ...person, Services: "Threading, Facials", Specialist: "Sandy", "Preferred day and time": "Saturday morning" };
  const contact = { ...person, Topic: "Products", Message: "<b>Test</b> & more\n" + "a".repeat(1400) };
  const careers = { ...person, Role: "Stylist", "About me": "Sample biography" };
  const auth = { Authorization: "Bearer " + env.SUPABASE_SERVICE_ROLE_KEY };
  function post(type: string, fields: object, headers: Record<string, string> = auth) {
    return handle(new Request("https://example.com", {
      method: "POST", headers, body: JSON.stringify({ subject: type + " — " + person.Name, fields }),
    }));
  }
  try {
    for (const [k, v] of Object.entries(env)) Deno.env.set(k, v);
    globalThis.fetch = (url, init) => {
      calls.push(new Request(url, init));
      return Promise.resolve(Response.json({ data: [{ id: "a" }, { id: "b" }] }));
    };
    assert.equal((await post("Booking request", booking, {})).status, 403);
    assert.equal((await post("Website message", contact, { apikey: "public" })).status, 403);
    assert.equal((await post("Booking request", person)).status, 400);
    assert.equal((await post("Booking request", { ...booking, Email: "a@example.com\nBcc: x@example.com" })).status, 400);
    assert.equal((await post("Careers enquiry", { ...careers, to: "someone@example.com" })).status, 400);
    assert.equal((await post("Website message", { ...contact, Topic: "Unknown" })).status, 400);
    assert.equal((await post("Careers enquiry", { ...careers, "About me": "a".repeat(1001) })).status, 400);
    assert.equal((await post("Booking request", contact)).status, 400);
    assert.equal(calls.length, 0);
    for (const [type, fields, title, receipt] of [
      ["Booking request", booking, "Booking Request", "not confirmed yet"],
      ["Website message", contact, "Website Inquiry — Products", "received your message"],
      ["Careers enquiry", careers, "Job Application", "received your application"],
    ] as const) {
      const res = await post(type, fields);
      assert.deepEqual(await res.json(), { accepted: true, staff: "a", confirmation: "b" });
      const call = calls.at(-1)!;
      assert.equal(call.url, "https://api.resend.com/emails/batch");
      const pair = await call.json();
      assert.equal(pair.length, 2);
      for (const mail of pair) {
        assert.deepEqual(mail.to, [env.BOOKING_TEST_TO]);
        assert.match(mail.subject, /^\[TEST\]/);
        assert.match(mail.html, /neha-mark-email.png/);
        assert.ok(mail.text.includes(person.Name));
        assert.ok(!mail.html.includes("<b>Test</b>"));
      }
      const [staff, customer] = pair;
      assert.equal(staff.subject, "[TEST] " + title + " — " + person.Name);
      assert.equal(staff.reply_to, person.Email);
      assert.equal(customer.reply_to, env.BOOKING_TEST_TO);
      assert.ok(customer.text.includes(receipt) && customer.html.includes(receipt));
      for (const [label, value] of Object.entries(fields)) {
        assert.ok(staff.text.includes(label + ": " + value));
        if (label !== "Name") assert.ok(!customer.text.includes(value));
      }
      if (type === "Website message") assert.ok(staff.html.includes("&lt;b&gt;Test&lt;/b&gt; &amp; more<br>"));
    }
    assert.equal(calls.length, 3);
    assert.equal((await post("Booking request", booking, { apikey: JSON.parse(env.SUPABASE_SECRET_KEYS).default })).status, 200);
    assert.ok(calls[0].headers.get("Idempotency-Key"));
    assert.equal(calls[0].headers.get("Idempotency-Key"), calls[3].headers.get("Idempotency-Key"));
    globalThis.fetch = () => Promise.resolve(Response.json({ data: [{ id: "partial" }] }));
    assert.equal((await post("Website message", contact)).status, 502);
    globalThis.fetch = () => Promise.resolve(new Response(null, { status: 403 }));
    assert.equal((await post("Booking request", booking)).status, 502);
  } finally {
    globalThis.fetch = original;
    for (const [k, v] of saved) {
      if (v === undefined) Deno.env.delete(k);
      else Deno.env.set(k, v);
    }
  }
});
