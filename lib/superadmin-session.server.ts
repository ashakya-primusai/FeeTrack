import { cookies } from "next/headers";
import {
  SUPER_ADMIN_COOKIE,
  verifySuperAdminToken,
} from "./superadmin-token.server";

export {
  SUPER_ADMIN_COOKIE,
  createSuperAdminToken,
  isSuperAdminAuthConfigured,
  superAdminCookieMaxAge,
  validateSuperAdminCredentials,
} from "./superadmin-token.server";

export async function hasSuperAdminSession(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SUPER_ADMIN_COOKIE)?.value;
  if (!token) return false;
  return verifySuperAdminToken(token);
}
