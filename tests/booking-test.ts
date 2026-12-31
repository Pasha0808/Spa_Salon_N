// Run with deno test --allow-env tests/booking-test.ts. No network permission.
import { strict as assert } from "node:assert";
import { handle } from "../supabase/functions/booking-test/index.ts";

Deno.test("only dashboard tests reach the fixed Resend inbox", async () => {
  const env = {
    SUPABASE_SERVICE_ROLE_KEY: crypto.randomUUID(),
    SUPABASE_SECRET_KEYS: JSON.stringify({ default: crypto.randomUUID() }),
    RESEND_API_KEY: crypto.randomUUID(),
    BOOKING_TEST_TO: "test@example.com",
  };
  const saved = Object.keys(env).map(k => [k, Deno.env.get(k)] as const);
  const original = globalThis.fetch;
  const calls: Request[] = [];
  const fields = { Name: "Test Booking", Email: "booking-test@example.com", Services: "Threading" };
  const auth = { Authorization: "Bearer " + env.SUPABASE_SERVICE_ROLE_KEY };
  function post(data: object, headers: Record<string, string> = auth) {
    return handle(new Request("https://example.com", {
      method: "POST", headers, body: JSON.stringify({ subject: "Booking request — Test Booking", fields: data }),
    }));
  }
  try {
    for (const [k, v] of Object.entries(env)) Deno.env.set(k, v);
    globalThis.fetch = (url, init) => {
      calls.push(new Request(url, init));
      return Promise.resolve(Response.json({ id: "test" }));
    };
    assert.equal((await post(fields, {})).status, 403);
    assert.equal((await post(fields, { apikey: "public" })).status, 403);
    assert.equal((await post({ ...fields, Services: "" })).status, 400);
    assert.equal((await post({ ...fields, Email: "a@example.com\nBcc: x@example.com" })).status, 400);
    assert.equal((await post({ ...fields, to: "another@example.com" })).status, 400);
    assert.equal(calls.length, 0);
    assert.equal((await post(fields)).status, 200);
    assert.equal((await post(fields, { apikey: JSON.parse(env.SUPABASE_SECRET_KEYS).default })).status, 200);
    const mail = await calls[0].json();
    assert.deepEqual(mail.to, [env.BOOKING_TEST_TO]);
    assert.equal(mail.reply_to, fields.Email);
    assert.match(mail.subject, /^\[TEST\]/);
    assert.match(mail.text, /Services: Threading/);
    assert.ok(calls[0].headers.get("Idempotency-Key"));
    assert.equal(calls[0].headers.get("Idempotency-Key"), calls[1].headers.get("Idempotency-Key"));
    globalThis.fetch = () => Promise.resolve(new Response(null, { status: 403 }));
    assert.equal((await post(fields)).status, 502);
  } finally {
    globalThis.fetch = original;
    for (const [k, v] of saved) {
      if (v === undefined) Deno.env.delete(k);
      else Deno.env.set(k, v);
    }
  }
});
