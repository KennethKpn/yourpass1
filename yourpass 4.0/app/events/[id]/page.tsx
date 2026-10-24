"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { EventService } from "@/services/event-service";
import { Event } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Loader } from "@/components/ui/loader";
import { EventSkeleton } from "@/components/skeletons/event-skeleton";
import { Calendar, MapPin, Users, Ticket, ArrowLeft, Share2, Heart, Clock } from "lucide-react";

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [event, setEvent] = React.useState<Event | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [selectedImage, setSelectedImage] = React.useState(0);

  React.useEffect(() => {
    loadEvent();
  }, [params.id]);

  const loadEvent = async () => {
    try {
      setLoading(true);
      const data = await EventService.getEventById(params.id as string);
      setEvent(data);
    } catch (error) {
      console.error("Error loading event:", error);
      router.push("/events");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20">
        <div className="container mx-auto px-4 py-8">
          <EventSkeleton />
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Événement non trouvé</h2>
          <Link href="/events">
            <Button>Retour aux événements</Button>
          </Link>
        </div>
      </div>
    );
  }

  const images = event.images || [event.image];
  const isSoldOut = event.remaining_tickets === 0;
  const isLowStock = event.remaining_tickets <= event.total_tickets * 0.1 && !isSoldOut;

  return (
    <div className="min-h-screen pt-20">
      {/* Hero Banner */}
      <section className="relative h-[60vh] min-h-[400px]">
        <div
          className="absolute inset-0 bg-cover bg-center animate-in fade-in duration-500"
          style={{ backgroundImage: `url(${images[selectedImage]})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        </div>

        <div className="relative h-full container mx-auto px-4 flex items-end pb-12">
          <div className="max-w-3xl animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
            <Link href="/events" className="inline-flex items-center text-white/80 hover:text-white mb-4 transition-colors">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour aux événements
            </Link>
            <div className="flex items-center gap-3 mb-4">
              <span className="px-3 py-1 bg-primary text-white text-sm font-medium rounded-full">
                {event.category}
              </span>
              {event.featured && (
                <span className="px-3 py-1 bg-yellow-500 text-white text-sm font-medium rounded-full">
                  À la une
                </span>
              )}
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">{event.title}</h1>
            <div className="flex flex-wrap gap-4 text-white/90">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                <span>{new Date(event.date).toLocaleDateString("fr-FR", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                <span>{event.time}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                <span>{event.venue}, {event.location}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Image Gallery */}
        {images.length > 1 && (
          <div className="absolute bottom-4 right-4 flex gap-2">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedImage(idx)}
                className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                  selectedImage === idx ? "border-primary scale-110" : "border-white/30 hover:border-white/60"
                }`}
              >
                <img src={img} alt={`Gallery ${idx}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Content */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Description */}
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 delay-300">
                <h2 className="text-2xl font-bold mb-4">À propos de l'événement</h2>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                  {event.description}
                </p>
              </div>

              {/* Location */}
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 delay-400">
                <Card className="shadow-premium">
                  <CardContent className="p-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-primary" />
                      Lieu de l'événement
                    </h3>
                    <div className="space-y-2">
                      <p className="font-medium">{event.venue}</p>
                      <p className="text-muted-foreground">{event.location}</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Organizer Info */}
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 delay-500">
                <Card className="shadow-premium">
                  <CardContent className="p-6">
                    <h3 className="text-lg font-semibold mb-4">Organisé par</h3>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-premium flex items-center justify-center">
                        <span className="text-white font-bold text-lg">
                          {(event.organizer_id?.charAt(0) || "Y").toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium">Organisateur</p>
                        <p className="text-sm text-muted-foreground">
                          {event.organizer_id ? `ID: ${event.organizer_id}` : "YourPass Officiel"}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 animate-in fade-in slide-in-from-right-4 duration-300 delay-300">
                <Card className="shadow-premium-lg overflow-hidden">
                  <CardContent className="p-6 space-y-6">
                    {/* Price */}
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Prix du billet</p>
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-bold">{event.price.toLocaleString()} FCFA</span>
                        {event.vip_price && (
                          <span className="text-sm text-muted-foreground">
                            | VIP: {event.vip_price.toLocaleString()} FCFA
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Tickets */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm text-muted-foreground">Places disponibles</p>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{event.remaining_tickets} / {event.total_tickets}</span>
                        </div>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          style={{ width: `${(event.remaining_tickets / event.total_tickets) * 100}%` }}
                          className={`h-2 rounded-full transition-all duration-800 delay-500 ${
                            isSoldOut ? "bg-red-500" : isLowStock ? "bg-yellow-500" : "bg-green-500"
                          }`}
                        />
                      </div>
                      {isSoldOut && (
                        <p className="text-sm text-red-500 mt-2 font-medium">Complet</p>
                      )}
                      {isLowStock && (
                        <p className="text-sm text-yellow-500 mt-2 font-medium">Plus que quelques places !</p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="space-y-3">
                      <Button
                        variant="gradient"
                        className="w-full"
                        size="lg"
                        disabled={isSoldOut}
                        onClick={() => router.push(`/events/${event.id}/checkout`)}
                      >
                        {isSoldOut ? "Complet" : "Acheter un billet"}
                      </Button>
                      <div className="flex gap-2">
                        <Button variant="outline" className="flex-1">
                          <Heart className="h-4 w-4 mr-2" />
                          Favoris
                        </Button>
                        <Button variant="outline" className="flex-1">
                          <Share2 className="h-4 w-4 mr-2" />
                          Partager
                        </Button>
                      </div>
                    </div>

                    {/* Quick Info */}
                    <div className="pt-4 border-t border-border space-y-3">
                      <div className="flex items-center gap-3 text-sm">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>{new Date(event.date).toLocaleDateString("fr-FR")}</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{event.time}</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span>{event.venue}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
