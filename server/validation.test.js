import { test } from "node:test";
import assert from "node:assert/strict";
import { validateRsvp } from "./validation.js";
test("accepts attendance and trims name", () =>
  assert.deepEqual(
    validateRsvp({ name: " An ", attendance: "yes", guests: 2 }).value,
    { name: "An", attendance: "yes", guests: 2, message: "" },
  ));
test("declining does not count guests", () =>
  assert.equal(
    validateRsvp({ name: "An", attendance: "no", guests: 2 }).value.guests,
    0,
  ));
test("rejects invalid request fields", () => {
  for (const body of [
    null,
    {},
    { name: " ", attendance: "yes", guests: 1 },
    { name: "An", attendance: "maybe", guests: 1 },
    { name: "An", attendance: "yes", guests: 99 },
    { name: "An", attendance: "yes", guests: 1, message: 5 },
  ])
    assert.ok(validateRsvp(body).error);
});
