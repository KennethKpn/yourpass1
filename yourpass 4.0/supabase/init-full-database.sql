-- ============================================================
-- YourPass 4.0 — INITIALISATION COMPLÈTE DE LA BASE SUPABASE
-- À copier et exécuter dans : Supabase Dashboard > SQL Editor > New query
-- ============================================================

-- 1. EXTENSIONS
create extension if not exists "uuid-ossp";

-- ============================================================
-- 2. TABLE PROFILES (Utilisateurs & Rôles)
-- ============================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  firstname text default '',
  lastname text default '',
  email text default '',
  phone text,
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'organizer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Politiques RLS profiles
create policy "Les profils sont visibles par tous les utilisateurs connectés"
  on public.profiles for select
  using (true);

create policy "L'utilisateur peut modifier son propre profil"
  on public.profiles for update
  using (auth.uid() = id);

create policy "L'utilisateur peut insérer son propre profil"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Trigger automatique pour créer un profil à chaque inscription Supabase Auth
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, firstname, lastname, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'firstname', new.raw_user_meta_data->>'given_name', ''),
    coalesce(new.raw_user_meta_data->>'lastname', new.raw_user_meta_data->>'family_name', ''),
    coalesce(new.raw_user_meta_data->>'role', 'user')
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- 3. TABLE EVENTS (Événements)
-- ============================================================
create table if not exists public.events (
  id text primary key default gen_random_uuid()::text,
  title text not null,
  description text not null,
  image text not null default '',
  images text[] default array[]::text[],
  date text not null,
  time text not null,
  location text not null,
  venue text not null,
  price integer not null default 0 check (price >= 0),
  vip_price integer,
  category text not null,
  featured boolean not null default false,
  organizer_id text,
  total_tickets integer not null default 0 check (total_tickets >= 0),
  remaining_tickets integer not null default 0 check (remaining_tickets >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.events enable row level security;

create policy "Les événements sont publics et visibles par tous"
  on public.events for select
  using (true);

create policy "Les organisateurs et admins peuvent créer des événements"
  on public.events for insert
  with check (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and profiles.role in ('organizer', 'admin')
    )
  );

create policy "Les organisateurs et admins peuvent modifier des événements"
  on public.events for update
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and profiles.role in ('organizer', 'admin')
    )
  );

create policy "Les organisateurs et admins peuvent supprimer des événements"
  on public.events for delete
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and profiles.role in ('organizer', 'admin')
    )
  );

-- ============================================================
-- 4. TABLE TICKETS (Billets achetés)
-- ============================================================
create table if not exists public.tickets (
  id text primary key default gen_random_uuid()::text,
  user_id uuid references auth.users(id) on delete set null,
  user_email text,
  customer_name text,
  event_id text not null references public.events(id) on delete cascade,
  ticket_type text not null default 'standard' check (ticket_type in ('standard', 'vip')),
  amount integer not null default 0 check (amount >= 0),
  status text not null default 'valid' check (status in ('valid', 'used', 'expired', 'pending')),
  payment_id text,
  purchased_at timestamptz not null default now(),
  qr_payload text
);

alter table public.tickets enable row level security;

create policy "Le propriétaire ou admin peut voir ses billets"
  on public.tickets for select
  using (
    auth.uid() = user_id
    or exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and profiles.role in ('admin', 'organizer')
    )
  );

-- Les écritures passent par le service_role (API Webhook / Checkout)
create policy "Seul le service_role peut insérer des billets"
  on public.tickets for insert
  with check (false);

create policy "Seul le service_role peut modifier des billets"
  on public.tickets for update
  using (false);

-- ============================================================
-- 5. TABLE CAUSES (Dons & Solidarité)
-- ============================================================
create table if not exists public.causes (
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

alter table public.causes enable row level security;

create policy "Causes approuvées visibles par tous"
  on public.causes for select
  using (status = 'approved' or auth.uid() = created_by);

create policy "Admin voit toutes les causes"
  on public.causes for select
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and profiles.role = 'admin'
    )
  );

create policy "Utilisateurs connectés peuvent soumettre une cause"
  on public.causes for insert
  with check (auth.uid() is not null);

create policy "Seul le service_role peut mettre à jour les causes"
  on public.causes for update
  using (false);

create policy "Seul le service_role peut supprimer les causes"
  on public.causes for delete
  using (false);

-- ============================================================
-- 6. TABLE DONATIONS (Dons effectués)
-- ============================================================
create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  cause_id uuid not null references public.causes(id) on delete cascade,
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

alter table public.donations enable row level security;

create policy "Donations visibles pour le donateur ou admin"
  on public.donations for select
  using (
    (auth.uid() = user_id and not is_anonymous)
    or exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and profiles.role = 'admin'
    )
  );

create policy "Seul le service_role peut insérer des dons"
  on public.donations for insert
  with check (false);

create policy "Seul le service_role peut modifier des dons"
  on public.donations for update
  using (false);

-- ============================================================
-- 7. ÉVÉNEMENTS DE DÉMONSTRATION (SEED INITIAL)
-- ============================================================
insert into public.events (id, title, description, image, images, date, time, location, venue, price, vip_price, category, featured, total_tickets, remaining_tickets)
values 
  ('1', 'WeLoveYa Festival', 'La plus grande fête de la musique au Bénin avec des artistes nationaux et internationaux, des stands gastronomiques et une ambiance électrique.', '/image video/welove.jpg', array['/image video/welove.jpg'], '2025-07-15', '18:00 - 23:00', 'Cotonou', 'Stade de l''Amitié Général Mathieu Kérékou', 5000, 15000, 'Festival', true, 1000, 750),
  ('2', 'Eat & Drink Festival', 'Découvrez les saveurs du Bénin et d''ailleurs. Dégustations, chefs réputés, concerts live et animations pour toute la famille.', '/image video/eatdrink.jpeg', array['/image video/eatdrink.jpeg'], '2025-08-20', '12:00 - 22:00', 'Porto-Novo', 'Place Jean Bayol', 3000, 7500, 'Gastronomie', true, 500, 400),
  ('3', 'Vodun Days', 'Célébration des arts, de la culture et des traditions vodoun. Cérémonies rituelles, danses traditionnelles, expositions et visites guidées.', '/image video/vodun.jpeg', array['/image video/vodun.jpeg'], '2025-01-10', '09:00 - 20:00', 'Ouidah', 'Plage de Ouidah', 0, null, 'Culture', true, 2000, 1500)
on conflict (id) do nothing;
