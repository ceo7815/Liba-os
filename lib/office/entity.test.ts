import assert from "node:assert/strict";
import test from "node:test";
import { resolveOfficeEntity } from "@/lib/office/entity";

test("an explicit office entity wins over the remembered view", () => {
  assert.equal(resolveOfficeEntity("shemesh", "liba", "principal"), "shemesh");
  assert.equal(resolveOfficeEntity("liba", "shemesh", "team_lead"), "liba");
  assert.equal(resolveOfficeEntity("other", "shemesh", "rep"), "shemesh");
});

test("office falls back to the remembered view, then the role default", () => {
  assert.equal(resolveOfficeEntity(null, "shemesh", "principal"), "shemesh");
  assert.equal(resolveOfficeEntity(null, "liba", "team_lead"), "liba");
  assert.equal(resolveOfficeEntity(null, null, "team_lead"), "shemesh");
  assert.equal(resolveOfficeEntity(undefined, undefined, "rep"), "liba");
  assert.equal(resolveOfficeEntity("", null, "principal"), "liba");
});
