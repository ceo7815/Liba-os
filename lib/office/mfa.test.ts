import assert from "node:assert/strict";
import test from "node:test";
import { dialStatusLabel } from "@/lib/office/dialer";
import { totp, totpMatches } from "@/lib/office/mfa";
import { touchpointFollowup } from "@/lib/office/touchpoints";

test("TOTP matches the RFC 6238 SHA-1 vector at 59 seconds", async () => {
  const secret = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";
  assert.equal(await totp(secret, 59_000), "287082");
  assert.equal(await totpMatches("287082", secret, 59_000), true);
  assert.equal(await totpMatches("000000", secret, 59_000), false);
});

test("office labels stay in Hebrew", () => {
  assert.equal(dialStatusLabel("NOTCALLED"), "טרם חויג");
  assert.equal(touchpointFollowup("אין הסכמה"), "אין הסכמה. שליחה אמיתית מחכה גם לנדב וגם לדגל.");
});
