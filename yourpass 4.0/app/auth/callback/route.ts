import { createServerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getDashboardPathForRole } from "@/lib/auth-routes";
import { UserRole } from "@/lib/supabase";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next");

  let redirectPath =
    nextParam && nextParam.startsWith("/") ? nextParam : "/dashboard";

  if (code) {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          },
        },
      }
    );

    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      const url = new URL("/auth/login", origin);
      url.searchParams.set("error", "oauth");
      return NextResponse.redirect(url);
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      const metaRole = user.user_metadata?.role;
      const role =
        (profile?.role as UserRole | undefined) ??
        (metaRole === "organizer" || metaRole === "admin" || metaRole === "user"
          ? metaRole
          : "user");

      redirectPath = getDashboardPathForRole(role);
    }
  }

  return NextResponse.redirect(`${origin}${redirectPath}`);
}
