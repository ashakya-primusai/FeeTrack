import { NextResponse } from "next/server";
import { hasSuperAdminSession } from "@/lib/superadmin-session.server";

export async function GET() {
  try {
    const authenticated = await hasSuperAdminSession();
    return NextResponse.json({ authenticated });
  } catch {
    return NextResponse.json({ authenticated: false });
  }
}
