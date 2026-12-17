import assert from "node:assert/strict";
import test from "node:test";
import { canViewOffice } from "@/lib/office/access";
import type { AccessProfile } from "@/lib/permissions/access";

function profile(role: "admin" | "employee", keys: string[]): AccessProfile {
  return { role, permissionKeys: keys };
}

test("office entry allows office.home, admins, and shemesh users", () => {
  assert.equal(canViewOffice(profile("employee", ["office.home"])), true);
  assert.equal(canViewOffice(profile("admin", [])), true);
  assert.equal(canViewOffice(profile("employee", ["shemesh.view"])), true);
  assert.equal(canViewOffice(profile("employee", ["shemesh.handler"])), true);
  assert.equal(canViewOffice(profile("employee", ["dashboard.view"])), false);
  assert.equal(canViewOffice(null), false);
  assert.equal(canViewOffice(undefined), false);
});
