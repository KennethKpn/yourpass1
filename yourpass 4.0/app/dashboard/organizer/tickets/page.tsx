"use client";

import * as React from "react";
import { useOrganizerAccess } from "@/hooks/use-organizer-access";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Loader } from "@/components/ui/loader";
import { EventService } from "@/services/event-service";
import { TicketService } from "@/services/ticket-service";
import { Event } from "@/types";
import { 
  Ticket, 
  Search, 
  Download, 
  Filter,
  Calendar,
  User,
  DollarSign,
  CheckCircle,
  Clock,
  XCircle
} from "lucide-react";

interface Sale {
  id: string;
  eventName: string;
  buyerName: string;
  buyerEmail: string;
  ticketType: "standard" | "vip";
  amount: number;
  status: "valid" | "used" | "expired";
  purchaseDate: string;
}

export default function TicketsPage() {
  const { user, loading: accessLoading, ready } = useOrganizerAccess();
  const [loading, setLoading] = React.useState(true);
  const [events, setEvents] = React.useState<Event[]>([]);
  const [sales, setSales] = React.useState<Sale[]>([]);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [eventFilter, setEventFilter] = React.useState("all");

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
      setSales(
        tickets.map((t) => ({
          id: t.id,
          eventName: t.event?.title || "Événement",
          buyerName: t.customer_name || "Client",
          buyerEmail: t.user_email || "—",
          ticketType: t.ticket_type,
          amount: t.amount,
          status:
            t.status === "pending"
              ? "valid"
              : (t.status as "valid" | "used" | "expired"),
          purchaseDate: t.purchased_at,
        }))
      );
    } catch (error) {
      console.error("Error loading tickets:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSales = sales.filter(sale => {
    const matchesSearch = sale.buyerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         sale.buyerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         sale.eventName.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || sale.status === statusFilter;
    const matchesEvent = eventFilter === "all" || sale.eventName === eventFilter;
    
    return matchesSearch && matchesStatus && matchesEvent;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "valid":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "used":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case "expired":
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "valid":
        return "Valide";
      case "used":
        return "Utilisé";
      case "expired":
        return "Expiré";
      default:
        return status;
    }
  };

  if (accessLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader size="lg" />
      </div>
    );
  }

  const totalRevenue = sales.reduce((sum, sale) => sum + sale.amount, 0);
  const validTickets = sales.filter(s => s.status === "valid").length;
  const usedTickets = sales.filter(s => s.status === "used").length;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
        <h1 className="text-3xl font-bold mb-2">Billets</h1>
        <p className="text-muted-foreground">
          Gérez les billets vendus pour vos événements
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-300 delay-100">
        <Card className="shadow-premium">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Ticket className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Billets</p>
                <p className="text-2xl font-bold">{sales.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-premium">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-green-500/10 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Billets Valides</p>
                <p className="text-2xl font-bold">{validTickets}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-premium">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-yellow-500/10 rounded-lg">
                <DollarSign className="h-5 w-5 text-yellow-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Revenus</p>
                <p className="text-2xl font-bold">{totalRevenue.toLocaleString()} FCFA</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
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
              <div className="flex gap-2 w-full md:w-auto">
                <Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">Tous les statuts</option>
                  <option value="valid">Valide</option>
                  <option value="used">Utilisé</option>
                  <option value="expired">Expiré</option>
                </Select>
                <Select
                  value={eventFilter}
                  onChange={(e) => setEventFilter(e.target.value)}
                >
                  <option value="all">Tous les événements</option>
                  {events.map(event => (
                    <option key={event.id} value={event.title}>{event.title}</option>
                  ))}
                </Select>
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Exporter
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sales Table */}
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 delay-300">
        <Card className="shadow-premium">
          <CardHeader>
            <CardTitle>Ventes Récentes</CardTitle>
            <CardDescription>Liste des billets vendus</CardDescription>
          </CardHeader>
          <CardContent>
            {filteredSales.length === 0 ? (
              <div className="text-center py-12">
                <Ticket className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  {sales.length === 0 ? "Aucun billet vendu" : "Aucun résultat trouvé"}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left p-4 font-medium">Événement</th>
                      <th className="text-left p-4 font-medium">Acheteur</th>
                      <th className="text-left p-4 font-medium">Email</th>
                      <th className="text-left p-4 font-medium">Type</th>
                      <th className="text-left p-4 font-medium">Montant</th>
                      <th className="text-left p-4 font-medium">Statut</th>
                      <th className="text-left p-4 font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSales.map((sale) => (
                      <tr key={sale.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                        <td className="p-4 font-medium">{sale.eventName}</td>
                        <td className="p-4 flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gradient-premium flex items-center justify-center">
                            <span className="text-white text-xs font-semibold">
                              {sale.buyerName.charAt(0)}
                            </span>
                          </div>
                          {sale.buyerName}
                        </td>
                        <td className="p-4 text-muted-foreground">{sale.buyerEmail}</td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            sale.ticketType === "vip" 
                              ? "bg-yellow-500/10 text-yellow-500" 
                              : "bg-primary/10 text-primary"
                          }`}>
                            {sale.ticketType.toUpperCase()}
                          </span>
                        </td>
                        <td className="p-4 font-medium">{sale.amount.toLocaleString()} FCFA</td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            {getStatusIcon(sale.status)}
                            <span className="text-sm">{getStatusLabel(sale.status)}</span>
                          </div>
                        </td>
                        <td className="p-4 text-muted-foreground">
                          {new Date(sale.purchaseDate).toLocaleDateString("fr-FR")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
