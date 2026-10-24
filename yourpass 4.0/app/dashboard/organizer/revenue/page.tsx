"use client";

import * as React from "react";
import { useOrganizerAccess } from "@/hooks/use-organizer-access";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader } from "@/components/ui/loader";
import { EventService } from "@/services/event-service";
import { Event } from "@/types";
import { 
  DollarSign, 
  TrendingUp, 
  Calendar, 
  Download,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";

export default function RevenuePage() {
  const { user, loading: accessLoading, ready } = useOrganizerAccess();
  const [loading, setLoading] = React.useState(true);
  const [events, setEvents] = React.useState<Event[]>([]);
  const [revenueData, setRevenueData] = React.useState({
    totalRevenue: 0,
    thisMonthRevenue: 0,
    lastMonthRevenue: 0,
    totalTicketsSold: 0,
    averageTicketPrice: 0,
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

      // Calculate revenue data
      const totalRevenue = organizerEvents.reduce((sum, event) => {
        const sold = event.total_tickets - event.remaining_tickets;
        return sum + (sold * event.price);
      }, 0);

      const totalTicketsSold = organizerEvents.reduce((sum, event) => {
        return sum + (event.total_tickets - event.remaining_tickets);
      }, 0);

      const averageTicketPrice = totalTicketsSold > 0 ? totalRevenue / totalTicketsSold : 0;

      // Mock monthly data (in real app, this would come from database)
      const thisMonthRevenue = totalRevenue * 0.4;
      const lastMonthRevenue = totalRevenue * 0.3;

      setRevenueData({
        totalRevenue,
        thisMonthRevenue,
        lastMonthRevenue,
        totalTicketsSold,
        averageTicketPrice,
      });
    } catch (error) {
      console.error("Error loading revenue:", error);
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

  const monthlyGrowth = revenueData.lastMonthRevenue > 0
    ? ((revenueData.thisMonthRevenue - revenueData.lastMonthRevenue) / revenueData.lastMonthRevenue) * 100
    : 0;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
        <h1 className="text-3xl font-bold mb-2">Revenus</h1>
        <p className="text-muted-foreground">
          Analysez vos revenus et performances
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-300 delay-100">
        <RevenueCard
          title="Revenus Totaux"
          value={`${revenueData.totalRevenue.toLocaleString()} FCFA`}
          icon={<DollarSign className="h-5 w-5" />}
          trend="+15.2%"
          trendUp={true}
        />
        <RevenueCard
          title="Ce Mois"
          value={`${revenueData.thisMonthRevenue.toLocaleString()} FCFA`}
          icon={<Calendar className="h-5 w-5" />}
          trend={`${monthlyGrowth > 0 ? "+" : ""}${monthlyGrowth.toFixed(1)}%`}
          trendUp={monthlyGrowth > 0}
        />
        <RevenueCard
          title="Billets Vendus"
          value={revenueData.totalTicketsSold.toString()}
          icon={<TrendingUp className="h-5 w-5" />}
          trend="+8.5%"
          trendUp={true}
        />
        <RevenueCard
          title="Prix Moyen"
          value={`${Math.round(revenueData.averageTicketPrice).toLocaleString()} FCFA`}
          icon={<DollarSign className="h-5 w-5" />}
          trend="+2.1%"
          trendUp={true}
        />
      </div>

      {/* Revenue by Event */}
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 delay-200">
        <Card className="shadow-premium">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Revenus par Événement</CardTitle>
                <CardDescription>Détail des revenus par événement</CardDescription>
              </div>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Exporter
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {events.length === 0 ? (
              <div className="text-center py-12">
                <DollarSign className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  Aucun événement créé
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {events.map((event) => {
                  const sold = event.total_tickets - event.remaining_tickets;
                  const revenue = sold * event.price;
                  const percentage = (revenue / revenueData.totalRevenue) * 100;
                  
                  return (
                    <div key={event.id} className="flex items-center gap-4 p-4 rounded-lg border border-border hover:border-primary/50 transition-colors">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                        <img src={event.image} alt={event.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold truncate">{event.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {sold} billets vendus
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{revenue.toLocaleString()} FCFA</p>
                        <p className="text-sm text-muted-foreground">{percentage.toFixed(1)}%</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function RevenueCard({ 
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
