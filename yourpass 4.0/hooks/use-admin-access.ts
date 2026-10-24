"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";

export function useAdminAccess() {
  const { user, profile, loading, hasRole } = useAuth();
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (loading) {
      setReady(false);
      return;
    }
    if (!user) {
      router.replace("/auth/login");
      return;
    }
    if (!profile) return;
    if (!hasRole(["admin"])) {
      router.replace("/dashboard");
      return;
    }
    setReady(true);
  }, [loading, user, profile, hasRole, router]);

  return { user, profile, ready, loading: loading || !ready };
}
