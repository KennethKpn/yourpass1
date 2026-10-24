"use client";

import * as React from "react";
import { Event } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Loader } from "@/components/ui/loader";
import { Calendar, MapPin, Clock, DollarSign, Ticket as TicketIcon } from "lucide-react";

const categories = ["Festival", "Concert", "Culture", "Gastronomie", "Sport", "Autre"];

export interface EventFormData {
  title: string;
  description: string;
  image: string;
  date: string;
  time: string;
  location: string;
  venue: string;
  price: number;
  vip_price?: number;
  category: string;
  featured: boolean;
  total_tickets: number;
}

interface EventFormProps {
  initial?: Partial<Event>;
  onSubmit: (data: EventFormData) => Promise<void>;
  submitLabel?: string;
}

export function EventForm({
  initial,
  onSubmit,
  submitLabel = "Enregistrer",
}: EventFormProps) {
  const [loading, setLoading] = React.useState(false);
  const [form, setForm] = React.useState<EventFormData>({
    title: initial?.title || "",
    description: initial?.description || "",
    image: initial?.image || "/image video/welove.jpg",
    date: initial?.date || "",
    time: initial?.time || "18:00 - 23:00",
    location: initial?.location || "",
    venue: initial?.venue || "",
    price: initial?.price || 0,
    vip_price: initial?.vip_price,
    category: initial?.category || "Festival",
    featured: initial?.featured ?? false,
    total_tickets: initial?.total_tickets || 100,
  });

  const update = (key: keyof EventFormData, value: string | number | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!form.title.trim()) {
      alert("Le titre est requis");
      return;
    }
    if (!form.description.trim()) {
      alert("La description est requise");
      return;
    }
    if (!form.date) {
      alert("La date est requise");
      return;
    }
    if (!form.location.trim()) {
      alert("La ville est requise");
      return;
    }
    if (!form.venue.trim()) {
      alert("Le lieu est requis");
      return;
    }
    if (form.price < 0) {
      alert("Le prix ne peut pas être négatif");
      return;
    }
    if (form.total_tickets < 1) {
      alert("Le nombre de places doit être au moins 1");
      return;
    }
    
    setLoading(true);
    try {
      await onSubmit(form);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Informations de base */}
        <div className="space-y-4 md:col-span-2">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <TicketIcon className="h-5 w-5 text-primary" />
            Informations de base
          </h3>
          <div className="space-y-2">
            <label className="text-sm font-medium">Titre de l'événement *</label>
            <Input 
              value={form.title} 
              onChange={(e) => update("title", e.target.value)} 
              placeholder="Ex: Festival de musique 2024"
              required 
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Description *</label>
            <Textarea
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              rows={4}
              placeholder="Décrivez votre événement en détail..."
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">URL de l'image *</label>
            <Input 
              value={form.image} 
              onChange={(e) => update("image", e.target.value)} 
              placeholder="https://example.com/image.jpg"
              required 
            />
            {form.image && (
              <div className="mt-2">
                <img 
                  src={form.image} 
                  alt="Aperçu" 
                  className="w-full h-48 object-cover rounded-lg"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Date et lieu */}
        <div className="space-y-4 md:col-span-2">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Date et lieu
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Date *</label>
              <Input 
                type="date" 
                value={form.date} 
                onChange={(e) => update("date", e.target.value)} 
                min={new Date().toISOString().split('T')[0]}
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Horaire *</label>
              <Input 
                value={form.time} 
                onChange={(e) => update("time", e.target.value)} 
                placeholder="Ex: 18:00 - 23:00"
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Ville *
              </label>
              <Input 
                value={form.location} 
                onChange={(e) => update("location", e.target.value)} 
                placeholder="Ex: Cotonou"
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Lieu spécifique *</label>
              <Input 
                value={form.venue} 
                onChange={(e) => update("venue", e.target.value)} 
                placeholder="Ex: Stade de l'Amitié"
                required 
              />
            </div>
          </div>
        </div>

        {/* Tarification */}
        <div className="space-y-4 md:col-span-2">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-primary" />
            Tarification
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Prix standard (FCFA) *</label>
              <Input
                type="number"
                min={0}
                value={form.price}
                onChange={(e) => update("price", parseInt(e.target.value, 10) || 0)}
                placeholder="5000"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Prix VIP (FCFA) - Optionnel</label>
              <Input
                type="number"
                min={0}
                value={form.vip_price || ""}
                onChange={(e) =>
                  update("vip_price", e.target.value ? parseInt(e.target.value, 10) : 0)
                }
                placeholder="15000"
              />
            </div>
          </div>
        </div>

        {/* Catégorie et places */}
        <div className="space-y-4 md:col-span-2">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            Détails
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Catégorie *</label>
              <Select value={form.category} onChange={(e) => update("category", e.target.value)}>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Nombre de places total *</label>
              <Input
                type="number"
                min={1}
                value={form.total_tickets}
                onChange={(e) => update("total_tickets", parseInt(e.target.value, 10) || 1)}
                placeholder="100"
                required
              />
            </div>
          </div>
          <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg">
            <input
              type="checkbox"
              id="featured"
              checked={form.featured}
              onChange={(e) => update("featured", e.target.checked)}
              className="rounded border-border h-5 w-5"
            />
            <label htmlFor="featured" className="text-sm font-medium cursor-pointer">
              Mettre en avant sur la page d'accueil (événements vedettes)
            </label>
          </div>
        </div>
      </div>

      <div className="flex gap-4 pt-4">
        <Button type="submit" variant="gradient" disabled={loading} className="flex-1">
          {loading ? <Loader size="sm" /> : submitLabel}
        </Button>
      </div>
    </form>
  );
}
