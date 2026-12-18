export interface LocalSessionTokenPayload {
  userId: string;
  email: string;
  role?: string;
  brokerApproved?: boolean;
  sessionEpoch?: number;
  exp: number;
}

const DEFAULT_LOCAL_SECRET = "flat-on-rent-localhost-session-key-v1";

function getSecretString(): string {
  return process.env.LOCAL_AUTH_SECRET?.trim() || DEFAULT_LOCAL_SECRET;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

async function importHmacKey() {
  const enc = new TextEncoder().encode(getSecretString());
  return globalThis.crypto.subtle.importKey(
    "raw",
    enc,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function signEdgeSessionToken(
  payload: LocalSessionTokenPayload
): Promise<string> {
  const encoded = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const key = await importHmacKey();
  const sigBuf = await globalThis.crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(encoded)
  );
  return `${encoded}.${toBase64Url(new Uint8Array(sigBuf))}`;
}

export async function verifyEdgeSessionToken(
  token?: string | null
): Promise<LocalSessionTokenPayload | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  try {
    const key = await importHmacKey();
    const valid = await globalThis.crypto.subtle.verify(
      "HMAC",
      key,
      fromBase64Url(sig) as BufferSource,
      new TextEncoder().encode(encoded)
    );
    if (!valid) return null;

    const parsed = JSON.parse(
      new TextDecoder().decode(fromBase64Url(encoded))
    ) as LocalSessionTokenPayload;

    if (!parsed.userId || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
