import { NextResponse } from "next/server";
import { SUPER_ADMIN_COOKIE } from "@/lib/superadmin-session.server";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SUPER_ADMIN_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
  return response;
}
