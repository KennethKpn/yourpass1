"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/auth-context";
import { useRouter } from "next/navigation";
import { TicketCard } from "@/components/cards/ticket-card";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Menu, LogOut, Ticket as TicketIcon, Calendar, Users, TrendingUp, Clock, MapPin, Star } from "lucide-react";
import { getDashboardPathForRole } from "@/lib/auth-routes";
import { TicketService } from "@/services/ticket-service";
import { EventService } from "@/services/event-service";
import { TicketWithEvent, Event } from "@/types";
import Link from "next/link";

export default function DashboardPage() {
  const { user, profile, signOut, loading, role } = useAuth();
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [tickets, setTickets] = useState<TicketWithEvent[]>([]);
  const [recommendedEvents, setRecommendedEvents] = useState<Event[]>([]);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/auth/login");
      return;
    }
    if (!loading && user && role && (role === "organizer" || role === "admin")) {
      router.replace(getDashboardPathForRole(role));
    }
  }, [loading, user, role, router]);

  useEffect(() => {
    if (user) {
      TicketService.getTicketsByUser(user.id, profile?.email || user.email).then(
        setTickets
      );
      // Charger les événements recommandés
      EventService.getFeaturedEvents().then(setRecommendedEvents).catch(() => {
        setRecommendedEvents([]);
      });
    }
  }, [user, profile]);

  const upcomingCount = tickets.filter(
    (t) => t.event?.date && new Date(t.event.date) >= new Date()
  ).length;
  const totalSpent = tickets.reduce((s, t) => s + t.amount, 0);
  const recentTickets = tickets.slice(0, 2);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
          <p className="mt-4 text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
          <p className="mt-4 text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  return (
    <div className="min-h-screen pt-16">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-16 left-0 right-0 bg-background border-b border-border z-40 px-4 py-3 flex items-center justify-between">
        <h1 className="font-semibold">Tableau de bord</h1>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsSidebarOpen(true)}
        >
          <Menu className="h-5 w-5" />
        </Button>
      </div>

      <div className="flex">
        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

        {/* Main Content */}
        <div className="flex-1 lg:ml-64 p-4 lg:p-8 mt-14 lg:mt-0">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">
              Bienvenue, {profile?.firstname || user.user_metadata?.firstname || "Utilisateur"}
            </h1>
            <p className="text-muted-foreground">
              Gérez vos billets et découvrez de nouveaux événements
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Billets achetés
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold flex items-center gap-2">
                  <TicketIcon className="h-6 w-6 text-primary" />
                  {tickets.length}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Événements à venir
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold flex items-center gap-2">
                  <Calendar className="h-6 w-6 text-primary" />
                  {upcomingCount}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total dépensé
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold flex items-center gap-2">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  {totalSpent.toLocaleString()} FCFA
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Statut compte
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold flex items-center gap-2">
                  <Users className="h-6 w-6 text-primary" />
                  Actif
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tickets Section */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Mes Billets</h2>
            {recentTickets.length === 0 ? (
              <Card className="p-8 text-center">
                <TicketIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-4">
                  Aucun billet pour le moment
                </p>
                <Link href="/events">
                  <Button>Parcourir les événements</Button>
                </Link>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {recentTickets.map((ticket) => (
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
                    onShowQr={() => router.push("/dashboard/tickets")}
                    onDownload={() => router.push("/dashboard/tickets")}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Recommended Events Section */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Événements recommandés</h2>
            {recommendedEvents.length === 0 ? (
              <Card className="p-8 text-center">
                <Star className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-4">
                  Aucun événement disponible pour le moment
                </p>
                <Link href="/events">
                  <Button>Voir tous les événements</Button>
                </Link>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {recommendedEvents.slice(0, 3).map((event) => (
                  <Card key={event.id} className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer" onClick={() => router.push(`/events/${event.id}`)}>
                    <div className="h-40 overflow-hidden">
                      <img 
                        src={event.image} 
                        alt={event.title} 
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold mb-2 line-clamp-1">{event.title}</h3>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                        <Calendar className="h-4 w-4" />
                        <span>{new Date(event.date).toLocaleDateString('fr-FR')}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                        <MapPin className="h-4 w-4" />
                        <span className="line-clamp-1">{event.location}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-primary">{event.price.toLocaleString()} FCFA</span>
                        <Button size="sm" variant="outline">Voir</Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div>
            <h2 className="text-2xl font-bold mb-4">Actions rapides</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                variant="outline"
                className="h-24 flex-col gap-2"
                onClick={() => router.push("/events")}
              >
                <TicketIcon className="h-6 w-6" />
                <span>Acheter des billets</span>
              </Button>
              <Button
                variant="outline"
                className="h-24 flex-col gap-2"
                onClick={() => router.push("/dashboard/tickets")}
              >
                <Calendar className="h-6 w-6" />
                <span>Voir tous les billets</span>
              </Button>
              <Button
                variant="outline"
                className="h-24 flex-col gap-2 text-destructive hover:text-destructive"
                onClick={handleSignOut}
              >
                <LogOut className="h-6 w-6" />
                <span>Déconnexion</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
