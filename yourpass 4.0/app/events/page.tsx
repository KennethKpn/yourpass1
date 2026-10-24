"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EventCard } from "@/components/cards/event-card";
import { EventSkeleton } from "@/components/skeletons/event-skeleton";
import { EventService } from "@/services/event-service";
import { Event, EventFilters } from "@/types";
import { Search, Grid, List, Calendar, MapPin, X } from "lucide-react";

const staticEvents = [
  {
    id: "1",
    title: "WeLoveYa Festival",
    description: "La plus grande fête de la musique au Bénin",
    image: "/image video/welove.jpg",
    date: "2024-03-15",
    time: "18:00 - 23:00",
    location: "Cotonou",
    venue: "Stade de l'Amitié",
    price: 5000,
    vip_price: 15000,
    category: "Festival",
    featured: true,
    organizer_id: "org1",
    total_tickets: 1000,
    remaining_tickets: 750,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "2",
    title: "Eat & Drink Festival",
    description: "Découvrez les saveurs du Bénin",
    image: "/image video/eatdrink.jpeg",
    date: "2024-04-20",
    time: "12:00 - 22:00",
    location: "Porto-Novo",
    venue: "Place Jean Bayol",
    price: 3000,
    vip_price: 7500,
    category: "Gastronomie",
    featured: true,
    organizer_id: "org2",
    total_tickets: 500,
    remaining_tickets: 400,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "3",
    title: "Vodun Days",
    description: "Célébration de la culture vodoun",
    image: "/image video/vodun.jpeg",
    date: "2024-01-10",
    time: "09:00 - 18:00",
    location: "Ouidah",
    venue: "Route des Esclaves",
    price: 2500,
    vip_price: 5000,
    category: "Culture",
    featured: true,
    organizer_id: "org3",
    total_tickets: 800,
    remaining_tickets: 600,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "4",
    title: "Arts Festival Benin",
    description: "Festival d'arts et de culture",
    image: "/image video/vodun1.jpeg",
    date: "2024-05-25",
    time: "10:00 - 20:00",
    location: "Cotonou",
    venue: "Centre Culturel",
    price: 4000,
    vip_price: 10000,
    category: "Culture",
    featured: true,
    organizer_id: "org4",
    total_tickets: 600,
    remaining_tickets: 450,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export default function EventsPage() {
  const searchParams = useSearchParams();
  const [viewMode, setViewMode] = React.useState<"grid" | "list" | "facebook">("facebook");
  const [events, setEvents] = React.useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = React.useState<Event[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [categories, setCategories] = React.useState<string[]>([]);
  
  const [filters, setFilters] = React.useState<EventFilters>({
    search: "",
    category: "",
    location: "",
    dateFrom: "",
    dateTo: "",
  });

  React.useEffect(() => {
    const location = searchParams.get("location");
    const category = searchParams.get("category");
    const dateFrom = searchParams.get("dateFrom");
    if (location || category || dateFrom) {
      setFilters((prev) => ({
        ...prev,
        ...(location ? { location } : {}),
        ...(category ? { category } : {}),
        ...(dateFrom ? { dateFrom } : {}),
      }));
    }
    loadEvents();
    loadCategories();
  }, [searchParams]);

  React.useEffect(() => {
    applyFilters();
  }, [filters, events]);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const data = await EventService.getAllEvents();
      setEvents(data);
      setFilteredEvents(data);
    } catch (error) {
      console.error("Error loading events:", error);
      // Use static data as fallback
      setEvents(staticEvents);
      setFilteredEvents(staticEvents);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const cats = await EventService.getCategories();
      setCategories(cats);
    } catch (error) {
      console.error("Error loading categories:", error);
      // Use static categories as fallback
      setCategories(["Festival", "Gastronomie", "Culture", "Concert", "Sport"]);
    }
  };

  const applyFilters = async () => {
    try {
      const filtered = await EventService.getAllEvents(filters);
      setFilteredEvents(filtered);
    } catch (error) {
      console.error("Error applying filters:", error);
      // Apply filters on static data as fallback
      let filtered = [...events];
      
      if (filters.search) {
        filtered = filtered.filter(
          (event) =>
            event.title.toLowerCase().includes((filters.search || "").toLowerCase()) ||
            event.description.toLowerCase().includes((filters.search || "").toLowerCase())
        );
      }
      
      if (filters.category) {
        filtered = filtered.filter((event) => event.category === filters.category);
      }
      
      if (filters.location) {
        filtered = filtered.filter((event) =>
          event.location.toLowerCase().includes((filters.location || "").toLowerCase())
        );
      }
      
      setFilteredEvents(filtered);
    }
  };

  const resetFilters = () => {
    setFilters({
      search: "",
      category: "",
      location: "",
      dateFrom: "",
      dateTo: "",
    });
  };

  const hasActiveFilters = Object.values(filters).some(
    (value) => value !== "" && value !== undefined
  );

  return (
    <div className="min-h-screen pt-20">
      {/* Header */}
      <section className="relative bg-gradient-to-br from-primary/20 via-primary/10 to-background py-16 overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h1 className="text-4xl font-bold mb-4">Tous les Événements</h1>
            <p className="text-muted-foreground text-lg">
              Découvrez tous les événements à venir au Bénin
            </p>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="py-8 bg-background border-b border-border sticky top-20 z-40 backdrop-blur-sm bg-background/95">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            <div className="flex flex-wrap gap-3 flex-1 w-full lg:w-auto">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Rechercher..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  className="pl-10"
                />
              </div>
              
              <Select
                value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              >
                <option value="">Toutes les catégories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </Select>

              <Input
                type="text"
                placeholder="Ville..."
                value={filters.location}
                onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                className="w-40"
              />

              <div className="flex gap-2">
                <Input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
                  className="w-40"
                />
                <Input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
                  className="w-40"
                />
              </div>

              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={resetFilters}
                  className="h-10 w-10"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>

            <div className="flex gap-2">
              <Button
                variant={viewMode === "facebook" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("facebook")}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("grid")}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("list")}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Events Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {loading ? (
            <div
              className={
                viewMode === "facebook"
                  ? "flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4"
                  : viewMode === "grid"
                  ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                  : "space-y-4"
              }
            >
              {[...Array(6)].map((_, i) => (
                <EventSkeleton key={i} />
              ))}
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="text-center py-16 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                <Calendar className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Aucun événement trouvé</h3>
              <p className="text-muted-foreground mb-4">
                Essayez de modifier vos filtres de recherche
              </p>
              {hasActiveFilters && (
                <Button variant="outline" onClick={resetFilters}>
                  Réinitialiser les filtres
                </Button>
              )}
            </div>
          ) : (
            <div
              className={
                viewMode === "facebook"
                  ? "flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 animate-in fade-in duration-300"
                  : viewMode === "grid"
                  ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-300"
                  : "space-y-4 animate-in fade-in duration-300"
              }
            >
              {filteredEvents.map((event, index) => (
                <div
                  key={event.id}
                  className={
                    viewMode === "facebook"
                      ? "flex-shrink-0 w-[400px] snap-start animate-in fade-in zoom-in-95 duration-200"
                      : "animate-in fade-in zoom-in-95 duration-200"
                  }
                  style={viewMode === "facebook" ? { animationDelay: `${index * 100}ms` } : undefined}
                >
                  <EventCard {...event} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
