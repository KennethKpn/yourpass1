"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useOrganizerAccess } from "@/hooks/use-organizer-access";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Loader } from "@/components/ui/loader";
import { EventService } from "@/services/event-service";
import { Event } from "@/types";
import { useToast } from "@/context/toast-context";
import { 
  Calendar, 
  Search, 
  Plus, 
  MoreVertical, 
  Edit, 
  Trash2,
  Eye,
  MapPin,
  Ticket,
  DollarSign
} from "lucide-react";

export default function EventsManagerPage() {
  const router = useRouter();
  const { user, loading: accessLoading, ready } = useOrganizerAccess();
  const { addToast } = useToast();
  const [loading, setLoading] = React.useState(true);
  const [events, setEvents] = React.useState<Event[]>([]);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (ready && user) {
      loadEvents();
    }
  }, [ready, user]);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const organizerEvents = await EventService.getEventsByOrganizer(user?.id || "");
      setEvents(organizerEvents);
    } catch (error) {
      console.error("Error loading events:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (eventId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cet événement ?")) return;

    try {
      setDeletingId(eventId);
      await EventService.deleteEvent(eventId);
      setEvents(events.filter(e => e.id !== eventId));
      addToast({
        type: "success",
        title: "Événement supprimé",
        message: "L'événement a été supprimé avec succès",
      });
    } catch (error) {
      console.error("Error deleting event:", error);
      addToast({
        type: "error",
        title: "Erreur",
        message: "Impossible de supprimer l'événement",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         event.location.toLowerCase().includes(searchQuery.toLowerCase());
    const eventDate = new Date(event.date);
    const now = new Date();
    
    if (statusFilter === "active") {
      return matchesSearch && eventDate >= now;
    } else if (statusFilter === "past") {
      return matchesSearch && eventDate < now;
    }
    return matchesSearch;
  });

  if (accessLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Mes Événements</h1>
            <p className="text-muted-foreground">
              Gérez tous vos événements
            </p>
          </div>
          <Button onClick={() => router.push("/events/create")}>
            <Plus className="h-4 w-4 mr-2" />
            Nouvel Événement
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 animate-in fade-in slide-in-from-bottom-4 duration-300 delay-100">
        <Card className="shadow-premium">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Rechercher..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">Tous les événements</option>
                <option value="active">Événements actifs</option>
                <option value="past">Événements passés</option>
              </Select>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Events List */}
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 delay-200">
        {filteredEvents.length === 0 ? (
          <Card className="shadow-premium">
            <CardContent className="text-center py-12">
              <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">
                {events.length === 0 ? "Aucun événement créé" : "Aucun événement trouvé"}
              </p>
              {events.length === 0 && (
                <Button onClick={() => router.push("/events/create")}>
                  Créer votre premier événement
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredEvents.map((event) => (
              <div key={event.id} className="animate-in fade-in slide-in-from-bottom-2 duration-200">
                <EventCard
                  event={event}
                  onView={() => router.push(`/events/${event.id}`)}
                  onEdit={() => router.push(`/events/edit/${event.id}`)}
                  onDelete={() => handleDelete(event.id)}
                  isDeleting={deletingId === event.id}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function EventCard({ 
  event, 
  onView, 
  onEdit, 
  onDelete, 
  isDeleting 
}: { 
  event: Event; 
  onView: () => void; 
  onEdit: () => void; 
  onDelete: () => void; 
  isDeleting: boolean;
}) {
  const sold = event.total_tickets - event.remaining_tickets;
  const revenue = sold * event.price;
  const percentage = (sold / event.total_tickets) * 100;
  const isPast = new Date(event.date) < new Date();

  return (
    <Card className="shadow-premium hover:shadow-premium-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start gap-6">
          {/* Image */}
          <div className="w-24 h-24 rounded-lg overflow-hidden bg-muted flex-shrink-0">
            <img src={event.image} alt={event.title} className="w-full h-full object-cover" />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="font-semibold text-lg mb-1">{event.title}</h3>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {new Date(event.date).toLocaleDateString("fr-FR")}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {event.location}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {isPast && (
                  <span className="px-2 py-1 bg-muted text-muted-foreground text-xs rounded-full">
                    Passé
                  </span>
                )}
                {event.featured && (
                  <span className="px-2 py-1 bg-yellow-500 text-white text-xs rounded-full">
                    À la une
                  </span>
                )}
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mt-4">
              <div>
                <p className="text-sm text-muted-foreground">Billets vendus</p>
                <p className="font-semibold flex items-center gap-1">
                  <Ticket className="h-4 w-4 text-primary" />
                  {sold} / {event.total_tickets}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Revenus</p>
                <p className="font-semibold flex items-center gap-1">
                  <DollarSign className="h-4 w-4 text-primary" />
                  {revenue.toLocaleString()} FCFA
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Remplissage</p>
                <p className="font-semibold">{percentage.toFixed(1)}%</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-4">
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all ${isPast ? "bg-muted-foreground" : "bg-primary"}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2">
            <Button variant="outline" size="sm" onClick={onView}>
              <Eye className="h-4 w-4 mr-2" />
              Voir
            </Button>
            <Button variant="outline" size="sm" onClick={onEdit}>
              <Edit className="h-4 w-4 mr-2" />
              Modifier
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onDelete}
              disabled={isDeleting}
              className="text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              {isDeleting ? "..." : "Supprimer"}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
