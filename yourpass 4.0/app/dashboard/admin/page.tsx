"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { Loader } from "@/components/ui/loader";
import { getDashboardPathForRole } from "@/lib/auth-routes";

/**
 * Espace admin : même tableau de bord que l'organisateur (gestion événements).
 * Redirige si l'utilisateur n'est pas admin.
 */
export default function AdminDashboardPage() {
  const { user, profile, loading, hasRole } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace("/auth/login");
      return;
    }

    if (!profile) return;

    if (!hasRole(["admin"])) {
      router.replace(getDashboardPathForRole(profile.role));
      return;
    }

    router.replace("/dashboard/admin/causes");
  }, [loading, user, profile, hasRole, router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader size="lg" />
    </div>
  );
}
