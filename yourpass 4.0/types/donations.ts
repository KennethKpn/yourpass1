export type CauseCategory = "person" | "charity_event";

export type CauseStatus = "pending" | "approved" | "rejected" | "closed";

export interface Cause {
  id: string;
  title: string;
  description: string;
  category: CauseCategory;
  subcategory?: string;
  image: string;
  goal_amount: number;
  raised_amount: number;
  contributor_count: number;
  status: CauseStatus;
  created_by?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Donation {
  id: string;
  cause_id: string;
  user_id?: string | null;
  donor_name?: string | null;
  donor_email?: string | null;
  amount: number;
  message?: string | null;
  is_anonymous: boolean;
  payment_id?: string | null;
  payment_provider?: string;
  status: "pending" | "completed" | "failed";
  created_at: string;
}

export const CAUSE_CATEGORY_LABELS: Record<CauseCategory, string> = {
  person: "Personnes en difficulté",
  charity_event: "Événements caritatifs",
};

export const CAUSE_SUBCATEGORIES: Record<CauseCategory, string[]> = {
  person: [
    "Aide médicale",
    "Aide scolaire",
    "Urgence familiale",
    "Aide logement",
    "Aide alimentaire",
  ],
  charity_event: [
    "Collecte humanitaire",
    "Association",
    "Concert caritatif",
    "Levée de fonds",
    "Aide communautaire",
  ],
};
