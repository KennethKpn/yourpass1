"use client";

import * as React from "react";
import { useOrganizerAccess } from "@/hooks/use-organizer-access";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader } from "@/components/ui/loader";
import { EventService } from "@/services/event-service";
import { TicketService } from "@/services/ticket-service";
import { Event } from "@/types";
import { 
  Users, 
  Search, 
  Download, 
  Mail,
  Phone,
  Calendar,
  MapPin,
  Ticket
} from "lucide-react";

interface Attendee {
  id: string;
  name: string;
  email: string;
  phone?: string;
  eventName: string;
  eventDate: string;
  eventLocation: string;
  ticketType: "standard" | "vip";
  purchaseDate: string;
}

export default function AttendeesPage() {
  const { user, loading: accessLoading, ready } = useOrganizerAccess();
  const [loading, setLoading] = React.useState(true);
  const [events, setEvents] = React.useState<Event[]>([]);
  const [attendees, setAttendees] = React.useState<Attendee[]>([]);
  const [searchQuery, setSearchQuery] = React.useState("");

  React.useEffect(() => {
    if (ready && user) {
      loadData();
    }
  }, [ready, user]);

  const loadData = async () => {
    try {
      setLoading(true);
      const organizerEvents = await EventService.getEventsByOrganizer(user?.id || "");
      setEvents(organizerEvents);

      const tickets = await TicketService.getTicketsByOrganizer(user?.id || "");
      setAttendees(
        tickets.map((t) => ({
          id: t.id,
          name: t.customer_name || "Client",
          email: t.user_email || "—",
          eventName: t.event?.title || "Événement",
          eventDate: t.event?.date || "",
          eventLocation: t.event?.location || "",
          ticketType: t.ticket_type,
          purchaseDate: t.purchased_at,
        }))
      );
    } catch (error) {
      console.error("Error loading attendees:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredAttendees = attendees.filter(attendee => {
    return attendee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           attendee.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
           attendee.eventName.toLowerCase().includes(searchQuery.toLowerCase());
  });

  if (accessLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader size="lg" />
      </div>
    );
  }

  const totalAttendees = attendees.length;
  const uniqueEvents = [...new Set(attendees.map(a => a.eventName))].length;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
        <h1 className="text-3xl font-bold mb-2">Participants</h1>
        <p className="text-muted-foreground">
          Gérez les participants à vos événements
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-300 delay-100">
        <Card className="shadow-premium">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Participants</p>
                <p className="text-2xl font-bold">{totalAttendees}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-premium">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-green-500/10 rounded-lg">
                <Calendar className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Événements</p>
                <p className="text-2xl font-bold">{uniqueEvents}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="mb-6 animate-in fade-in slide-in-from-bottom-4 duration-300 delay-200">
        <Card className="shadow-premium">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Rechercher par nom, email ou événement..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Exporter
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Attendees Grid */}
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 delay-300">
        <Card className="shadow-premium">
          <CardHeader>
            <CardTitle>Liste des Participants</CardTitle>
            <CardDescription>Tous les participants à vos événements</CardDescription>
          </CardHeader>
          <CardContent>
            {filteredAttendees.length === 0 ? (
              <div className="text-center py-12">
                <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  {attendees.length === 0 ? "Aucun participant" : "Aucun résultat trouvé"}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredAttendees.map((attendee) => (
                  <div key={attendee.id} className="p-4 rounded-lg border border-border hover:border-primary/50 transition-colors">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-premium flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-semibold">
                          {attendee.name.charAt(0)}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold mb-1">{attendee.name}</h4>
                        <div className="space-y-1 text-sm text-muted-foreground">
                          <div className="flex items-center gap-2">
                            <Mail className="h-3 w-3" />
                            <span className="truncate">{attendee.email}</span>
                          </div>
                          {attendee.phone && (
                            <div className="flex items-center gap-2">
                              <Phone className="h-3 w-3" />
                              <span>{attendee.phone}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-2">
                            <Calendar className="h-3 w-3" />
                            <span className="truncate">{attendee.eventName}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-3 w-3" />
                            <span className="truncate">{attendee.eventLocation}</span>
                          </div>
                        </div>
                        <div className="mt-3 flex items-center justify-between">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            attendee.ticketType === "vip" 
                              ? "bg-yellow-500/10 text-yellow-500" 
                              : "bg-primary/10 text-primary"
                          }`}>
                            {attendee.ticketType.toUpperCase()}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(attendee.purchaseDate).toLocaleDateString("fr-FR")}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
