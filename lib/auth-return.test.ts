import assert from "node:assert/strict";
import test from "node:test";
import {
  authenticatedEntryRedirect,
  loginDestination,
  safeOfficeReturn,
  splitAppPath,
  unauthenticatedEntryRedirect,
} from "@/lib/auth-return";

test("a logged-out office visit keeps a safe relative return path", () => {
  const sales = unauthenticatedEntryRedirect("/office/sales", "?as=shai&entity=liba");
  assert.equal(sales, `/login?next=${encodeURIComponent("/office/sales?as=shai&entity=liba")}`);

  const next = new URL(sales!, "http://liba.local").searchParams.get("next");
  assert.equal(safeOfficeReturn(next), "/office/sales?as=shai&entity=liba");
  assert.equal(loginDestination("liba", next), "/office/sales?as=shai&entity=liba");
  assert.equal(loginDestination("shemesh", next), "/office/sales?as=shai&entity=shemesh");

  const bare = unauthenticatedEntryRedirect("/office", "");
  assert.equal(bare, `/login?next=${encodeURIComponent("/office")}`);
  assert.equal(loginDestination("shemesh", "/office"), "/office?entity=shemesh");
  assert.equal(loginDestination("liba", "/office"), "/office");
  assert.equal(
    loginDestination("shemesh", "/office/commissions?month=2026-12"),
    "/office/commissions?month=2026-12&entity=shemesh",
  );
});

test("other logged-out routes still land on plain login", () => {
  assert.equal(unauthenticatedEntryRedirect("/dashboard", ""), "/login");
  assert.equal(unauthenticatedEntryRedirect("/", ""), "/login");
  assert.equal(unauthenticatedEntryRedirect("/shemesh/clients", "?open=1"), "/login");
  assert.equal(unauthenticatedEntryRedirect("/login", ""), null);
  assert.equal(unauthenticatedEntryRedirect("/forgot-password", ""), null);
});

test("return paths that leave this origin are dropped", () => {
  const rejected = [
    null,
    "",
    "   ",
    "//evil.example",
    "/\\evil.example",
    "https://evil.example/office",
    "http://evil.example/office",
    "/dashboard",
    "/shemesh",
    "/office/../dashboard",
    "/office/../../etc/passwd",
    "/office/%2e%2e/%2e%2e/login",
    "/%2f%2fevil.example",
    "/office\\@evil.example",
    "/%5Coffice",
  ];
  for (const value of rejected) {
    assert.equal(safeOfficeReturn(value), null, `accepted ${value}`);
  }
  assert.equal(loginDestination("shemesh", "//evil.example/office"), "/office?entity=shemesh");
  assert.equal(loginDestination("liba", "https://evil.example"), "/dashboard");
});

test("nested office paths and their query stay inside /office", () => {
  assert.equal(safeOfficeReturn("/office/team"), "/office/team");
  assert.equal(
    safeOfficeReturn("/office/dialer?as=shalev&entity=shemesh"),
    "/office/dialer?as=shalev&entity=shemesh",
  );
  assert.equal(safeOfficeReturn("  /office/audit  "), "/office/audit");
});

test("a signed-in root or login visit follows the chosen system", () => {
  const noPick = { get: () => null as string | null };
  assert.equal(authenticatedEntryRedirect("/", noPick, "shemesh"), "/office?entity=shemesh");
  assert.equal(authenticatedEntryRedirect("/login", noPick, "shemesh"), "/office?entity=shemesh");
  assert.equal(authenticatedEntryRedirect("/", noPick, "liba"), "/dashboard");
  assert.equal(authenticatedEntryRedirect("/login", noPick, "liba"), "/dashboard");
  assert.equal(authenticatedEntryRedirect("/", noPick, "nope"), "/dashboard");
  assert.equal(authenticatedEntryRedirect("/", noPick, undefined), "/dashboard");
  assert.equal(
    authenticatedEntryRedirect("/login", { get: (key) => (key === "pick" ? "1" : null) }, "shemesh"),
    null,
  );
  assert.equal(authenticatedEntryRedirect("/office/sales", noPick, "shemesh"), null);
});

test("system home redirects keep the shemesh query on the path", () => {
  assert.deepEqual(splitAppPath("/office?entity=shemesh", "https://liba.example"), {
    pathname: "/office",
    search: "?entity=shemesh",
  });
  assert.deepEqual(splitAppPath("/dashboard", "https://liba.example"), {
    pathname: "/dashboard",
    search: "",
  });
  const next = `/login?next=${encodeURIComponent("/office/sales?entity=shemesh")}`;
  const split = splitAppPath(next, "https://liba.example");
  assert.equal(split.pathname, "/login");
  assert.equal(
    new URLSearchParams(split.search).get("next"),
    "/office/sales?entity=shemesh",
  );
});
