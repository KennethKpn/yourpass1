"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { ORGANIZER_ROLES } from "@/lib/auth-routes";

/** Attend la session + profil avant de vérifier le rôle organisateur/admin. */
export function useOrganizerAccess() {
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

    if (!profile) {
      return;
    }

    if (!hasRole(ORGANIZER_ROLES)) {
      router.replace("/dashboard");
      return;
    }

    setReady(true);
  }, [loading, user, profile, hasRole, router]);

  return {
    user,
    profile,
    ready,
    loading: loading || !ready,
  };
}
