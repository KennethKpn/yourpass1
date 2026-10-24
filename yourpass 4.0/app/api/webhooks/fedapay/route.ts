import { NextResponse } from "next/server";
import crypto from "crypto";
import QRCode from "qrcode";
import { Resend } from "resend";
import { createSupabaseAdmin } from "@/lib/supabase-admin";
import { buildQrPayload, generateTicketCode } from "@/lib/ticket-utils";
import { randomUUID } from "crypto";

export async function POST(request: Request) {
  const rawBody = await request.text();

  // ✅ FAILLE 3 CORRIGÉE : Le secret webhook est maintenant OBLIGATOIRE
  const WEBHOOK_SECRET = process.env.FEDAPAY_WEBHOOK_SECRET;
  if (!WEBHOOK_SECRET) {
    console.error("[webhook] FEDAPAY_WEBHOOK_SECRET non configuré — endpoint désactivé");
    return NextResponse.json(
      { error: "Configuration serveur invalide" },
      { status: 500 }
    );
  }

  // Vérification de la signature HMAC — toujours exécutée
  const signature =
    request.headers.get("x-fedapay-signature") ||
    request.headers.get("x-signature");

  if (!signature) {
    return NextResponse.json({ error: "Signature manquante" }, { status: 401 });
  }

  const expectedSig = crypto
    .createHmac("sha256", WEBHOOK_SECRET)
    .update(rawBody)
    .digest("hex");

  const provided = signature.replace("sha256=", "");

  try {
    if (
      !crypto.timingSafeEqual(
        Buffer.from(provided.padEnd(64, "0").slice(0, 64), "hex"),
        Buffer.from(expectedSig, "hex")
      )
    ) {
      return NextResponse.json({ error: "Signature invalide" }, { status: 401 });
    }
  } catch {
    return NextResponse.json({ error: "Signature invalide" }, { status: 401 });
  }

  let event: { name?: string; data?: { object?: Record<string, unknown> } & Record<string, unknown> };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }

  const eventName = event.name;
  const tx = (event.data?.object || event.data) as Record<string, unknown>;
  if (!eventName || !tx?.id) {
    return NextResponse.json({ error: "Événement invalide" }, { status: 400 });
  }

  const txId = String(tx.id);
  const metadata = (tx.custom_metadata as Record<string, string>) || {};
  const customer = tx.customer as { email?: string } | undefined;

  if (eventName !== "transaction.approved" && eventName !== "transaction.paid") {
    return NextResponse.json({ received: true });
  }

  try {
    const supabase = createSupabaseAdmin();

    if (metadata.type === "donation") {
      const causeId = metadata.cause_id;
      const amount = Number(tx.amount) || 0;
      const email = customer?.email || metadata.customer_email;

      await supabase
        .from("donations")
        .update({ status: "completed" })
        .eq("payment_id", txId);

      if (causeId && !String(causeId).startsWith("demo-")) {
        const { data: causeRow } = await supabase
          .from("causes")
          .select("raised_amount, contributor_count, title")
          .eq("id", causeId)
          .maybeSingle();

        if (causeRow) {
          await supabase
            .from("causes")
            .update({
              raised_amount: (causeRow.raised_amount || 0) + amount,
              contributor_count: (causeRow.contributor_count || 0) + 1,
              updated_at: new Date().toISOString(),
            })
            .eq("id", causeId);
        }
      }

      const resendKey = process.env.RESEND_API_KEY;
      if (resendKey && email) {
        const resend = new Resend(resendKey);
        await resend.emails.send({
          from: "YourPass <billetterie@yourpass.bj>",
          to: email,
          subject: `Merci pour votre don — ${metadata.cause_title || "YourPass"}`,
          html: `
            <div style="font-family:sans-serif;max-width:520px;margin:auto">
              <h2 style="color:#6366f1">Merci pour votre générosité</h2>
              <p>Votre don de <strong>${amount.toLocaleString()} FCFA</strong> a bien été reçu.</p>
              <p>Cause : <strong>${metadata.cause_title || "Solidarité YourPass"}</strong></p>
              <p>Ensemble, nous faisons la différence.</p>
            </div>
          `,
        });
      }

      return NextResponse.json({ received: true });
    }

    const resendKey = process.env.RESEND_API_KEY;
    const resend = resendKey ? new Resend(resendKey) : null;

    const eventId = metadata.event_id;
    const quantity = Math.max(1, parseInt(metadata.quantity || "1", 10));
    const ticketType = metadata.ticket_type === "vip" ? "vip" : "standard";
    const email = customer?.email || metadata.customer_email;
    const userId = metadata.user_id || null;
    const amount = Number(tx.amount) || 0;
    const unitAmount = Math.round(amount / quantity);

    const { data: eventRow } = await supabase
      .from("events")
      .select("title, date, venue, location")
      .eq("id", eventId)
      .maybeSingle();

    const eventTitle = eventRow?.title || metadata.event_title || "Événement";

    for (let i = 0; i < quantity; i++) {
      const ticketCode = generateTicketCode();
      const ticketId = randomUUID();
      const qrPayload = buildQrPayload({
        ticketId: ticketCode,
        transactionId: txId,
        eventId,
        eventName: eventTitle,
        holderName: metadata.customer_name,
      });

      const { error: insertError } = await supabase.from("tickets").insert({
        id: ticketId,
        user_id: userId || null,
        user_email: email,
        customer_name: metadata.customer_name || "Client",
        event_id: eventId,
        ticket_type: ticketType,
        amount: unitAmount,
        status: "valid",
        payment_id: txId,
        qr_payload: qrPayload,
        purchased_at: new Date().toISOString(),
      });

      if (insertError) {
        // ✅ Log serveur uniquement, pas d'exposition au client
        console.error("[webhook] insert ticket:", insertError.code);
      }
    }

    if (eventId) {
      const { data: stockRow } = await supabase
        .from("events")
        .select("remaining_tickets")
        .eq("id", eventId)
        .single();

      if (stockRow) {
        const remaining = Math.max(0, stockRow.remaining_tickets - quantity);
        await supabase
          .from("events")
          .update({ remaining_tickets: remaining })
          .eq("id", eventId);
      }
    }

    if (resend && email && eventRow) {
      const sampleQr = buildQrPayload({
        ticketId: generateTicketCode(),
        transactionId: txId,
        eventId,
        eventName: eventTitle,
        holderName: metadata.customer_name,
      });
      const qrDataUrl = await QRCode.toDataURL(sampleQr);

      await resend.emails.send({
        from: "YourPass <billetterie@yourpass.bj>",
        to: email,
        subject: `Votre billet — ${eventTitle}`,
        html: `
          <div style="font-family:sans-serif;max-width:520px;margin:auto">
            <h2 style="color:#6366f1">Merci pour votre achat !</h2>
            <p><strong>${eventTitle}</strong></p>
            <p>${eventRow.date} — ${eventRow.venue}, ${eventRow.location}</p>
            <p>Quantité : ${quantity} billet(s) · ${amount.toLocaleString()} FCFA</p>
            <p style="text-align:center"><img src="${qrDataUrl}" width="160" alt="QR" /></p>
            <p>Présentez ce QR code à l'entrée. Retrouvez vos billets sur votre compte YourPass.</p>
          </div>
        `,
      });
    }
  } catch (err) {
    // ✅ Log interne seulement, jamais exposé dans la réponse
    console.error("[webhook] erreur interne:", err instanceof Error ? err.code : "unknown");
  }

  return NextResponse.json({ received: true });
}
