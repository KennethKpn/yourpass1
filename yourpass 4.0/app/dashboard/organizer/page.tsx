"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useOrganizerAccess } from "@/hooks/use-organizer-access";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader } from "@/components/ui/loader";
import { EventService } from "@/services/event-service";
import { Event } from "@/types";
import { 
  Calendar, 
  Ticket, 
  DollarSign, 
  TrendingUp, 
  Users, 
  Plus,
  ScanLine,
  MoreVertical,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";

export default function OrganizerDashboard() {
  const router = useRouter();
  const { user, profile, loading: accessLoading, ready } = useOrganizerAccess();
  const [loading, setLoading] = React.useState(true);
  const [events, setEvents] = React.useState<Event[]>([]);
  const [stats, setStats] = React.useState({
    totalRevenue: 0,
    totalTicketsSold: 0,
    totalEvents: 0,
    activeEvents: 0,
  });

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

      // Calculate stats
      const totalRevenue = organizerEvents.reduce((sum, event) => {
        const sold = event.total_tickets - event.remaining_tickets;
        return sum + (sold * event.price);
      }, 0);

      const totalTicketsSold = organizerEvents.reduce((sum, event) => {
        return sum + (event.total_tickets - event.remaining_tickets);
      }, 0);

      const activeEvents = organizerEvents.filter(
        event => new Date(event.date) >= new Date()
      ).length;

      setStats({
        totalRevenue,
        totalTicketsSold,
        totalEvents: organizerEvents.length,
        activeEvents,
      });
    } catch (error) {
      console.error("Error loading dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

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
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-muted-foreground">
          Bienvenue, {profile?.firstname || "Organisateur"}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-300 delay-100">
        <StatCard
          title="Revenus Totaux"
          value={`${stats.totalRevenue.toLocaleString()} FCFA`}
          icon={<DollarSign className="h-5 w-5" />}
          trend="+12.5%"
          trendUp={true}
        />
        <StatCard
          title="Billets Vendus"
          value={stats.totalTicketsSold.toString()}
          icon={<Ticket className="h-5 w-5" />}
          trend="+8.2%"
          trendUp={true}
        />
        <StatCard
          title="Événements Créés"
          value={stats.totalEvents.toString()}
          icon={<Calendar className="h-5 w-5" />}
          trend="+2"
          trendUp={true}
        />
        <StatCard
          title="Événements Actifs"
          value={stats.activeEvents.toString()}
          icon={<TrendingUp className="h-5 w-5" />}
          trend={stats.activeEvents > 0 ? "Actifs" : "Aucun"}
          trendUp={stats.activeEvents > 0}
        />
      </div>

      {/* Main Content */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Active Events */}
        <div className="lg:col-span-2 animate-in fade-in slide-in-from-left-4 duration-300 delay-200">
          <Card className="shadow-premium">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Événements Actifs</CardTitle>
                  <CardDescription>Vos événements à venir</CardDescription>
                </div>
                <Button size="sm" onClick={() => router.push("/events/create")}>
                  <Plus className="h-4 w-4 mr-2" />
                  Nouvel Événement
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {events.length === 0 ? (
                <div className="text-center py-12">
                  <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground mb-4">
                    Aucun événement créé
                  </p>
                  <Button onClick={() => router.push("/events/create")}>
                    Créer votre premier événement
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {events.slice(0, 5).map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                  {events.length > 5 && (
                    <Button variant="outline" className="w-full">
                      Voir tous les événements
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats */}
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300 delay-300">
          <Card className="shadow-premium">
            <CardHeader>
              <CardTitle>Performance</CardTitle>
              <CardDescription>Métriques clés</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <MetricItem
                label="Taux de remplissage moyen"
                value="78%"
                trend="+5%"
                trendUp={true}
              />
              <MetricItem
                label="Revenus ce mois"
                value={`${Math.round(stats.totalRevenue * 0.3).toLocaleString()} FCFA`}
                trend="+15%"
                trendUp={true}
              />
              <MetricItem
                label="Billets vendus ce mois"
                value={Math.round(stats.totalTicketsSold * 0.4).toString()}
                trend="+12%"
                trendUp={true}
              />
            </CardContent>
          </Card>

          <Card className="shadow-premium">
            <CardHeader>
              <CardTitle>Actions Rapides</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" onClick={() => router.push("/dashboard/organizer/verify")}>
                <ScanLine className="h-4 w-4 mr-2" />
                Vérifier un billet (QR)
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => router.push("/events/create")}>
                <Plus className="h-4 w-4 mr-2" />
                Créer un événement
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => router.push("/events")}>
                <Calendar className="h-4 w-4 mr-2" />
                Voir tous les événements
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => router.push("/dashboard/organizer/attendees")}>
                <Users className="h-4 w-4 mr-2" />
                Gérer les participants
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatCard({ 
  title, 
  value, 
  icon, 
  trend, 
  trendUp 
}: { 
  title: string; 
  value: string; 
  icon: React.ReactNode; 
  trend: string; 
  trendUp: boolean;
}) {
  return (
    <Card className="shadow-premium hover:shadow-premium-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="p-2 bg-primary/10 rounded-lg">
            {icon}
          </div>
          <div className={`flex items-center text-sm ${trendUp ? "text-green-500" : "text-red-500"}`}>
            {trendUp ? <ArrowUpRight className="h-4 w-4 mr-1" /> : <ArrowDownRight className="h-4 w-4 mr-1" />}
            {trend}
          </div>
        </div>
        <p className="text-sm text-muted-foreground mb-1">{title}</p>
        <p className="text-2xl font-bold">{value}</p>
      </CardContent>
    </Card>
  );
}

function EventCard({ event }: { event: Event }) {
  const sold = event.total_tickets - event.remaining_tickets;
  const percentage = (sold / event.total_tickets) * 100;
  const isPast = new Date(event.date) < new Date();

  return (
    <div className="flex items-center gap-4 p-4 rounded-lg border border-border hover:border-primary/50 transition-colors cursor-pointer">
      <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted flex-shrink-0">
        <img src={event.image} alt={event.title} className="w-full h-full object-cover" />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold truncate">{event.title}</h4>
        <p className="text-sm text-muted-foreground">
          {new Date(event.date).toLocaleDateString("fr-FR")} • {event.location}
        </p>
        <div className="mt-2">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-muted-foreground">{sold} / {event.total_tickets} billets</span>
            <span className={isPast ? "text-muted-foreground" : "text-primary"}>{Math.round(percentage)}%</span>
          </div>
          <div className="w-full bg-muted rounded-full h-1.5">
            <div 
              className={`h-1.5 rounded-full transition-all ${isPast ? "bg-muted-foreground" : "bg-primary"}`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      </div>
      <Button variant="ghost" size="icon">
        <MoreVertical className="h-4 w-4" />
      </Button>
    </div>
  );
}

function MetricItem({ 
  label, 
  value, 
  trend, 
  trendUp 
}: { 
  label: string; 
  value: string; 
  trend: string; 
  trendUp: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="font-semibold">{value}</p>
      </div>
      <div className={`flex items-center text-sm ${trendUp ? "text-green-500" : "text-red-500"}`}>
        {trendUp ? <ArrowUpRight className="h-4 w-4 mr-1" /> : <ArrowDownRight className="h-4 w-4 mr-1" />}
        {trend}
      </div>
    </div>
  );
}
