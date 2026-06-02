import { NextResponse, type NextRequest } from "next/server";
import {
  SUPER_ADMIN_COOKIE,
  verifySuperAdminTokenEdge,
} from "@/lib/superadmin-token.edge";

export async function middleware(request: NextRequest) {
  if (!request.nextUrl.pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SUPER_ADMIN_COOKIE)?.value;
  if (!token || !(await verifySuperAdminTokenEdge(token))) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
