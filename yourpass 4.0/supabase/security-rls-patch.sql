-- ============================================================
-- YourPass — Correctifs RLS sécurité (à exécuter dans Supabase SQL Editor)
-- ============================================================

-- ── DONATIONS ───────────────────────────────────────────────

-- ✅ Admins peuvent voir tous les dons (y compris anonymes)
create policy "Admin voit tous les dons"
  on donations for select
  using (
    exists (
      select 1 from profiles
      where profiles.id = auth.uid()
        and profiles.role = 'admin'
    )
  );

-- ✅ Bloquer l'écriture directe depuis le client (anon_key)
--    Toutes les insertions passent par l'API avec service_role
drop policy if exists "Donations visibles pour le donateur" on donations;

create policy "Donations visibles pour le donateur"
  on donations for select
  using (
    auth.uid() = user_id
    OR
    exists (
      select 1 from profiles
      where profiles.id = auth.uid()
        and profiles.role IN ('admin', 'organizer')
    )
  );

create policy "Seul le service_role peut insérer des dons"
  on donations for insert
  with check (false); -- Toujours refusé via anon_key → passe par l'API server-side

create policy "Seul le service_role peut modifier les dons"
  on donations for update
  using (false)
  with check (false);

create policy "Seul le service_role peut supprimer des dons"
  on donations for delete
  using (false);

-- ── CAUSES ──────────────────────────────────────────────────

-- ✅ Empêcher les mises à jour directes des montants levés depuis le client
drop policy if exists "Causes approuvées visibles par tous" on causes;

create policy "Causes approuvées visibles par tous"
  on causes for select
  using (status = 'approved' OR auth.uid() = created_by);

create policy "Admin voit toutes les causes"
  on causes for select
  using (
    exists (
      select 1 from profiles
      where profiles.id = auth.uid()
        and profiles.role = 'admin'
    )
  );

create policy "Seul le service_role peut mettre à jour les causes"
  on causes for update
  using (false)
  with check (false);

create policy "Seul le service_role peut supprimer les causes"
  on causes for delete
  using (false);

-- ── TICKETS ─────────────────────────────────────────────────

-- ✅ S'assurer que les tickets ne sont lisibles que par leur propriétaire ou admin
alter table tickets enable row level security;

create policy if not exists "Propriétaire peut voir ses billets"
  on tickets for select
  using (
    auth.uid() = user_id
    OR
    exists (
      select 1 from profiles
      where profiles.id = auth.uid()
        and profiles.role IN ('admin', 'organizer')
    )
  );

create policy "Seul le service_role peut insérer des billets"
  on tickets for insert
  with check (false);

create policy "Seul le service_role peut modifier les billets"
  on tickets for update
  using (false)
  with check (false);
