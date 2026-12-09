import test from "node:test";
import assert from "node:assert/strict";
import { createRsvpStore } from "./storage.js";

const env = {
  SUPABASE_URL: "https://example.supabase.co",
  SUPABASE_SECRET_KEY: "sb_secret_test",
};
const record = {
  id: "test-id",
  createdAt: "2026-12-03T00:00:00Z",
  name: "An",
  attendance: "no",
  guests: 0,
  message: "Chúc mừng",
};
test("maps RSVP fields and sends secret only in the server API header", async () => {
  let called = false;
  const save = createRsvpStore({
    env,
    request: async (url, options) => {
      called = true;
      assert.equal(String(url), "https://example.supabase.co/rest/v1/rsvps");
      assert.equal(options.headers.apikey, env.SUPABASE_SECRET_KEY);
      assert.equal(options.method, "POST");
      assert.deepEqual(JSON.parse(options.body), {
        id: record.id,
        created_at: record.createdAt,
        name: "An",
        attendance: "no",
        guests: 0,
        message: record.message,
      });
      return { ok: true };
    },
  });
  await save(record);
  assert.equal(called, true);
});
test("reports a failed database insert without claiming success", async () => {
  const save = createRsvpStore({
    env,
    request: async () => ({ ok: false, status: 403 }),
  });
  await assert.rejects(save(record), /HTTP 403/);
});
test("rejects incomplete configuration and frontend keys", () => {
  assert.throws(
    () => createRsvpStore({ env: { SUPABASE_URL: env.SUPABASE_URL } }),
    /cả/,
  );
  assert.throws(
    () =>
      createRsvpStore({
        env: { ...env, SUPABASE_SECRET_KEY: "sb_publishable_test" },
      }),
    /sb_secret_/,
  );
});
