import { NextResponse } from "next/server";
import { createFedaPayTransaction } from "@/lib/fedapay";
import { createServerSupabase } from "@/lib/supabase-server";
import { createSupabaseAdmin } from "@/lib/supabase-admin";

export async function POST(request: Request) {
  try {
    // ✅ FAILLE 1 CORRIGÉE : Vérification de session obligatoire
    const supabase = await createServerSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Vous devez être connecté pour acheter un billet" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      event_id,
      ticket_type = "standard",
      quantity = 1,
      customer,
    } = body;

    if (!customer?.email || !event_id) {
      return NextResponse.json(
        { error: "Email et événement requis" },
        { status: 400 }
      );
    }

    const parsedQuantity = Math.max(1, parseInt(String(quantity), 10) || 1);

    // ✅ FAILLE 4 CORRIGÉE : Montant calculé depuis la BDD, pas depuis le client
    const admin = createSupabaseAdmin();
    const { data: event, error: eventError } = await admin
      .from("events")
      .select("id, title, price, vip_price, remaining_tickets, status")
      .eq("id", event_id)
      .maybeSingle();

    if (eventError || !event) {
      return NextResponse.json(
        { error: "Événement introuvable" },
        { status: 404 }
      );
    }

    if (event.status && event.status !== "published" && event.status !== "active") {
      return NextResponse.json(
        { error: "Cet événement n'est pas disponible à la vente" },
        { status: 400 }
      );
    }

    if (event.remaining_tickets !== null && event.remaining_tickets < parsedQuantity) {
      return NextResponse.json(
        { error: "Pas assez de billets disponibles" },
        { status: 400 }
      );
    }

    const unitPrice =
      ticket_type === "vip"
        ? (event.vip_price ?? event.price)
        : event.price;

    const totalAmount = unitPrice * parsedQuantity;

    // ✅ user_id toujours depuis la session, jamais depuis le body
    const result = await createFedaPayTransaction({
      amount: totalAmount,
      customer: {
        firstname: customer.firstname || "Client",
        lastname: customer.lastname || "YourPass",
        email: customer.email,
        phone_number: customer.phone_number,
      },
      event_id,
      event_title: event.title,
      ticket_type: ticket_type === "vip" ? "vip" : "standard",
      quantity: parsedQuantity,
      user_id: user.id, // Toujours depuis la session
    });

    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error("[checkout]", error);
    // ✅ Message d'erreur générique côté client
    return NextResponse.json(
      { error: "Une erreur est survenue lors de la création du paiement" },
      { status: 500 }
    );
  }
}
