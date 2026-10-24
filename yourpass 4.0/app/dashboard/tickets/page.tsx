"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import QRCode from "qrcode";
import { useAuth } from "@/context/auth-context";
import { TicketService } from "@/services/ticket-service";
import { TicketWithEvent } from "@/types";
import { TicketCard } from "@/components/cards/ticket-card";
import { QrModal } from "@/components/tickets/qr-modal";
import { Loader } from "@/components/ui/loader";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Ticket } from "lucide-react";
import { buildQrPayload, generateTicketCode } from "@/lib/ticket-utils";

export default function MyTicketsPage() {
  const { user, profile, loading: authLoading } = useAuth();
  const router = useRouter();
  const [tickets, setTickets] = useState<TicketWithEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [qrOpen, setQrOpen] = useState(false);
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [selected, setSelected] = useState<TicketWithEvent | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/auth/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (user) loadTickets();
  }, [user, profile]);

  const loadTickets = async () => {
    try {
      setLoading(true);
      const data = await TicketService.getTicketsByUser(
        user!.id,
        profile?.email || user?.email
      );
      setTickets(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const showQr = async (ticket: TicketWithEvent) => {
    setSelected(ticket);
    const payload =
      ticket.qr_payload ||
      buildQrPayload({
        ticketId: ticket.id,
        transactionId: ticket.payment_id || ticket.id,
        eventId: ticket.event_id,
        eventName: ticket.event?.title || "Événement",
        holderName: ticket.customer_name,
      });
    const url = await QRCode.toDataURL(payload);
    setQrUrl(url);
    setQrOpen(true);
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-4xl">
        <Link
          href="/dashboard"
          className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour au tableau de bord
        </Link>

        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          <Ticket className="h-8 w-8 text-primary" />
          Mes billets
        </h1>
        <p className="text-muted-foreground mb-8">
          {tickets.length} billet(s) au total
        </p>

        {tickets.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-border rounded-xl">
            <p className="text-muted-foreground mb-4">Vous n&apos;avez pas encore de billet</p>
            <Link href="/events">
              <Button variant="gradient">Découvrir les événements</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tickets.map((ticket) => (
              <TicketCard
                key={ticket.id}
                id={ticket.id}
                eventName={ticket.event?.title || "Événement"}
                eventDate={ticket.event?.date || ticket.purchased_at}
                eventVenue={ticket.event?.venue || ""}
                eventLocation={ticket.event?.location || ""}
                ticketType={ticket.ticket_type}
                price={ticket.amount}
                status={ticket.status === "pending" ? "valid" : ticket.status}
                onShowQr={() => showQr(ticket)}
                onDownload={() => showQr(ticket)}
              />
            ))}
          </div>
        )}
      </div>

      <QrModal
        isOpen={qrOpen}
        onClose={() => setQrOpen(false)}
        eventName={selected?.event?.title || ""}
        ticketId={selected?.id || generateTicketCode()}
        qrDataUrl={qrUrl}
      />
    </div>
  );
}
