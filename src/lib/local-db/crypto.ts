import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), ".local-data");
const SECRET_FILE = path.join(DATA_DIR, "session.secret");

function getLocalSecret(): string {
  const g = globalThis as typeof globalThis & { __forLocalSecret?: string };
  if (g.__forLocalSecret) return g.__forLocalSecret;

  if (process.env.LOCAL_AUTH_SECRET?.trim()) {
    g.__forLocalSecret = process.env.LOCAL_AUTH_SECRET.trim();
    return g.__forLocalSecret;
  }

  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    if (fs.existsSync(SECRET_FILE)) {
      const existing = fs.readFileSync(SECRET_FILE, "utf8").trim();
      if (existing) {
        g.__forLocalSecret = existing;
        return existing;
      }
    }
    const generated = crypto.randomBytes(32).toString("hex");
    fs.writeFileSync(SECRET_FILE, generated, "utf8");
    g.__forLocalSecret = generated;
    return generated;
  } catch {
    g.__forLocalSecret = "flat-on-rent-localhost-dev-secret";
    return g.__forLocalSecret;
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export interface LocalSessionTokenPayload {
  userId: string;
  email: string;
  exp: number;
}

export function signSessionToken(payload: LocalSessionTokenPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getLocalSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token?: string | null): LocalSessionTokenPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getLocalSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as LocalSessionTokenPayload;
    if (!parsed.userId || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function signStorageUrlParams(
  bucket: string,
  storagePath: string,
  expiresInSeconds: number
): { exp: number; sig: string } {
  const exp = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const msg = `${bucket}:${storagePath}:${exp}`;
  const sig = crypto
    .createHmac("sha256", getLocalSecret())
    .update(msg)
    .digest("base64url");
  return { exp, sig };
}

export function verifyStorageUrlParams(
  bucket: string,
  storagePath: string,
  expStr: string,
  sig: string
): boolean {
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Math.floor(Date.now() / 1000) > exp) {
    return false;
  }
  const msg = `${bucket}:${storagePath}:${exp}`;
  const expectedSig = crypto
    .createHmac("sha256", getLocalSecret())
    .update(msg)
    .digest("base64url");
  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expectedBuf);
}
