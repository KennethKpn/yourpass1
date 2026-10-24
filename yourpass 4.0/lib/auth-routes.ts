import { UserRole } from "@/lib/supabase";

/** Chemin du tableau de bord selon le rôle après connexion. */
export function getDashboardPathForRole(
  role: UserRole | null | undefined
): string {
  if (role === "admin") {
    return "/dashboard/admin/causes";
  }
  if (role === "organizer") {
    return "/dashboard/organizer";
  }
  return "/dashboard";
}

export const ORGANIZER_ROLES: UserRole[] = ["organizer", "admin"];
