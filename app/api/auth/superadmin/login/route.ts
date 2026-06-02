import { NextResponse } from "next/server";
import {
  createSuperAdminToken,
  isSuperAdminAuthConfigured,
  superAdminCookieMaxAge,
  SUPER_ADMIN_COOKIE,
  validateSuperAdminCredentials,
} from "@/lib/superadmin-session.server";

export async function POST(request: Request) {
  if (!isSuperAdminAuthConfigured()) {
    return NextResponse.json(
      { error: "Super admin login is not configured on the server." },
      { status: 503 },
    );
  }

  let body: { username?: string; password?: string };
  try {
    body = (await request.json()) as { username?: string; password?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const username = body.username?.trim() ?? "";
  const password = body.password ?? "";

  if (!username || !password) {
    return NextResponse.json(
      { error: "Username and password are required." },
      { status: 400 },
    );
  }

  if (!validateSuperAdminCredentials(username, password)) {
    return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
  }

  const token = createSuperAdminToken();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SUPER_ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: superAdminCookieMaxAge(),
    path: "/",
  });

  return response;
}
