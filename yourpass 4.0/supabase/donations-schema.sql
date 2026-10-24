-- Schéma dons solidaires YourPass — exécuter dans Supabase SQL Editor

create table if not exists causes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  category text not null check (category in ('person', 'charity_event')),
  subcategory text,
  image text not null default '',
  goal_amount integer not null check (goal_amount > 0),
  raised_amount integer not null default 0 check (raised_amount >= 0),
  contributor_count integer not null default 0 check (contributor_count >= 0),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'closed')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists donations (
  id uuid primary key default gen_random_uuid(),
  cause_id uuid not null references causes(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  donor_name text,
  donor_email text,
  amount integer not null check (amount > 0),
  message text,
  is_anonymous boolean not null default false,
  payment_id text,
  payment_provider text default 'fedapay',
  status text not null default 'pending' check (status in ('pending', 'completed', 'failed')),
  created_at timestamptz not null default now()
);

create index if not exists idx_causes_status on causes(status);
create index if not exists idx_causes_category on causes(category);
create index if not exists idx_donations_cause on donations(cause_id);
create index if not exists idx_donations_payment on donations(payment_id);

alter table causes enable row level security;
alter table donations enable row level security;

create policy "Causes approuvées visibles par tous"
  on causes for select using (status = 'approved');

create policy "Utilisateurs authentifiés proposent une cause"
  on causes for insert with check (auth.uid() is not null);

create policy "Donations visibles pour le donateur"
  on donations for select using (auth.uid() = user_id);
