import { supabase } from "@/lib/supabase";
import { Ticket, TicketWithEvent } from "@/types";

export class TicketService {
  static async getTicketsByUser(userId: string, email?: string | null): Promise<TicketWithEvent[]> {
    let query = supabase.from("tickets").select(`
      *,
      events (
        id,
        title,
        description,
        image,
        date,
        time,
        location,
        venue,
        price,
        vip_price,
        category,
        featured,
        organizer_id,
        total_tickets,
        remaining_tickets,
        created_at,
        updated_at
      )
    `);

    if (email) {
      query = query.or(`user_id.eq.${userId},user_email.eq.${email}`);
    } else {
      query = query.eq("user_id", userId);
    }

    const { data, error } = await query.order("purchased_at", { ascending: false });

    if (error) throw error;

    return (data || []).map((row) => {
      const event = Array.isArray(row.events) ? row.events[0] : row.events;
      return {
        id: row.id,
        user_id: row.user_id,
        user_email: row.user_email,
        customer_name: row.customer_name,
        event_id: row.event_id,
        ticket_type: row.ticket_type || "standard",
        amount: row.amount,
        status: normalizeStatus(row.status),
        payment_id: row.payment_id,
        purchased_at: row.purchased_at || row.created_at,
        qr_payload: row.qr_payload,
        event: event || undefined,
      } as TicketWithEvent;
    });
  }

  static async getTicketsByOrganizer(
    organizerId: string
  ): Promise<TicketWithEvent[]> {
    const { data: events, error: eventsError } = await supabase
      .from("events")
      .select("id")
      .eq("organizer_id", organizerId);

    if (eventsError) throw eventsError;

    const eventIds = (events || []).map((e) => e.id);
    if (eventIds.length === 0) return [];

    const { data, error } = await supabase
      .from("tickets")
      .select(
        `
        *,
        events (
          id,
          title,
          description,
          image,
          date,
          time,
          location,
          venue,
          price,
          vip_price,
          category,
          organizer_id
        )
      `
      )
      .in("event_id", eventIds)
      .order("purchased_at", { ascending: false });

    if (error) throw error;

    return (data || []).map((row) => ({
      id: row.id,
      user_id: row.user_id,
      user_email: row.user_email,
      customer_name: row.customer_name,
      event_id: row.event_id,
      ticket_type: row.ticket_type || "standard",
      amount: row.amount,
      status: normalizeStatus(row.status),
      payment_id: row.payment_id,
      purchased_at: row.purchased_at || row.created_at,
      qr_payload: row.qr_payload,
      event: Array.isArray(row.events) ? row.events[0] : row.events,
    })) as TicketWithEvent[];
  }

  static async getTicketsByEvent(eventId: string): Promise<TicketWithEvent[]> {
    const { data, error } = await supabase
      .from("tickets")
      .select(`
        *,
        events (
          id, title, date, time, location, venue, price, vip_price
        )
      `)
      .eq("event_id", eventId)
      .order("purchased_at", { ascending: false });

    if (error) throw error;

    return (data || []).map((row) => ({
      id: row.id,
      user_id: row.user_id,
      user_email: row.user_email,
      customer_name: row.customer_name,
      event_id: row.event_id,
      ticket_type: row.ticket_type || "standard",
      amount: row.amount,
      status: normalizeStatus(row.status),
      payment_id: row.payment_id,
      purchased_at: row.purchased_at || row.created_at,
      qr_payload: row.qr_payload,
      event: Array.isArray(row.events) ? row.events[0] : row.events,
    })) as TicketWithEvent[];
  }
}

function normalizeStatus(status: string): Ticket["status"] {
  if (status === "paid" || status === "valid") return "valid";
  if (status === "used") return "used";
  if (status === "expired" || status === "cancelled") return "expired";
  return "pending";
}
