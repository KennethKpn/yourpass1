import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase-server";
import { CauseCategory } from "@/types/donations";

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Connectez-vous pour proposer une cause" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { title, description, category, subcategory, image, goal_amount } =
      body;

    if (!title || !description || !category || !goal_amount) {
      return NextResponse.json(
        { error: "Champs obligatoires manquants" },
        { status: 400 }
      );
    }

    if (category !== "person" && category !== "charity_event") {
      return NextResponse.json({ error: "Catégorie invalide" }, { status: 400 });
    }

    const goal = parseInt(String(goal_amount), 10);
    if (goal < 50000) {
      return NextResponse.json(
        { error: "L'objectif minimum est de 50 000 FCFA" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("causes")
      .insert({
        title,
        description,
        category: category as CauseCategory,
        subcategory: subcategory || null,
        image: image || "/image video/welove.jpg",
        goal_amount: goal,
        raised_amount: 0,
        contributor_count: 0,
        status: "pending",
        created_by: user.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, cause: data });
  } catch (error) {
    console.error("[propose cause]", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Erreur serveur" },
      { status: 500 }
    );
  }
}
