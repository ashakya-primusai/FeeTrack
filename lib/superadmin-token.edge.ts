const SUPER_ADMIN_PREFIX = "superadmin:";

function encodeBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function signPayload(payload: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(payload),
  );
  return encodeBase64Url(new Uint8Array(signature));
}

export async function verifySuperAdminTokenEdge(
  token: string,
): Promise<boolean> {
  const secret = process.env.SUPER_ADMIN_SESSION_SECRET;
  if (!secret) return false;

  const dot = token.lastIndexOf(".");
  if (dot === -1) return false;

  const payload = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  if (!payload.startsWith(SUPER_ADMIN_PREFIX)) return false;

  const exp = Number(payload.slice(SUPER_ADMIN_PREFIX.length));
  if (!Number.isFinite(exp) || Date.now() > exp) return false;

  const expected = await signPayload(payload, secret);
  if (signature.length !== expected.length) return false;

  let mismatch = 0;
  for (let i = 0; i < signature.length; i++) {
    mismatch |= signature.charCodeAt(i) ^ expected.charCodeAt(i);
  }

  return mismatch === 0;
}

export const SUPER_ADMIN_COOKIE = "feetrack_superadmin";
