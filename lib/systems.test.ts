import assert from "node:assert/strict";
import test from "node:test";
import { osSystemHome } from "@/lib/systems";
import { resolveOfficeEntity } from "@/lib/office/entity";

test("shemesh home opens the office system in shemesh mode", () => {
  const home = osSystemHome("shemesh");
  assert.equal(home, "/office?entity=shemesh");
  const entity = new URL(home, "http://liba.local").searchParams.get("entity");
  assert.equal(resolveOfficeEntity(entity, "liba", "principal"), "shemesh");
});

test("liba home stays on the existing dashboard", () => {
  assert.equal(osSystemHome("liba"), "/dashboard");
  assert.equal(osSystemHome(null), "/dashboard");
  assert.equal(osSystemHome(undefined), "/dashboard");
});
