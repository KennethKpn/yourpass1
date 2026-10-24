import { supabase } from "@/lib/supabase";
import { Event, EventFilters } from "@/types";
import { fallbackEvents } from "@/content/events/fallback-events";

function filterFallbackEvents(events: Event[], filters?: EventFilters): Event[] {
  if (!filters) return events;
  let filtered = [...events];

  if (filters.search) {
    const q = filters.search.toLowerCase();
    filtered = filtered.filter(
      (e) => e.title.toLowerCase().includes(q) || e.description.toLowerCase().includes(q)
    );
  }

  if (filters.category) {
    filtered = filtered.filter(
      (e) => e.category.toLowerCase() === filters.category!.toLowerCase()
    );
  }

  if (filters.minPrice !== undefined) {
    filtered = filtered.filter((e) => e.price >= filters.minPrice!);
  }

  if (filters.maxPrice !== undefined) {
    filtered = filtered.filter((e) => e.price <= filters.maxPrice!);
  }

  if (filters.dateFrom) {
    filtered = filtered.filter((e) => e.date >= filters.dateFrom!);
  }

  if (filters.dateTo) {
    filtered = filtered.filter((e) => e.date <= filters.dateTo!);
  }

  if (filters.location) {
    const loc = filters.location.toLowerCase();
    filtered = filtered.filter((e) => e.location.toLowerCase().includes(loc));
  }

  return filtered;
}

export class EventService {
  static async getAllEvents(filters?: EventFilters): Promise<Event[]> {
    try {
      let query = supabase
        .from("events")
        .select("*")
        .order("created_at", { ascending: false });

      if (filters?.category) {
        query = query.eq("category", filters.category);
      }

      if (filters?.minPrice) {
        query = query.gte("price", filters.minPrice);
      }

      if (filters?.maxPrice) {
        query = query.lte("price", filters.maxPrice);
      }

      if (filters?.dateFrom) {
        query = query.gte("date", filters.dateFrom);
      }

      if (filters?.dateTo) {
        query = query.lte("date", filters.dateTo);
      }

      if (filters?.location) {
        query = query.ilike("location", `%${filters.location}%`);
      }

      if (filters?.search) {
        query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
      }

      const { data, error } = await query;

      if (error) throw error;
      if (!data || data.length === 0) {
        return filterFallbackEvents(fallbackEvents, filters);
      }
      return data as Event[];
    } catch {
      return filterFallbackEvents(fallbackEvents, filters);
    }
  }

  static async getEventById(id: string): Promise<Event | null> {
    try {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) throw error;
      if (data) return data as Event;
      return fallbackEvents.find((e) => e.id === id) || null;
    } catch {
      return fallbackEvents.find((e) => e.id === id) || null;
    }
  }

  static async getEventsByOrganizer(organizerId: string): Promise<Event[]> {
    try {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("organizer_id", organizerId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      if (!data || data.length === 0) {
        return fallbackEvents.filter((e) => e.organizer_id === organizerId);
      }
      return data as Event[];
    } catch {
      return fallbackEvents.filter((e) => e.organizer_id === organizerId);
    }
  }

  static async getFeaturedEvents(): Promise<Event[]> {
    try {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("featured", true)
        .order("created_at", { ascending: false })
        .limit(6);

      if (error) throw error;
      if (!data || data.length === 0) {
        return fallbackEvents.filter((e) => e.featured);
      }
      return data as Event[];
    } catch {
      return fallbackEvents.filter((e) => e.featured);
    }
  }

  static async createEvent(event: Omit<Event, "id" | "created_at" | "updated_at">): Promise<Event> {
    const { data, error } = await supabase
      .from("events")
      .insert({
        ...event,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    return data as Event;
  }

  static async updateEvent(id: string, updates: Partial<Event>): Promise<Event> {
    const { data, error } = await supabase
      .from("events")
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data as Event;
  }

  static async deleteEvent(id: string): Promise<void> {
    const { error } = await supabase.from("events").delete().eq("id", id);

    if (error) throw error;
  }

  static async updateTicketCount(eventId: string, delta: number): Promise<void> {
    const { data: eventData } = await supabase
      .from("events")
      .select("remaining_tickets")
      .eq("id", eventId)
      .single();

    if (!eventData) throw new Error("Event not found");

    const newRemaining = Math.max(0, eventData.remaining_tickets + delta);

    const { error } = await supabase
      .from("events")
      .update({ remaining_tickets: newRemaining })
      .eq("id", eventId);

    if (error) throw error;
  }

  static async getCategories(): Promise<string[]> {
    try {
      const { data, error } = await supabase
        .from("events")
        .select("category")
        .not("category", "is", null);

      if (error) throw error;

      const categories = [...new Set(data.map((e) => e.category))];
      if (categories.length === 0) {
        return [...new Set(fallbackEvents.map((e) => e.category))];
      }
      return categories;
    } catch {
      return [...new Set(fallbackEvents.map((e) => e.category))];
    }
  }
}

