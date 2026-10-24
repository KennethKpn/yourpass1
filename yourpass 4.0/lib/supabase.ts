import { createBrowserClient } from "@supabase/auth-helpers-nextjs";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

/** Client navigateur — session stockée en cookies (compatible middleware SSR). */
export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);

export type UserRole = "user" | "organizer" | "admin";

export type SignUpResult = {
  needsEmailConfirmation: boolean;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          firstname: string;
          lastname: string;
          email: string;
          phone?: string;
          avatar_url?: string;
          role: UserRole;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          firstname: string;
          lastname: string;
          email: string;
          phone?: string;
          avatar_url?: string;
          role?: UserRole;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          firstname?: string;
          lastname?: string;
          email?: string;
          phone?: string;
          avatar_url?: string;
          role?: UserRole;
          created_at?: string;
          updated_at?: string;
        };
      };
      tickets: {
        Row: {
          id: string;
          user_id: string;
          event_id: string;
          ticket_type: "standard" | "vip";
          amount: number;
          status: "valid" | "used" | "expired";
          purchased_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          event_id: string;
          ticket_type: "standard" | "vip";
          amount: number;
          status?: "valid" | "used" | "expired";
          purchased_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          event_id?: string;
          ticket_type?: "standard" | "vip";
          amount?: number;
          status?: "valid" | "used" | "expired";
          purchased_at?: string;
        };
      };
      events: {
        Row: {
          id: string;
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
          organizer_id: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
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
          featured?: boolean;
          organizer_id: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string;
          image?: string;
          date?: string;
          time?: string;
          location?: string;
          venue?: string;
          price?: number;
          vip_price?: number;
          category?: string;
          featured?: boolean;
          organizer_id?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
};
