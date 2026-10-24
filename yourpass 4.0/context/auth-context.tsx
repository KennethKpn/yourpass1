"use client";

import * as React from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase, UserRole, SignUpResult } from "@/lib/supabase";
import { getDashboardPathForRole } from "@/lib/auth-routes";
import { Profile } from "@/types";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  role: UserRole | null;
  signIn: (email: string, password: string) => Promise<string>;
  signUp: (
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    role?: UserRole
  ) => Promise<SignUpResult>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  hasRole: (roles: UserRole[]) => boolean;
  refreshProfile: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextType | undefined>(undefined);

function resolveRoleFromUser(user: User, fallback: UserRole = "user"): UserRole {
  const meta = user.user_metadata?.role;
  if (meta === "user" || meta === "organizer" || meta === "admin") {
    return meta;
  }
  return fallback;
}

async function ensureProfile(user: User, role: UserRole = "user"): Promise<Profile | null> {
  const resolvedRole = resolveRoleFromUser(user, role);
  
  // Check if profile already exists
  const existing = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (existing.data) {
    return existing.data as Profile;
  }

  if (existing.error) {
    console.error("Error fetching profile:", existing.error);
    return null;
  }

  const firstname =
    user.user_metadata?.firstname ??
    user.user_metadata?.given_name ??
    "";
  const lastname =
    user.user_metadata?.lastname ??
    user.user_metadata?.family_name ??
    "";

  const { error: profileError } = await supabase.from("profiles").insert({
    id: user.id,
    firstname,
    lastname,
    email: user.email ?? "",
    role: resolvedRole,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  if (profileError) {
    console.error("Error creating profile:", profileError);
    // Check if profile was created by another request (race condition)
    const retry = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();
    
    if (retry.data) {
      return retry.data as Profile;
    }
    return null;
  }

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return (data as Profile | null) ?? null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(null);
  const [session, setSession] = React.useState<Session | null>(null);
  const [profile, setProfile] = React.useState<Profile | null>(null);
  const [loading, setLoading] = React.useState(true);

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();

      if (error) {
        console.error("Error fetching profile:", error);
        return null;
      }

      return data as Profile | null;
    } catch (err) {
      console.error("Error fetching profile:", err);
      return null;
    }
  };

  const loadUserProfile = async (currentUser: User) => {
    let userProfile = await fetchProfile(currentUser.id);
    if (!userProfile) {
      userProfile = await ensureProfile(currentUser);
    }
    setProfile(userProfile);
  };

  React.useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session: initialSession } }) => {
      setSession(initialSession);
      setUser(initialSession?.user ?? null);

      if (initialSession?.user) {
        await loadUserProfile(initialSession.user);
      }

      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);

      if (nextSession?.user) {
        await loadUserProfile(nextSession.user);
      } else {
        setProfile(null);
      }

      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string): Promise<string> => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    if (!data.session) {
      throw new Error(
        "Connexion impossible. Vérifiez que votre email est confirmé."
      );
    }

    setSession(data.session);
    setUser(data.session.user);
    setLoading(false);

    let userProfile = await fetchProfile(data.session.user.id);
    if (!userProfile) {
      userProfile = await ensureProfile(
        data.session.user,
        resolveRoleFromUser(data.session.user)
      );
    }
    setProfile(userProfile);

    return getDashboardPathForRole(userProfile?.role);
  };

  const signUp = async (
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    role: UserRole = "user"
  ): Promise<SignUpResult> => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          firstname: firstName,
          lastname: lastName,
          role,
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) throw error;

    const needsEmailConfirmation = !data.session;

    if (data.session?.user) {
      await ensureProfile(data.session.user, role);
      await loadUserProfile(data.session.user);
    }

    return { needsEmailConfirmation };
  };

  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) throw error;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setProfile(null);
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    });
    if (error) throw error;
  };

  const updatePassword = async (password: string) => {
    const { error } = await supabase.auth.updateUser({
      password,
    });
    if (error) throw error;
  };

  const hasRole = (roles: UserRole[]) => {
    return profile ? roles.includes(profile.role) : false;
  };

  const refreshProfile = async () => {
    if (user) {
      const userProfile = await fetchProfile(user.id);
      setProfile(userProfile);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        loading,
        role: profile?.role ?? null,
        signIn,
        signUp,
        signInWithGoogle,
        signOut,
        resetPassword,
        updatePassword,
        hasRole,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
