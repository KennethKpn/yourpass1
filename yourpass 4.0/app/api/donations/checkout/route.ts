import { NextResponse } from "next/server";
import { createFedaPayDonation } from "@/lib/fedapay-donation";
import { createSupabaseAdmin } from "@/lib/supabase-admin";
import { createServerSupabase } from "@/lib/supabase-server";
import { randomUUID } from "crypto";

export async function POST(request: Request) {
  try {
    // ✅ Récupérer l'utilisateur connecté depuis la session (optionnel pour les dons anonymes)
    const supabase = await createServerSupabase();
    const {
      data: { user: sessionUser },
    } = await supabase.auth.getUser();

    const body = await request.json();
    const {
      cause_id,
      amount,
      customer,
      message,
      is_anonymous,
    } = body;
    // ✅ user_id toujours depuis la session, jamais depuis le body client
    const user_id = sessionUser?.id || null;

    if (!cause_id || !amount || !customer?.email) {
      return NextResponse.json(
        { error: "Cause, montant et email requis" },
        { status: 400 }
      );
    }

    const parsedAmount = parseInt(String(amount), 10);
    if (parsedAmount < 500) {
      return NextResponse.json(
        { error: "Le don minimum est de 500 FCFA" },
        { status: 400 }
      );
    }

    const supabase = createSupabaseAdmin();
    const { data: cause } = await supabase
      .from("causes")
      .select("id, title, status")
      .eq("id", cause_id)
      .maybeSingle();

    const isDemo = String(cause_id).startsWith("demo-");
    const causeTitle =
      cause?.title || body.cause_title || "Cause solidaire";
    if (cause && cause.status !== "approved") {
      return NextResponse.json(
        { error: "Cette cause n'est pas disponible pour les dons" },
        { status: 400 }
      );
    }

    const donationId = randomUUID();
    const result = await createFedaPayDonation({
      amount: parsedAmount,
      cause_id,
      cause_title: causeTitle,
      user_id,
      customer: {
        firstname: customer.firstname || "Donateur",
        lastname: customer.lastname || "YourPass",
        email: customer.email,
        phone_number: customer.phone_number,
      },
      message,
      is_anonymous,
    });

    if (!isDemo && cause) {
      await supabase.from("donations").insert({
        id: donationId,
        cause_id,
        user_id: user_id || null,
        donor_name: is_anonymous
          ? "Anonyme"
          : `${customer.firstname} ${customer.lastname}`.trim(),
        donor_email: customer.email,
        amount: parsedAmount,
        message: message || null,
        is_anonymous: Boolean(is_anonymous),
        payment_id: result.transaction_id,
        payment_provider: "fedapay",
        status: "pending",
        created_at: new Date().toISOString(),
      });
    }

    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    // ✅ Log interne uniquement, message générique au client
    console.error("[donation checkout]", error instanceof Error ? error.constructor.name : "unknown");
    return NextResponse.json(
      { error: "Une erreur est survenue lors du paiement" },
      { status: 500 }
    );
  }
}
