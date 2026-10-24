"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { EventCard } from "@/components/cards/event-card";
import { EventService } from "@/services/event-service";
import { Event } from "@/types";
import { useAuth } from "@/context/auth-context";
import { getDashboardPathForRole } from "@/lib/auth-routes";
import {
  Search,
  Calendar,
  MapPin,
  Ticket,
  ShieldCheck,
  Smartphone,
  ArrowRight,
  Sparkles,
  QrCode,
  Flame,
  Music,
  UtensilsCrossed,
  Landmark,
  HeartHandshake,
  CheckCircle2,
  Share2,
} from "lucide-react";

const fallbackFeaturedEvents = [
  {
    id: "1",
    title: "WeLoveEya Festival 2026",
    description: "Le plus grand festival urbain et musical au Bénin avec des artistes majeurs, scène géante et ambiance électrique.",
    image: "/image video/welove.jpg",
    date: "2026-04-18",
    time: "17:00 - 02:00",
    location: "Cotonou",
    venue: "Stade Général Mathieu Kérékou",
    price: 5000,
    vipPrice: 20000,
    category: "Festival",
    featured: true,
  },
  {
    id: "2",
    title: "Eat & Drink Festival 7",
    description: "Le grand rendez-vous de la gastronomie et de la street food à Cotonou. Dégustations, chefs réputés et concerts live.",
    image: "/image video/eatdrink.jpeg",
    date: "2026-05-02",
    time: "12:00 - 23:00",
    location: "Cotonou",
    venue: "Fidjrossè Plage",
    price: 3000,
    vipPrice: 10000,
    category: "Gastronomie",
    featured: true,
  },
  {
    id: "3",
    title: "Vodun Days Ouidah",
    description: "Immersion unique dans les arts, les chants, les danses et les traditions séculaires du patrimoine béninois.",
    image: "/image video/vodun.jpeg",
    date: "2026-01-10",
    time: "09:00 - 22:00",
    location: "Ouidah",
    venue: "Plage de Ouidah & Place du Fort",
    price: 2500,
    vipPrice: 7500,
    category: "Culture",
    featured: true,
  },
  {
    id: "4",
    title: "Nuit des Rythmes & Tambours",
    description: "Concert exceptionnel célébrant les sonorités percussives et contemporaines d'Afrique de l'Ouest.",
    image: "/image video/vodun1.jpeg",
    date: "2026-06-12",
    time: "20:00 - 01:00",
    location: "Porto-Novo",
    venue: "Esplanade de l'Assemblée",
    price: 4000,
    vipPrice: 12000,
    category: "Concert",
    featured: true,
  },
];

type FeaturedCardEvent = React.ComponentProps<typeof EventCard>;

function mapEventToCard(event: Event): FeaturedCardEvent {
  return {
    id: event.id,
    title: event.title,
    description: event.description,
    image: event.image,
    date: event.date,
    time: event.time,
    location: event.location,
    venue: event.venue,
    price: event.price,
    vipPrice: event.vip_price,
    category: event.category,
    featured: event.featured,
  };
}

export default function Home() {
  const router = useRouter();
  const { user, loading, role } = useAuth();
  const [featuredEvents, setFeaturedEvents] =
    React.useState<FeaturedCardEvent[]>(fallbackFeaturedEvents);
  const [selectedCategory, setSelectedCategory] = React.useState<string>("Tous");
  const [searchCity, setSearchCity] = React.useState("");
  const [searchDate, setSearchDate] = React.useState("");
  const [searchCategory, setSearchCategory] = React.useState("");

  React.useEffect(() => {
    if (!loading && user && role) {
      if (role === "organizer" || role === "admin") {
        router.replace(getDashboardPathForRole(role));
      }
    }
  }, [loading, user, role, router]);

  React.useEffect(() => {
    EventService.getFeaturedEvents()
      .then((events) => {
        if (events && events.length > 0) {
          setFeaturedEvents(events.map(mapEventToCard));
        }
      })
      .catch(() => {
        /* Garde les événements de démonstration */
      });
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchCity) params.set("location", searchCity);
    if (searchDate) params.set("dateFrom", searchDate);
    if (searchCategory) params.set("category", searchCategory);
    router.push(`/events${params.toString() ? `?${params.toString()}` : ""}`);
  };

  const categories = [
    { label: "Tous", icon: Flame },
    { label: "Festival", icon: Sparkles },
    { label: "Concert", icon: Music },
    { label: "Culture", icon: Landmark },
    { label: "Gastronomie", icon: UtensilsCrossed },
  ];

  const filteredEvents =
    selectedCategory === "Tous"
      ? featuredEvents
      : featuredEvents.filter(
          (ev) => ev.category?.toLowerCase() === selectedCategory.toLowerCase()
        );

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* ============================================================ */}
      {/* 1. HERO SECTION (Sans Vidéo - Asymétrique, Éditorial & Vivant) */}
      {/* ============================================================ */}
      <section className="relative isolate overflow-hidden bg-[#0c0e14] pt-28 pb-20 md:pt-36 md:pb-28">
        <div className="absolute inset-0 -z-10">
          <img
            src="/image video/welove1.jpg"
            alt=""
            className="h-full w-full object-cover object-center opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0c0e14] via-[#0c0e14]/90 to-[#0c0e14]/45" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0c0e14] via-transparent to-[#0c0e14]/35" />
        </div>

        <div className="container relative mx-auto px-4 max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Column: Proposition de valeur & Recherche */}
            <div className="lg:col-span-7 space-y-6">
              {/* Country Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-white/90 backdrop-blur-sm">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span>Billetterie officielle des expériences au Bénin</span>
              </div>

              {/* Editorial Title */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.04]">
                {user ? (
                  <>
                    Bonjour{" "}
                    <span className="text-primary">
                      {user.user_metadata?.firstname || "l'ami"}
                    </span>
                    ,<br />
                    vos pass n&apos;attendent plus que vous.
                  </>
                ) : (
                  <>
                    Vivez chaque instant,<br />
                    réservez en toute{" "}
                    <span className="text-primary underline decoration-primary/30 decoration-wavy decoration-2">
                      sécurité
                    </span>
                    .
                  </>
                )}
              </h1>

              <p className="text-base sm:text-lg text-white/75 max-w-xl leading-relaxed">
                Festivals majeurs, concerts live, gastronomie et traditions à Cotonou, Porto-Novo et Ouidah. Achetez vos billets grâce aux réseaux de paiement disponibles.
              </p>

              {/* Search Console Card */}
              <div className="pt-2">
                <form
                  onSubmit={handleSearch}
                  className="bg-card border border-border/80 rounded-2xl p-3 sm:p-4 shadow-ticket"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {/* Ville */}
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-primary shrink-0" />
                      <select
                        value={searchCity}
                        onChange={(e) => setSearchCity(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 text-xs font-medium rounded-xl border border-border/60 bg-muted/40 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all appearance-none cursor-pointer"
                        aria-label="Sélectionner une ville"
                      >
                        <option value="">Toutes les villes</option>
                        <option value="Cotonou">Cotonou</option>
                        <option value="Porto-Novo">Porto-Novo</option>
                        <option value="Ouidah">Ouidah</option>
                        <option value="Parakou">Parakou</option>
                        <option value="Abomey-Calavi">Abomey-Calavi</option>
                      </select>
                    </div>

                    {/* Date */}
                    <div className="relative">
                      <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-primary shrink-0" />
                      <input
                        type="date"
                        value={searchDate}
                        onChange={(e) => setSearchDate(e.target.value)}
                        className="w-full pl-10 pr-3 py-2.5 text-xs font-medium rounded-xl border border-border/60 bg-muted/40 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer"
                        aria-label="Date de l'événement"
                      />
                    </div>

                    {/* Catégorie */}
                    <div className="relative">
                      <Flame className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-primary shrink-0" />
                      <select
                        value={searchCategory}
                        onChange={(e) => setSearchCategory(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 text-xs font-medium rounded-xl border border-border/60 bg-muted/40 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all appearance-none cursor-pointer"
                        aria-label="Sélectionner un genre"
                      >
                        <option value="">Tous les types</option>
                        <option value="Festival">Festivals</option>
                        <option value="Concert">Concerts Live</option>
                        <option value="Culture">Culture & Vodun</option>
                        <option value="Gastronomie">Gastronomie</option>
                      </select>
                    </div>
                  </div>

                  {/* Actions Row */}
                  <div className="mt-3 pt-3 border-t border-border/40 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <span className="font-semibold text-foreground">Populaire :</span>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchCity("Cotonou");
                          setSearchCategory("Festival");
                        }}
                        className="hover:text-primary transition-colors underline-offset-2 hover:underline"
                      >
                        #WeLoveEya
                      </button>
                      <span>•</span>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchCity("Ouidah");
                          setSearchCategory("Culture");
                        }}
                        className="hover:text-primary transition-colors underline-offset-2 hover:underline"
                      >
                        #VodunDays
                      </button>
                      <span>•</span>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchCategory("Gastronomie");
                        }}
                        className="hover:text-primary transition-colors underline-offset-2 hover:underline"
                      >
                        #Eat&Drink
                      </button>
                    </div>

                    <Button
                      type="submit"
                      className="bg-primary hover:bg-primary/95 text-white font-semibold text-xs h-9 px-5 rounded-xl shadow-sm gap-2"
                    >
                      <Search className="h-3.5 w-3.5" />
                      <span>Trouver des billets</span>
                    </Button>
                  </div>
                </form>
              </div>

              {/* Trust Guarantee Badges */}
              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/75">
                <div className="flex items-center gap-1.5 font-medium">
                  <Smartphone className="h-4 w-4 text-primary" />
                  <span>Réseaux Mobile Money</span>
                </div>
                <div className="flex items-center gap-1.5 font-medium">
                  <QrCode className="h-4 w-4 text-primary" />
                  <span>QR Code instantané</span>
                </div>
                <div className="flex items-center gap-1.5 font-medium">
                  <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Accès garanti à 100%</span>
                </div>
              </div>
            </div>

            {/* Right Column: Hero Spotlight Flagship Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Decorative Offset Frame */}
                <div className="absolute -inset-1.5 rounded-3xl bg-gradient-to-tr from-primary/30 to-amber-500/20 blur-lg opacity-40 -z-10" />

                <div className="rounded-3xl border border-border bg-card overflow-hidden shadow-ticket">
                  {/* Spotlight Image Header */}
                  <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-muted">
                    <img
                      src="/image video/welove.jpg"
                      alt="WeLoveEya Festival"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

                    <div className="absolute top-4 left-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-primary text-white shadow-sm">
                        <Flame className="h-3.5 w-3.5 fill-current" />
                        Événement Phare
                      </span>
                    </div>

                    <div className="absolute top-4 right-4 bg-white/95 dark:bg-[#14161F]/95 backdrop-blur-md rounded-xl px-3 py-1.5 text-center shadow-sm">
                      <span className="block text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        Billetterie Ouverte
                      </span>
                    </div>

                    {/* Spotlight Meta Overlay */}
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <span className="text-xs uppercase font-bold tracking-wider text-primary">
                        Festival Urbain & Musique
                      </span>
                      <h3 className="text-xl sm:text-2xl font-black text-white leading-tight mt-0.5">
                        WeLoveEya Festival 2026
                      </h3>
                      <div className="flex items-center gap-2 text-xs text-white/80 mt-1">
                        <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                        <span>Stade Général Mathieu Kérékou, Cotonou</span>
                      </div>
                    </div>
                  </div>

                  {/* Spotlight Ticket Body */}
                  <div className="p-5 space-y-4">
                    <div className="flex items-center justify-between text-xs">
                      <div>
                        <span className="block text-muted-foreground font-medium">Date & Heure</span>
                        <span className="font-bold text-foreground">18 Avril 2026 • 17:00</span>
                      </div>
                      <div className="text-right">
                        <span className="block text-muted-foreground font-medium">À partir de</span>
                        <span className="text-lg font-black text-primary">5 000 FCFA</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-dashed border-border flex items-center justify-between gap-3">
                      <Link href="/events/1" className="flex-1">
                        <Button className="w-full bg-primary hover:bg-primary/95 text-white font-bold text-xs h-10 rounded-xl shadow-sm gap-1.5">
                          <span>Prendre mon billet</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                      <Link href="/events">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-10 text-xs font-semibold px-3"
                          title="Voir tous les événements"
                        >
                          Explorer
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Floating Social Proof Chip */}
                <div className="hidden sm:flex items-center gap-3 absolute -bottom-5 -left-4 bg-background/95 backdrop-blur-md border border-border rounded-2xl p-3 shadow-lg">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div className="text-xs">
                    <span className="block font-bold text-foreground">+10 000 billets délivrés</span>
                    <span className="text-muted-foreground">Scannés et vérifiés à l&apos;entrée</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 2. CULTURAL DESTINATIONS (L'Expérience Bénin)                */}
      {/* ============================================================ */}
      <section className="py-14 bg-muted/30 border-b border-border/50">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary">
                Découverte Thématique
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mt-1">
                Explorez par univers
              </h2>
            </div>
            <Link
              href="/events"
              className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
            >
              <span>Voir tout l&apos;agenda culturel</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* 1. Festivals */}
            <Link
              href="/events?category=Festival"
              className="group relative rounded-2xl overflow-hidden aspect-[4/3] border border-border/70 bg-card p-5 flex flex-col justify-between hover:border-primary/40 hover:shadow-ticket transition-all duration-300"
            >
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-primary uppercase tracking-wider">
                  Grands Festivals
                </span>
                <h3 className="font-bold text-base text-foreground mt-0.5 group-hover:text-primary transition-colors">
                  Musique & Scènes
                </h3>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  WeLoveEya, concerts en plein air et têtes d&apos;affiche africaines.
                </p>
              </div>
            </Link>

            {/* 2. Patrimoine & Vodun */}
            <Link
              href="/events?category=Culture"
              className="group relative rounded-2xl overflow-hidden aspect-[4/3] border border-border/70 bg-card p-5 flex flex-col justify-between hover:border-primary/40 hover:shadow-ticket transition-all duration-300"
            >
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600">
                <Landmark className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider">
                  Identité & Coutumes
                </span>
                <h3 className="font-bold text-base text-foreground mt-0.5 group-hover:text-amber-600 transition-colors">
                  Vodun & Patrimoine
                </h3>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  Vodun Days à Ouidah, rituels ancestraux et visites historiques.
                </p>
              </div>
            </Link>

            {/* 3. Gastronomie */}
            <Link
              href="/events?category=Gastronomie"
              className="group relative rounded-2xl overflow-hidden aspect-[4/3] border border-border/70 bg-card p-5 flex flex-col justify-between hover:border-primary/40 hover:shadow-ticket transition-all duration-300"
            >
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-600">
                <UtensilsCrossed className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wider">
                  Saveurs & Sorties
                </span>
                <h3 className="font-bold text-base text-foreground mt-0.5 group-hover:text-rose-600 transition-colors">
                  Gastronomie & Fêtes
                </h3>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  Eat & Drink Festival, soirées food court et découvertes culinaires.
                </p>
              </div>
            </Link>

            {/* 4. Solidarité YourPass */}
            <Link
              href="/dons"
              className="group relative rounded-2xl overflow-hidden aspect-[4/3] border border-emerald-500/30 bg-emerald-500/[0.03] p-5 flex flex-col justify-between hover:border-emerald-500/60 hover:shadow-ticket transition-all duration-300"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                <HeartHandshake className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">
                  Solidarité Bénin
                </span>
                <h3 className="font-bold text-base text-foreground mt-0.5 group-hover:text-emerald-600 transition-colors">
                  Causes & Dons
                </h3>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  Soutenez directement des familles et des collectes vérifiées par YourPass.
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 3. FEATURED EVENTS (Grille éditorialisée avec filtres)        */}
      {/* ============================================================ */}
      <section className="py-16 md:py-20">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Section Header with Category Tabs */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary">
                Programmation
              </span>
              <h2 className="text-3xl font-black tracking-tight text-foreground mt-1">
                Événements à ne pas manquer
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Places limitées avec validation immédiate par QR code sécurisé.
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-muted/60 rounded-xl border border-border/60">
              {categories.map((cat) => {
                const Icon = cat.icon;
                const isSelected = selectedCategory === cat.label;
                return (
                  <button
                    key={cat.label}
                    onClick={() => setSelectedCategory(cat.label)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      isSelected
                        ? "bg-primary text-white shadow-sm"
                        : "text-muted-foreground hover:text-foreground hover:bg-background"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Events Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} {...event} />
            ))}
          </div>

          {/* View All Button */}
          <div className="mt-12 text-center">
            <Link href="/events">
              <Button
                variant="outline"
                size="lg"
                className="h-11 px-8 rounded-xl font-bold text-xs gap-2 border-border/80 hover:border-primary/50"
              >
                <span>Découvrir tous les événements ({featuredEvents.length}+)</span>
                <ArrowRight className="h-4 w-4 text-primary" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 4. SOLIDARITÉ SPOTLIGHT (Fonctionnalité réelle de YourPass)  */}
      {/* ============================================================ */}
      <section className="py-14 bg-emerald-500/[0.04] border-y border-emerald-500/15">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 text-xs font-bold border border-emerald-500/20">
                <HeartHandshake className="h-3.5 w-3.5" />
                <span>Plateforme Solidaire Vérifiée</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
                YourPass s&apos;engage aussi pour les causes qui comptent
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Au-delà de la fête, soutenez des personnes en difficulté ou des initiatives caritatives au Bénin. Chaque collecte fait l&apos;objet d&apos;une vérification rigoureuse avant publication.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link href="/dons">
                <Button className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-10 px-6 rounded-xl shadow-sm">
                  Découvrir les causes
                </Button>
              </Link>
              <Link href="/dons/proposer">
                <Button
                  variant="outline"
                  className="border-emerald-600/30 text-emerald-700 dark:text-emerald-400 font-semibold text-xs h-10 px-5 rounded-xl hover:bg-emerald-500/10"
                >
                  Proposer une cause
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 5. COMMENT ÇA MARCHE (Précis, Concret, Transparent)          */}
      {/* ============================================================ */}
      <section className="py-16 md:py-20 border-b border-border/60">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Simplicité & Rapidité
            </span>
            <h2 className="text-3xl font-black tracking-tight text-foreground mt-1">
              Comment obtenir votre pass ?
            </h2>
            <p className="text-sm text-muted-foreground mt-2">
              Une expérience d&apos;achat fluide, conçue pour les réseaux et les usages du Bénin.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Step 1 */}
            <div className="p-6 rounded-2xl bg-card border border-border/80 space-y-3 relative">
              <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary font-black text-lg flex items-center justify-center">
                01
              </div>
              <h3 className="font-bold text-base text-foreground">
                Choisissez votre événement
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Explorez les concerts, festivals ou expositions et sélectionnez votre formule (Pass Standard ou Pass VIP).
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-6 rounded-2xl bg-card border border-border/80 space-y-3 relative">
              <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary font-black text-lg flex items-center justify-center">
                02
              </div>
              <h3 className="font-bold text-base text-foreground">
                Payez via les réseaux de paiement disponibles
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Choisissez un réseau Mobile Money disponible ou payez par carte bancaire, en toute confidentialité et sans frais cachés.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-6 rounded-2xl bg-card border border-border/80 space-y-3 relative">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 font-black text-lg flex items-center justify-center">
                03
              </div>
              <h3 className="font-bold text-base text-foreground">
                Scannez votre QR Code
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Votre billet est disponible instantanément sur votre compte et par email. Présentez le QR code au contrôle pour entrer.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 6. ORGANISATEURS CTA (Section Partenaire Professionnelle)     */}
      {/* ============================================================ */}
      <section className="py-16 md:py-20 bg-muted/20">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="rounded-3xl border border-border bg-gradient-to-br from-[#12141D] to-[#0A0B10] text-white p-8 sm:p-12 md:p-16 relative overflow-hidden">
            {/* Background Glow */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-primary/20 rounded-full blur-3xl -z-0" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-4">
                <span className="inline-block text-xs font-bold uppercase tracking-wider text-primary">
                  Pour les organisateurs
                </span>
                <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight leading-tight">
                  Vous organisez un festival, un concert ou une conférence ?
                </h2>
                <p className="text-xs sm:text-sm text-white/70 max-w-2xl leading-relaxed">
                  Bénéficiez d&apos;une solution clé en main : vente en ligne, encaissement Mobile Money automatisé, statistiques de vente en direct et scanner de contrôle rapide à l&apos;entrée.
                </p>
                <div className="pt-2 flex flex-wrap gap-x-6 gap-y-2 text-xs text-white/80">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Virement rapide
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Scanner mobile inclus
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Support dédié à Cotonou
                  </span>
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 justify-center">
                <Link href="/events/create" className="w-full">
                  <Button className="w-full bg-primary hover:bg-primary/95 text-white font-bold text-xs h-11 rounded-xl shadow-glow-sm">
                    Publier mon événement
                  </Button>
                </Link>
                <Link href="/contact" className="w-full">
                  <Button
                    variant="outline"
                    className="w-full border-white/20 text-white hover:bg-white/10 font-semibold text-xs h-11 rounded-xl"
                  >
                    Discuter avec l&apos;équipe
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 7. NEWSLETTER SANS CLICHÉ                                    */}
      {/* ============================================================ */}
      <section className="py-14 border-t border-border/60">
        <div className="container mx-auto px-4 max-w-4xl text-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-primary">
            Restez informés
          </span>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
            Ne manquez plus aucun événement majeur
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-xl mx-auto">
            Recevez chaque semaine la sélection des meilleurs rendez-vous culturels, festivals et alertes billetterie au Bénin.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              alert("Merci pour votre inscription à la lettre d'information YourPass !");
            }}
            className="pt-2 max-w-md mx-auto flex gap-2"
          >
            <input
              type="email"
              required
              placeholder="Votre adresse email..."
              className="flex-1 px-4 py-2.5 text-xs font-medium rounded-xl border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <Button
              type="submit"
              className="bg-primary hover:bg-primary/95 text-white font-semibold text-xs px-5 h-10 rounded-xl shrink-0"
            >
              M&apos;abonner
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}
