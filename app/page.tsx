"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthRedirectPath, useAuthReady } from "@/lib/use-auth-ready";

export default function Home() {
  const router = useRouter();
  const authReady = useAuthReady();
  const path = useAuthRedirectPath();

  useEffect(() => {
    if (authReady && path) {
      router.replace(path);
    }
  }, [authReady, path, router]);

  return null;
}
