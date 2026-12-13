import assert from "node:assert/strict";
import test from "node:test";
import { voicenterClickToCall, readSurenseSources } from "@/lib/office/integrations";
import { distribute, reminderDue } from "@/lib/office/ops";
import { isKnownPersona, personaById } from "@/lib/office/roles";

test("an unknown persona is a rep, not Shai", () => {
  assert.equal(personaById(null).id, "shai");
  assert.equal(personaById("").id, "shai");
  assert.equal(personaById("root").id, "shalev");
  assert.equal(isKnownPersona("root"), false);
  assert.equal(isKnownPersona("reut"), true);
});

test("lead distribution uses capacity and does not drop a lead", () => {
  assert.deepEqual(distribute(7, [3, 2, 2]), [3, 2, 2]);
  assert.deepEqual(distribute(0, [1, 1]), [0, 0]);
  assert.equal(distribute(4, [1, 1, 1]).reduce((sum, value) => sum + value, 0), 4);
});

test("the signing reminder waits 45 minutes", () => {
  assert.equal(reminderDue("2026-12-08T10:00:00.000Z", "2026-12-08T10:44:00.000Z"), false);
  assert.equal(reminderDue("2026-12-08T10:00:00.000Z", "2026-12-08T10:45:00.000Z"), true);
});

test("disabled integrations do not call the network", async () => {
  const previousDial = process.env.OFFICE_VOICENTER_DIAL;
  const previousRead = process.env.OFFICE_SURENSE_READ;
  delete process.env.OFFICE_VOICENTER_DIAL;
  delete process.env.OFFICE_SURENSE_READ;
  const original = globalThis.fetch;
  let called = false;
  globalThis.fetch = async () => {
    called = true;
    return new Response("{}", { status: 200 });
  };
  try {
    await assert.rejects(() => voicenterClickToCall({ phone: "0500000000", extension: "100" }), /כבוי/);
    await assert.rejects(() => readSurenseSources(), /כבויה/);
    assert.equal(called, false);
  } finally {
    globalThis.fetch = original;
    if (previousDial == null) delete process.env.OFFICE_VOICENTER_DIAL;
    else process.env.OFFICE_VOICENTER_DIAL = previousDial;
    if (previousRead == null) delete process.env.OFFICE_SURENSE_READ;
    else process.env.OFFICE_SURENSE_READ = previousRead;
  }
});
