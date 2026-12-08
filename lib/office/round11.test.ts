import assert from "node:assert/strict";
import test from "node:test";
import { parseHarHabituah } from "@/lib/office/har-habituah-import";
import { sms2010FillCard } from "@/lib/office/integrations/sms2010";
import { approveOutbound, draftOutbound, sendAllowed } from "@/lib/office/integrations/outbound";
import { surenseWrite, readSurenseOffice } from "@/lib/office/integrations/surense-read";
import { readMeckanoHours, sendGreenMessage, sendSumitEmail } from "@/lib/office/integrations/vendors";
import { placeVoicenterCall } from "@/lib/office/integrations/voicenter-client";

const sleep = async () => {};

test("voicenter stays in the sandbox until the flag is on, then matches the published click and CDR shapes", async () => {
  let calls = 0;
  const blocked: typeof fetch = async () => {
    calls += 1;
    return new Response("{}", { status: 200 });
  };
  const sand = await placeVoicenterCall({ extension: "101", target: "0500000000", idempotencyKey: "sand", fetchImpl: blocked, allowLive: true, sleep });
  assert.equal(sand.audit.mode, "sandbox");
  assert.equal(calls, 0);

  const secret = "office-round11-voicenter-code";
  const previousFlag = process.env.OFFICE_VOICENTER_DIAL;
  const previousCode = process.env.VOICENTER_API_CODE;
  process.env.OFFICE_VOICENTER_DIAL = "1";
  process.env.VOICENTER_API_CODE = secret;
  const lines: string[] = [];
  const original = console.info;
  console.info = (line?: unknown) => {
    lines.push(String(line ?? ""));
  };
  let attempts = 0;
  try {
    const result = await placeVoicenterCall({
      extension: "101",
      target: "0500000000",
      idempotencyKey: "call-1",
      allowLive: true,
      sleep,
      fetchImpl: async (_url, init) => {
        attempts += 1;
        const headers = new Headers(init?.headers);
        assert.equal(headers.get("Idempotency-Key"), "call-1");
        const body = JSON.parse(String(init?.body)) as { phone: string; target: string; action: string; format: string };
        assert.equal(body.phone, "101");
        assert.equal(body.target, "0500000000");
        assert.equal(body.action, "call");
        assert.equal(body.format, "json");
        if (attempts < 3) return new Response("busy", { status: 500 });
        return new Response(JSON.stringify({ ERRORCODE: 0, ERRORMESSAGE: "OK", CALLID: "abc123" }), { status: 200 });
      },
    });
    assert.equal(attempts, 3);
    assert.equal(result.value.callId, "abc123");
    assert.equal(result.audit.mode, "live");
    assert.equal(lines.join("\n").includes(secret), false);
  } finally {
    console.info = original;
    if (previousFlag == null) delete process.env.OFFICE_VOICENTER_DIAL;
    else process.env.OFFICE_VOICENTER_DIAL = previousFlag;
    if (previousCode == null) delete process.env.VOICENTER_API_CODE;
    else process.env.VOICENTER_API_CODE = previousCode;
  }
});

test("surense read uses the published search calls and writing stays closed", async () => {
  const previous = process.env.OFFICE_SURENSE_READ;
  const previousId = process.env.SURENSE_CLIENT_ID;
  const previousSecret = process.env.SURENSE_CLIENT_SECRET;
  process.env.OFFICE_SURENSE_READ = "1";
  process.env.SURENSE_CLIENT_ID = "client";
  process.env.SURENSE_CLIENT_SECRET = "surense-round11-secret";
  const urls: string[] = [];
  try {
    const result = await readSurenseOffice({
      idempotencyKey: "read-1",
      allowLive: true,
      sleep,
      fetchImpl: async (url) => {
        urls.push(String(url));
        if (String(url).endsWith("/portfolio")) {
          return new Response(JSON.stringify({ products: [{ id: "p1", companyName: "מגדל", productTypeName: "ריסק" }] }), { status: 200 });
        }
        return new Response(JSON.stringify({ results: [{ id: "c1", firstName: "נועה", lastName: "ברק" }] }), { status: 200 });
      },
    });
    assert.equal(result.value.customers[0]?.name, "נועה ברק");
    assert.equal(result.value.policies[0]?.company, "מגדל");
    assert.ok(urls.some((url) => url.endsWith("/customers/search")));
    assert.ok(urls.some((url) => url.endsWith("/leads/search")));
    assert.throws(() => surenseWrite(), /חסומה/);
    assert.equal(JSON.stringify(result.audit).includes("surense-round11-secret"), false);
  } finally {
    if (previous == null) delete process.env.OFFICE_SURENSE_READ;
    else process.env.OFFICE_SURENSE_READ = previous;
    if (previousId == null) delete process.env.SURENSE_CLIENT_ID;
    else process.env.SURENSE_CLIENT_ID = previousId;
    if (previousSecret == null) delete process.env.SURENSE_CLIENT_SECRET;
    else process.env.SURENSE_CLIENT_SECRET = previousSecret;
  }
});

test("the Har HaBituah export becomes a coverage list and a PDF is refused", () => {
  const parsed = parseHarHabituah(`חברה,מספר פוליסה,סוג מוצר,תחום,פרמיה,סוג פרמיה
הפניקס,100,ריסק,חיים,2160,שנתי
הפניקס,100,ריסק,חיים,2160,שנתי
מגדל,200,תאונות,בריאות,22,חודשי`);
  assert.equal(parsed.policies.length, 2);
  assert.equal(parsed.policies[0]?.monthlyPremium, 180);
  assert.equal(parsed.duplicates.length, 1);
  const pdf = parseHarHabituah("%PDF-1.7 binary");
  assert.equal(pdf.policies.length, 0);
  assert.match(pdf.issues[0] ?? "", /אקסל/);
});

test("outbound drafts do not send until both approvals and the channel flag", async () => {
  const draft = approveOutbound(approveOutbound(draftOutbound("whatsapp", "msg-1", "שלום"), "shai"), "nadav");
  assert.equal(sendAllowed({ ...draft, nadav: false }, true).ok, false);
  assert.equal(sendAllowed(draftOutbound("sms", "sms-1", "שלום"), true).ok, false);
  let calls = 0;
  const previous = process.env.OFFICE_GREENAPI_SEND;
  const previousUrl = process.env.GREEN_API_URL;
  const previousId = process.env.GREEN_API_INSTANCE_ID;
  const previousToken = process.env.GREEN_API_TOKEN;
  process.env.OFFICE_GREENAPI_SEND = "1";
  process.env.GREEN_API_URL = "https://api.greenapi.com";
  process.env.GREEN_API_INSTANCE_ID = "1234";
  process.env.GREEN_API_TOKEN = "green-round11-token";
  try {
    const held = await sendGreenMessage({
      chatId: "972500000000@c.us",
      message: draft.text,
      idempotencyKey: draft.id,
      allowLive: sendAllowed({ ...draft, nadav: false }, true).ok,
      sleep,
      fetchImpl: async () => {
        calls += 1;
        return new Response("{}", { status: 200 });
      },
    });
    assert.equal(held.audit.mode, "sandbox");
    assert.equal(calls, 0);
    const sent = await sendGreenMessage({
      chatId: "972500000000@c.us",
      message: draft.text,
      idempotencyKey: draft.id,
      allowLive: sendAllowed(draft, true).ok,
      sleep,
      fetchImpl: async (url, init) => {
        calls += 1;
        assert.equal(String(url).includes("green-round11-token"), true);
        assert.equal(new Headers(init?.headers).get("Idempotency-Key"), "msg-1");
        return new Response(JSON.stringify({ idMessage: "m1" }), { status: 200 });
      },
    });
    assert.equal(sent.value.idMessage, "m1");
    assert.equal(calls, 1);
  } finally {
    if (previous == null) delete process.env.OFFICE_GREENAPI_SEND;
    else process.env.OFFICE_GREENAPI_SEND = previous;
    if (previousUrl == null) delete process.env.GREEN_API_URL;
    else process.env.GREEN_API_URL = previousUrl;
    if (previousId == null) delete process.env.GREEN_API_INSTANCE_ID;
    else process.env.GREEN_API_INSTANCE_ID = previousId;
    if (previousToken == null) delete process.env.GREEN_API_TOKEN;
    else process.env.GREEN_API_TOKEN = previousToken;
  }
});

test("SUMIT stays a draft and Meckano does not invent an endpoint", async () => {
  const previous = process.env.OFFICE_SUMIT_EMAIL;
  const previousCompany = process.env.SUMIT_COMPANY_ID;
  const previousKey = process.env.SUMIT_API_KEY;
  process.env.OFFICE_SUMIT_EMAIL = "1";
  process.env.SUMIT_COMPANY_ID = "10";
  process.env.SUMIT_API_KEY = "sumit-round11-key";
  const previousMeckano = process.env.OFFICE_MECKANO_READ;
  process.env.OFFICE_MECKANO_READ = "1";
  process.env.MECKANO_API_KEY = "meckano-round11-key";
  delete process.env.MECKANO_API_BASE;
  let meckanoCalls = 0;
  try {
    let body = "";
    const email = await sendSumitEmail({
      customerName: "לקוח לדוגמה",
      email: "office@example.com",
      description: "חבילה",
      amount: 100,
      idempotencyKey: "sum-1",
      allowLive: true,
      sleep,
      fetchImpl: async (_url, init) => {
        body = String(init?.body);
        return new Response(JSON.stringify({ Data: { DocumentID: 7 } }), { status: 200 });
      },
    });
    assert.equal(email.value.sent, false);
    assert.match(body, /"IsDraft":true/);
    assert.equal(body.includes("SendByEmail"), false);
    const hours = await readMeckanoHours({
      workerKey: "shalev",
      from: "2026-12-01",
      to: "2026-12-08",
      idempotencyKey: "hours-1",
      allowLive: true,
      sleep,
      fetchImpl: async () => {
        meckanoCalls += 1;
        return new Response("{}", { status: 200 });
      },
    });
    assert.equal(hours.audit.mode, "sandbox");
    assert.equal(hours.value.hours, 6.5);
    assert.equal(meckanoCalls, 0);
    const card = await sms2010FillCard({ customerLast4: "1234", fields: ["שם"], idempotencyKey: "card-1" });
    assert.equal(card.value.wrote, false);
  } finally {
    if (previous == null) delete process.env.OFFICE_SUMIT_EMAIL;
    else process.env.OFFICE_SUMIT_EMAIL = previous;
    if (previousCompany == null) delete process.env.SUMIT_COMPANY_ID;
    else process.env.SUMIT_COMPANY_ID = previousCompany;
    if (previousKey == null) delete process.env.SUMIT_API_KEY;
    else process.env.SUMIT_API_KEY = previousKey;
    if (previousMeckano == null) delete process.env.OFFICE_MECKANO_READ;
    else process.env.OFFICE_MECKANO_READ = previousMeckano;
    delete process.env.MECKANO_API_KEY;
  }
});
