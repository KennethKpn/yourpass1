"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/context/toast-context";
import { EventService } from "@/services/event-service";
import { Event } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader } from "@/components/ui/loader";
import { ArrowLeft, Ticket, Minus, Plus } from "lucide-react";

export default function CheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const { user, profile, loading: authLoading } = useAuth();
  const { addToast } = useToast();

  const [event, setEvent] = React.useState<Event | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [paying, setPaying] = React.useState(false);
  const [ticketType, setTicketType] = React.useState<"standard" | "vip">("standard");
  const [quantity, setQuantity] = React.useState(1);
  const [firstname, setFirstname] = React.useState("");
  const [lastname, setLastname] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");

  React.useEffect(() => {
    loadEvent();
  }, [params.id]);

  React.useEffect(() => {
    if (profile) {
      setFirstname(profile.firstname || "");
      setLastname(profile.lastname || "");
      setEmail(profile.email || user?.email || "");
    } else if (user?.email) {
      setEmail(user.email);
    }
  }, [profile, user]);

  const loadEvent = async () => {
    try {
      const data = await EventService.getEventById(params.id as string);
      if (!data || data.remaining_tickets === 0) {
        router.push(`/events/${params.id}`);
        return;
      }
      setEvent(data);
    } catch {
      router.push("/events");
    } finally {
      setLoading(false);
    }
  };

  const unitPrice =
    event && ticketType === "vip" && event.vip_price
      ? event.vip_price
      : event?.price || 0;

  const total = unitPrice * quantity;

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!event) return;

    if (quantity > event.remaining_tickets) {
      addToast({
        type: "error",
        title: "Stock insuffisant",
        message: `Il ne reste que ${event.remaining_tickets} place(s).`,
      });
      return;
    }

    setPaying(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: total,
          event_id: event.id,
          event_title: event.title,
          ticket_type: ticketType,
          quantity,
          user_id: user?.id,
          customer: {
            firstname,
            lastname,
            email,
            phone_number: phone || undefined,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Paiement impossible");

      if (data.payment_url) {
        window.location.href = data.payment_url;
      } else {
        throw new Error("URL de paiement manquante");
      }
    } catch (err: unknown) {
      addToast({
        type: "error",
        title: "Erreur",
        message: err instanceof Error ? err.message : "Erreur de paiement",
      });
      setPaying(false);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  if (!event) return null;

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-2xl">
        <Link
          href={`/events/${event.id}`}
          className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour à l&apos;événement
        </Link>

        <Card className="shadow-premium-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Ticket className="h-5 w-5 text-primary" />
              Acheter un billet
            </CardTitle>
            <p className="text-muted-foreground">{event.title}</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePay} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Type de billet</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setTicketType("standard")}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      ticketType === "standard"
                        ? "border-primary bg-primary/5"
                        : "border-border"
                    }`}
                  >
                    <p className="font-semibold">Standard</p>
                    <p className="text-sm text-muted-foreground">
                      {event.price.toLocaleString()} FCFA
                    </p>
                  </button>
                  {event.vip_price && (
                    <button
                      type="button"
                      onClick={() => setTicketType("vip")}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${
                        ticketType === "vip"
                          ? "border-primary bg-primary/5"
                          : "border-border"
                      }`}
                    >
                      <p className="font-semibold">VIP</p>
                      <p className="text-sm text-muted-foreground">
                        {event.vip_price.toLocaleString()} FCFA
                      </p>
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Quantité</label>
                <div className="flex items-center gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="text-xl font-bold w-8 text-center">{quantity}</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() =>
                      setQuantity((q) => Math.min(event.remaining_tickets, q + 1))
                    }
                    disabled={quantity >= event.remaining_tickets}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    {event.remaining_tickets} place(s) restante(s)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Prénom</label>
                  <Input
                    value={firstname}
                    onChange={(e) => setFirstname(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Nom</label>
                  <Input
                    value={lastname}
                    onChange={(e) => setLastname(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Email</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Téléphone (optionnel)</label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+229..."
                />
              </div>

              <div className="p-4 rounded-xl bg-muted/50 flex justify-between items-center">
                <span className="font-medium">Total</span>
                <span className="text-2xl font-bold text-primary">
                  {total.toLocaleString()} FCFA
                </span>
              </div>

              <Button
                type="submit"
                variant="gradient"
                className="w-full"
                size="lg"
                disabled={paying}
              >
                {paying ? <Loader size="sm" /> : "Payer avec FedaPay"}
              </Button>

              <p className="text-xs text-center text-muted-foreground">
                Paiement sécurisé · Vous recevrez votre billet par email avec QR code
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
