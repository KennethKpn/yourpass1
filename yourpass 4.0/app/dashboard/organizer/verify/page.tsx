"use client";

import * as React from "react";
import { useOrganizerAccess } from "@/hooks/use-organizer-access";
import { useToast } from "@/context/toast-context";
import { EventService } from "@/services/event-service";
import { Event } from "@/types";
import { QrScanner } from "@/components/verification/qr-scanner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Loader } from "@/components/ui/loader";
import type { VerifyTicketStatus } from "@/app/api/tickets/verify/route";
import {
  ScanLine,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  User,
  Calendar,
  MapPin,
} from "lucide-react";

interface VerifyTicketInfo {
  id: string;
  customerName: string;
  email?: string;
  ticketType: string;
  amount: number;
  status: string;
  eventTitle: string;
  eventDate?: string;
  eventVenue?: string;
}

interface VerifyHistoryItem {
  id: string;
  at: string;
  success: boolean;
  message: string;
  customerName?: string;
  eventTitle?: string;
}

export default function VerifyPage() {
  const { user, loading: accessLoading, ready } = useOrganizerAccess();
  const { addToast } = useToast();
  const [events, setEvents] = React.useState<Event[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [selectedEventId, setSelectedEventId] = React.useState("all");
  const [manualCode, setManualCode] = React.useState("");
  const [verifying, setVerifying] = React.useState(false);
  const [scanPaused, setScanPaused] = React.useState(false);
  const [lastResult, setLastResult] = React.useState<{
    success: boolean;
    status: VerifyTicketStatus;
    message: string;
    ticket?: VerifyTicketInfo;
  } | null>(null);
  const [history, setHistory] = React.useState<VerifyHistoryItem[]>([]);

  React.useEffect(() => {
    if (ready && user) loadEvents();
  }, [ready, user]);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const data = await EventService.getEventsByOrganizer(user!.id);
      setEvents(data);
    } catch (e) {
      console.error(e);
      addToast({
        type: "error",
        title: "Erreur",
        message: "Impossible de charger vos événements",
      });
    } finally {
      setLoading(false);
    }
  };

  const verifyCode = async (code: string) => {
    if (!code.trim() || verifying) return;

    setVerifying(true);
    setScanPaused(true);

    try {
      const res = await fetch("/api/tickets/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim(),
          eventId: selectedEventId === "all" ? undefined : selectedEventId,
          markUsed: true,
        }),
      });

      const data = await res.json();
      setLastResult({
        success: data.success,
        status: data.status,
        message: data.message,
        ticket: data.ticket,
      });

      setHistory((prev) => [
        {
          id: `${Date.now()}`,
          at: new Date().toISOString(),
          success: data.success,
          message: data.message,
          customerName: data.ticket?.customerName,
          eventTitle: data.ticket?.eventTitle,
        },
        ...prev.slice(0, 19),
      ]);

      if (data.success) {
        addToast({
          type: "success",
          title: "Entrée validée",
          message: data.message,
        });
      } else {
        addToast({
          type: data.status === "used" ? "warning" : "error",
          title: "Vérification refusée",
          message: data.message,
        });
      }
    } catch {
      addToast({
        type: "error",
        title: "Erreur",
        message: "Échec de la vérification",
      });
    } finally {
      setVerifying(false);
      setTimeout(() => setScanPaused(false), 2500);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    verifyCode(manualCode);
    setManualCode("");
  };

  if (accessLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader size="lg" />
      </div>
    );
  }

  const resultStyles: Record<
    string,
    { bg: string; icon: React.ReactNode; border: string }
  > = {
    valid: {
      bg: "bg-green-500/10",
      border: "border-green-500/30",
      icon: <CheckCircle2 className="h-12 w-12 text-green-500" />,
    },
    used: {
      bg: "bg-yellow-500/10",
      border: "border-yellow-500/30",
      icon: <AlertTriangle className="h-12 w-12 text-yellow-500" />,
    },
    wrong_event: {
      bg: "bg-orange-500/10",
      border: "border-orange-500/30",
      icon: <AlertTriangle className="h-12 w-12 text-orange-500" />,
    },
    default: {
      bg: "bg-red-500/10",
      border: "border-red-500/30",
      icon: <XCircle className="h-12 w-12 text-red-500" />,
    },
  };

  const style =
    lastResult &&
    (lastResult.success
      ? resultStyles.valid
      : resultStyles[lastResult.status] || resultStyles.default);

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          <ScanLine className="h-8 w-8 text-primary" />
          Vérification à l&apos;entrée
        </h1>
        <p className="text-muted-foreground">
          Scannez le QR code du billet pour valider l&apos;accès à l&apos;événement
        </p>
      </div>

      <Card className="shadow-premium mb-6">
        <CardHeader>
          <CardTitle className="text-lg">Événement actif</CardTitle>
          <CardDescription>
            Limitez la vérification à un événement précis (recommandé)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
          >
            <option value="all">Tous mes événements</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.title} — {new Date(ev.date).toLocaleDateString("fr-FR")}
              </option>
            ))}
          </Select>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <Card className="shadow-premium">
          <CardHeader>
            <CardTitle>Scanner QR</CardTitle>
            <CardDescription>Utilisez la caméra arrière du téléphone</CardDescription>
          </CardHeader>
          <CardContent>
            {verifying ? (
              <div className="flex justify-center py-12">
                <Loader size="lg" />
              </div>
            ) : (
              <QrScanner onScan={verifyCode} paused={scanPaused} />
            )}
          </CardContent>
        </Card>

        <Card className="shadow-premium">
          <CardHeader>
            <CardTitle>Saisie manuelle</CardTitle>
            <CardDescription>Collez le contenu du QR ou l&apos;ID billet</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <Input
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder='{"t":"YP-..."} ou code billet'
                className="font-mono text-sm"
              />
              <Button
                type="submit"
                variant="gradient"
                className="w-full"
                disabled={verifying || !manualCode.trim()}
              >
                Vérifier
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {lastResult && style && (
        <Card
          className={`shadow-premium-lg mb-6 border-2 ${style.border} ${style.bg} animate-in fade-in zoom-in-95 duration-300`}
        >
          <CardContent className="p-8 text-center space-y-4">
            <div className="flex justify-center">{style.icon}</div>
            <p className="text-xl font-semibold">{lastResult.message}</p>
            {lastResult.ticket && (
              <div className="text-left max-w-md mx-auto space-y-2 pt-4 border-t border-border/50">
                <p className="flex items-center gap-2 font-medium">
                  <User className="h-4 w-4 text-primary" />
                  {lastResult.ticket.customerName}
                </p>
                <p className="text-sm text-muted-foreground">
                  {lastResult.ticket.eventTitle} · {lastResult.ticket.ticketType.toUpperCase()}
                </p>
                {lastResult.ticket.eventDate && (
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    {new Date(lastResult.ticket.eventDate).toLocaleDateString("fr-FR")}
                  </p>
                )}
                {lastResult.ticket.eventVenue && (
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    {lastResult.ticket.eventVenue}
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {history.length > 0 && (
        <Card className="shadow-premium">
          <CardHeader>
            <CardTitle>Dernières vérifications</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {history.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/50 text-sm"
              >
                <div>
                  <p className="font-medium">
                    {item.customerName || "—"} · {item.eventTitle || "Événement"}
                  </p>
                  <p className="text-muted-foreground">{item.message}</p>
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {new Date(item.at).toLocaleTimeString("fr-FR")}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
