-- Âge et accord d'un parent (élèves de 11 à 14 ans).
-- Peut être lancé avant la mise en ligne : le blocage ne commence que lorsque la première personne a déclaré son âge,
-- ce que seule la nouvelle version du site (page « /acces ») permet. L'ancienne version continue donc de marcher.
begin;

create table public.account_access (
  user_id uuid primary key references auth.users (id) on delete cascade,
  birth_month date not null check (extract(day from birth_month) = 1),
  status text not null check (status in ('active', 'pending', 'too_young')),
  ai_allowed boolean not null default false,
  premium_allowed boolean not null default false,
  parent_email text,
  token_hash text unique,
  token_expires_at timestamptz,
  emails_sent smallint not null default 0,
  last_email_at timestamptz,
  parent_decided_at timestamptz,
  created_at timestamptz not null default now(),
  check (status <> 'pending' or parent_email is not null)
);
comment on table public.account_access is 'Âge déclaré et accord parental. Écrit uniquement par le serveur.';

alter table public.account_access enable row level security;
revoke all on public.account_access from anon, authenticated;
grant all on public.account_access to service_role;
-- L'élève voit son statut, jamais l'empreinte du lien envoyé au parent.
grant select (user_id, birth_month, status, ai_allowed, premium_allowed, parent_email, token_expires_at, emails_sent, last_email_at) on public.account_access to authenticated;
create policy account_access_select_own on public.account_access for select to authenticated using (user_id = (select auth.uid()));

-- Seul le mois de naissance est connu : on attend la fin du mois des 15 ans.
create function public.account_is_active() returns boolean
language sql stable security definer set search_path to '' as $$
  select not exists (select 1 from public.account_access) or exists (
    select 1 from public.account_access a
    where a.user_id = (select auth.uid())
      and (a.status = 'active' or (a.status = 'pending' and current_date >= a.birth_month + interval '15 years 1 month'))
  );
$$;
revoke all on function public.account_is_active() from public, anon;
grant execute on function public.account_is_active() to authenticated, service_role;

-- Règles « restrictives » : elles s'ajoutent aux règles existantes, elles ne les remplacent pas.
do $$
declare t text;
begin
  foreach t in array array['subjects', 'notes', 'homework', 'memos', 'course_pages', 'subject_files', 'ai_conversations', 'ai_messages', 'ai_creations'] loop
    execute format('create policy %I on public.%I as restrictive for all to authenticated using ((select public.account_is_active())) with check ((select public.account_is_active()))', t || '_compte_actif', t);
  end loop;
end $$;
create policy user_files_compte_actif on storage.objects as restrictive for all to authenticated
  using (bucket_id <> all (array['documents', 'avatars']) or (select public.account_is_active()))
  with check (bucket_id <> all (array['documents', 'avatars']) or (select public.account_is_active()));

-- Demandes sans réponse après 7 jours : supprimées chaque jour par netlify/functions/purge-demandes.mts.
-- Un compte qui a déjà du contenu ou un abonnement n'est jamais supprimé automatiquement.
create function public.expired_access_requests() returns table (user_id uuid)
language sql stable security definer set search_path to '' as $$
  select a.user_id from public.account_access a
  where ((a.status = 'pending' and a.token_expires_at < now() and current_date < a.birth_month + interval '15 years 1 month')
      or (a.status = 'too_young' and a.created_at < now() - interval '7 days'))
    and not exists (select 1 from public.subjects x where x.user_id = a.user_id)
    and not exists (select 1 from public.notes x where x.user_id = a.user_id)
    and not exists (select 1 from public.memos x where x.user_id = a.user_id)
    and not exists (select 1 from public.homework x where x.user_id = a.user_id)
    and not exists (select 1 from public.subscriptions x where x.user_id = a.user_id)
  limit 200;
$$;
revoke all on function public.expired_access_requests() from public, anon, authenticated;
grant execute on function public.expired_access_requests() to service_role;

commit;
