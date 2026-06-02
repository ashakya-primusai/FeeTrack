import { createHmac, timingSafeEqual } from "crypto";

export const SUPER_ADMIN_COOKIE = "feetrack_superadmin";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

function getSessionSecret(): string {
  const secret = process.env.SUPER_ADMIN_SESSION_SECRET;
  if (!secret) {
    throw new Error("SUPER_ADMIN_SESSION_SECRET is not configured.");
  }
  return secret;
}

function signPayload(payload: string): string {
  return createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
}

export function createSuperAdminToken(): string {
  const exp = Date.now() + MAX_AGE_SECONDS * 1000;
  const payload = `superadmin:${exp}`;
  return `${payload}.${signPayload(payload)}`;
}

export function verifySuperAdminToken(token: string): boolean {
  const dot = token.lastIndexOf(".");
  if (dot === -1) return false;

  const payload = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  if (!payload.startsWith("superadmin:")) return false;

  const exp = Number(payload.slice("superadmin:".length));
  if (!Number.isFinite(exp) || Date.now() > exp) return false;

  const expected = signPayload(payload);
  if (signature.length !== expected.length) return false;

  try {
    return timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expected),
    );
  } catch {
    return false;
  }
}

export function superAdminCookieMaxAge(): number {
  return MAX_AGE_SECONDS;
}

export function validateSuperAdminCredentials(
  username: string,
  password: string,
): boolean {
  const expectedUsername = process.env.SUPER_ADMIN_USERNAME;
  const expectedPassword = process.env.SUPER_ADMIN_PASSWORD;

  if (!expectedUsername || !expectedPassword) {
    return false;
  }

  const normalizedUsername = username.trim().toLowerCase();
  const normalizedExpected = expectedUsername.trim().toLowerCase();

  if (normalizedUsername !== normalizedExpected) {
    return false;
  }

  if (password.length !== expectedPassword.length) {
    return false;
  }

  try {
    return timingSafeEqual(
      Buffer.from(password),
      Buffer.from(expectedPassword),
    );
  } catch {
    return false;
  }
}

export function isSuperAdminAuthConfigured(): boolean {
  return Boolean(
    process.env.SUPER_ADMIN_USERNAME &&
      process.env.SUPER_ADMIN_PASSWORD &&
      process.env.SUPER_ADMIN_SESSION_SECRET,
  );
}
