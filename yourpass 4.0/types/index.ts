export type UserRole = "user" | "organizer" | "admin";

export interface Event {
  id: string;
  title: string;
  description: string;
  image: string;
  images?: string[];
  date: string;
  time: string;
  location: string;
  venue: string;
  price: number;
  vip_price?: number;
  category: string;
  featured: boolean;
  organizer_id: string;
  total_tickets: number;
  remaining_tickets: number;
  created_at: string;
  updated_at: string;
}

export interface Ticket {
  id: string;
  user_id?: string;
  user_email?: string;
  customer_name?: string;
  event_id: string;
  ticket_type: "standard" | "vip";
  amount: number;
  status: "valid" | "used" | "expired" | "pending";
  payment_id?: string;
  purchased_at: string;
  qr_payload?: string;
}

export interface TicketWithEvent extends Ticket {
  event?: Event;
}

export interface Profile {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  phone?: string;
  avatar_url?: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Partner {
  id: string;
  name: string;
  description: string;
  logo: string;
  website?: string;
  category: string;
}

export interface EventFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  dateFrom?: string;
  dateTo?: string;
  location?: string;
  search?: string;
}
