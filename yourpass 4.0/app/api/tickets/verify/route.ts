import { NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase-admin";
import { createServerSupabase } from "@/lib/supabase-server";
import { parseQrPayload, escapeLikePattern } from "@/lib/ticket-utils";
import { ORGANIZER_ROLES } from "@/lib/auth-routes";
import { UserRole } from "@/lib/supabase";

export type VerifyTicketStatus =
  | "valid"
  | "used"
  | "expired"
  | "pending"
  | "not_found"
  | "unauthorized"
  | "wrong_event";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { code, eventId, markUsed = true } = body as {
      code?: string;
      eventId?: string;
      markUsed?: boolean;
    };

    if (!code?.trim()) {
      return NextResponse.json(
        { success: false, status: "not_found", message: "Code QR manquant" },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          status: "unauthorized",
          message: "Connectez-vous pour vérifier un billet",
        },
        { status: 401 }
      );
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    const role = profile?.role as UserRole | undefined;
    if (!role || !ORGANIZER_ROLES.includes(role)) {
      return NextResponse.json(
        {
          success: false,
          status: "unauthorized",
          message: "Accès réservé aux organisateurs",
        },
        { status: 403 }
      );
    }

    const parsed = parseQrPayload(code);
    if (!parsed?.ticketId) {
      return NextResponse.json({
        success: false,
        status: "not_found",
        message: "QR code invalide",
      });
    }

    const admin = createSupabaseAdmin();

    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        parsed.ticketId
      );

    let ticketQuery = admin.from("tickets").select(
      `
        id,
        user_id,
        user_email,
        customer_name,
        event_id,
        ticket_type,
        amount,
        status,
        payment_id,
        purchased_at,
        qr_payload,
        events (
          id,
          title,
          date,
          venue,
          location,
          organizer_id
        )
      `
    );

    if (isUuid) {
      ticketQuery = ticketQuery.eq("id", parsed.ticketId);
    } else {
      // ✅ FAILLE 5 CORRIGÉE : wildcards ILIKE échappés pour éviter l'injection
      const safeId = escapeLikePattern(parsed.ticketId);
      ticketQuery = ticketQuery.ilike("qr_payload", `%${safeId}%`);
    }

    const { data: ticket, error: ticketError } = await ticketQuery.maybeSingle();

    if (ticketError || !ticket) {
      return NextResponse.json({
        success: false,
        status: "not_found",
        message: "Billet introuvable",
      });
    }

    const event = Array.isArray(ticket.events) ? ticket.events[0] : ticket.events;
    if (!event) {
      return NextResponse.json({
        success: false,
        status: "not_found",
        message: "Événement associé introuvable",
      });
    }

    if (role !== "admin" && event.organizer_id !== user.id) {
      return NextResponse.json({
        success: false,
        status: "unauthorized",
        message: "Ce billet n'appartient pas à vos événements",
      });
    }

    if (eventId && ticket.event_id !== eventId) {
      return NextResponse.json({
        success: false,
        status: "wrong_event",
        message: "Ce billet est pour un autre événement",
        ticket: buildTicketResponse(ticket, event),
      });
    }

    const dbStatus = String(ticket.status);
    if (dbStatus === "used") {
      return NextResponse.json({
        success: false,
        status: "used",
        message: "Billet déjà utilisé à l'entrée",
        ticket: buildTicketResponse(ticket, event),
      });
    }

    if (dbStatus === "expired" || dbStatus === "cancelled") {
      return NextResponse.json({
        success: false,
        status: "expired",
        message: "Billet expiré ou annulé",
        ticket: buildTicketResponse(ticket, event),
      });
    }

    if (dbStatus === "pending") {
      return NextResponse.json({
        success: false,
        status: "pending",
        message: "Paiement non confirmé",
        ticket: buildTicketResponse(ticket, event),
      });
    }

    if (markUsed) {
      const { error: updateError } = await admin
        .from("tickets")
        .update({ status: "used" })
        .eq("id", ticket.id)
        .in("status", ["valid", "paid"]);

      if (updateError) {
        console.error("[verify] update:", updateError.message);
        return NextResponse.json(
          {
            success: false,
            status: "valid",
            message: "Billet valide mais enregistrement impossible",
          },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      status: markUsed ? "valid" : "valid",
      message: markUsed
        ? "Entrée autorisée — billet validé"
        : "Billet valide (non marqué comme utilisé)",
      ticket: buildTicketResponse(
        { ...ticket, status: markUsed ? "used" : ticket.status },
        event
      ),
    });
  } catch (err) {
    // ✅ Log interne uniquement, message générique au client
    console.error("[verify] erreur interne:", err instanceof Error ? err.constructor.name : "unknown");
    return NextResponse.json(
      {
        success: false,
        status: "not_found",
        message: "Une erreur est survenue lors de la vérification",
      },
      { status: 500 }
    );
  }
}

function buildTicketResponse(
  ticket: Record<string, unknown>,
  event: Record<string, unknown>
) {
  return {
    id: ticket.id,
    customerName: ticket.customer_name || "Client",
    email: ticket.user_email,
    ticketType: ticket.ticket_type,
    amount: ticket.amount,
    status: ticket.status,
    eventId: ticket.event_id,
    eventTitle: event.title,
    eventDate: event.date,
    eventVenue: event.venue,
    eventLocation: event.location,
  };
}
