const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

/** Demo factor only. Not a user secret and not stored in the database. */
export const DEMO_TOTP_SECRET = "ORSXG5DTORSXG5DT";

export function decodeBase32(input: string): Uint8Array {
  const clean = input.replace(/=+$/g, "").replace(/\s/g, "").toUpperCase();
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const char of clean) {
    const index = ALPHABET.indexOf(char);
    if (index < 0) throw new Error("invalid base32");
    value = (value << 5) | index;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((value >>> bits) & 0xff);
    }
  }
  return Uint8Array.from(bytes);
}

export async function hotp(secret: Uint8Array, counter: number): Promise<string> {
  const buffer = new ArrayBuffer(8);
  new DataView(buffer).setUint32(4, counter >>> 0);
  const bytes = new Uint8Array(secret);
  const key = await crypto.subtle.importKey("raw", bytes, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, buffer));
  const offset = mac[mac.length - 1] & 0x0f;
  const binary =
    ((mac[offset] & 0x7f) << 24) |
    (mac[offset + 1] << 16) |
    (mac[offset + 2] << 8) |
    mac[offset + 3];
  return String(binary % 1_000_000).padStart(6, "0");
}

export async function totp(secretBase32: string, at = Date.now(), stepSeconds = 30): Promise<string> {
  const counter = Math.floor(at / 1000 / stepSeconds);
  return hotp(decodeBase32(secretBase32), counter);
}

export async function totpMatches(code: string, secretBase32: string, at = Date.now()): Promise<boolean> {
  const cleaned = code.replace(/\s/g, "");
  if (!/^\d{6}$/.test(cleaned)) return false;
  for (const delta of [-30_000, 0, 30_000]) {
    if ((await totp(secretBase32, at + delta)) === cleaned) return true;
  }
  return false;
}
