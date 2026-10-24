"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOrganizerAccess } from "@/hooks/use-organizer-access";
import { EventService } from "@/services/event-service";
import { EventForm, EventFormData } from "@/components/events/event-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader } from "@/components/ui/loader";
import { useToast } from "@/context/toast-context";
import { ArrowLeft } from "lucide-react";

export default function CreateEventPage() {
  const router = useRouter();
  const { user, ready, loading } = useOrganizerAccess();
  const { addToast } = useToast();

  const handleSubmit = async (data: EventFormData) => {
    if (!user) return;
    try {
      await EventService.createEvent({
        ...data,
        organizer_id: user.id,
        remaining_tickets: data.total_tickets,
        vip_price: data.vip_price || undefined,
      });
      addToast({
        type: "success",
        title: "Événement créé",
        message: "Votre événement est maintenant visible.",
      });
      router.push("/dashboard/organizer/events");
    } catch (err: unknown) {
      addToast({
        type: "error",
        title: "Erreur",
        message: err instanceof Error ? err.message : "Création impossible",
      });
    }
  };

  if (loading || !ready) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-2xl">
        <Link
          href="/dashboard/organizer/events"
          className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Link>
        <Card>
          <CardHeader>
            <CardTitle>Créer un événement</CardTitle>
          </CardHeader>
          <CardContent>
            <EventForm onSubmit={handleSubmit} submitLabel="Créer l'événement" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
