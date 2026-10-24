import { supabase } from "@/lib/supabase";
import { Cause, CauseCategory, CauseStatus } from "@/types/donations";
import { fallbackCauses } from "@/content/donations/fallback-causes";

function mapCause(row: Record<string, unknown>): Cause {
  return {
    id: String(row.id),
    title: String(row.title),
    description: String(row.description),
    category: row.category as CauseCategory,
    subcategory: row.subcategory ? String(row.subcategory) : undefined,
    image: String(row.image || ""),
    goal_amount: Number(row.goal_amount),
    raised_amount: Number(row.raised_amount ?? 0),
    contributor_count: Number(row.contributor_count ?? 0),
    status: row.status as CauseStatus,
    created_by: row.created_by ? String(row.created_by) : null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

export class CauseService {
  static async getApprovedCauses(category?: CauseCategory): Promise<Cause[]> {
    try {
      let query = supabase
        .from("causes")
        .select("*")
        .eq("status", "approved")
        .order("created_at", { ascending: false });

      if (category) query = query.eq("category", category);

      const { data, error } = await query;
      if (error) throw error;
      if (!data?.length) return fallbackCauses.filter((c) => !category || c.category === category);
      return data.map(mapCause);
    } catch {
      return fallbackCauses.filter((c) => !category || c.category === category);
    }
  }

  static async getCauseById(id: string): Promise<Cause | null> {
    try {
      const { data, error } = await supabase
        .from("causes")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) throw error;
      if (data) return mapCause(data);

      return fallbackCauses.find((c) => c.id === id) ?? null;
    } catch {
      return fallbackCauses.find((c) => c.id === id) ?? null;
    }
  }

  static async getPendingCauses(): Promise<Cause[]> {
    const { data, error } = await supabase
      .from("causes")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return (data || []).map(mapCause);
  }

  static async getAllCausesForAdmin(): Promise<Cause[]> {
    const { data, error } = await supabase
      .from("causes")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return (data || []).map(mapCause);
  }

  static async proposeCause(input: {
    title: string;
    description: string;
    category: CauseCategory;
    subcategory?: string;
    image: string;
    goal_amount: number;
    created_by: string;
  }): Promise<Cause> {
    const { data, error } = await supabase
      .from("causes")
      .insert({
        ...input,
        status: "pending",
        raised_amount: 0,
        contributor_count: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    return mapCause(data);
  }

  static async updateCauseStatus(
    id: string,
    status: CauseStatus
  ): Promise<void> {
    const { error } = await supabase
      .from("causes")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) throw error;
  }
}
