const SESSION_PATH = "/api/auth/superadmin/session";

async function parseJsonResponse(response: Response): Promise<{ authenticated?: boolean }> {
  try {
    return (await response.json()) as { authenticated?: boolean };
  } catch {
    return {};
  }
}

export async function fetchSuperAdminSession(): Promise<boolean> {
  const response = await fetch(SESSION_PATH, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) return false;
  const data = await parseJsonResponse(response);
  return data.authenticated === true;
}

export async function loginSuperAdmin(
  username: string,
  password: string,
): Promise<boolean> {
  const response = await fetch("/api/auth/superadmin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ username, password }),
  });

  return response.ok;
}

export async function logoutSuperAdmin(): Promise<void> {
  await fetch("/api/auth/superadmin/logout", {
    method: "POST",
    credentials: "include",
  });
}
