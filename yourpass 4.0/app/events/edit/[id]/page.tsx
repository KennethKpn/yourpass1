"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useOrganizerAccess } from "@/hooks/use-organizer-access";
import { EventService } from "@/services/event-service";
import { EventForm, EventFormData } from "@/components/events/event-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader } from "@/components/ui/loader";
import { useToast } from "@/context/toast-context";
import { ArrowLeft } from "lucide-react";

export default function EditEventPage() {
  const params = useParams();
  const router = useRouter();
  const { user, ready, loading: accessLoading } = useOrganizerAccess();
  const { addToast } = useToast();
  const [loading, setLoading] = React.useState(true);
  const [initial, setInitial] = React.useState<EventFormData | null>(null);

  React.useEffect(() => {
    if (ready) loadEvent();
  }, [ready, params.id]);

  const loadEvent = async () => {
    try {
      const event = await EventService.getEventById(params.id as string);
      if (!event || (user && event.organizer_id !== user.id)) {
        router.push("/dashboard/organizer/events");
        return;
      }
      setInitial({
        title: event.title,
        description: event.description,
        image: event.image,
        date: event.date,
        time: event.time,
        location: event.location,
        venue: event.venue,
        price: event.price,
        vip_price: event.vip_price,
        category: event.category,
        featured: event.featured,
        total_tickets: event.total_tickets,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data: EventFormData) => {
    try {
      const current = await EventService.getEventById(params.id as string);
      const sold = current ? current.total_tickets - current.remaining_tickets : 0;
      const remaining = Math.max(0, data.total_tickets - sold);

      await EventService.updateEvent(params.id as string, {
        ...data,
        remaining_tickets: remaining,
        vip_price: data.vip_price || undefined,
      });
      addToast({ type: "success", title: "Mis à jour", message: "Événement enregistré." });
      router.push("/dashboard/organizer/events");
    } catch (err: unknown) {
      addToast({
        type: "error",
        title: "Erreur",
        message: err instanceof Error ? err.message : "Mise à jour impossible",
      });
    }
  };

  if (accessLoading || loading || !ready || !initial) {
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
            <CardTitle>Modifier l&apos;événement</CardTitle>
          </CardHeader>
          <CardContent>
            <EventForm initial={initial} onSubmit={handleSubmit} submitLabel="Enregistrer" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
