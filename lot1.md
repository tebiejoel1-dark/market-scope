-- Extension pour les UUID
create extension if not exists "pgcrypto";

-- 1. Espaces de travail (Workspaces)
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Membres et rôles par workspace ('admin' | 'member')
create table if not exists public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'member')),
  created_at timestamptz not null default now(),
  unique (workspace_id, user_id)
);

-- 3. Profil de l'entreprise client (lié au workspace)
create table if not exists public.company_profiles (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null unique references public.workspaces(id) on delete cascade,
  company_name text not null,
  website_url text,
  sector text,
  offer_description text,
  target_markets text[] not null default '{}',
  product_categories text[] not null default '{}',
  monitored_topics text[] not null default '{}',
  updated_at timestamptz not null default now()
);

-- 4. Concurrents suivis
create table if not exists public.competitors (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  website_url text,
  sector text,
  main_market text,
  description text,
  products_to_watch text[] not null default '{}',
  groups text[] not null default '{}',
  priority text not null default 'moyenne' check (priority in ('basse', 'moyenne', 'haute', 'critique')),
  personal_notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Pages / sources web à surveiller par concurrent
create table if not exists public.monitored_sources (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  competitor_id uuid not null references public.competitors(id) on delete cascade,
  url text not null,
  page_type text not null default 'autre' check (
    page_type in (
      'accueil', 'produits', 'tarifs', 'fonctionnalites',
      'offres', 'recrutement', 'blog', 'apropos', 'autre'
    )
  ),
  status text not null default 'pending' check (
    status in ('pending', 'active', 'error', 'blocked', 'paused')
  ),
  last_status_message text,
  last_checked_at timestamptz,
  created_at timestamptz not null default now()
);

-- Index utiles
create index if not exists idx_workspace_members_user on public.workspace_members(user_id);
create index if not exists idx_competitors_workspace on public.competitors(workspace_id);
create index if not exists idx_monitored_sources_competitor on public.monitored_sources(competitor_id);

-- Activer Row Level Security (RLS)
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.company_profiles enable row level security;
alter table public.competitors enable row level security;
alter table public.monitored_sources enable row level security;

-- Politiques RLS : accès uniquement aux workspaces dont l'utilisateur est membre
create policy "members_can_view_workspaces"
on public.workspaces for select
using (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = workspaces.id and wm.user_id = auth.uid()
  )
);

create policy "users_can_view_own_memberships"
on public.workspace_members for select
using (user_id = auth.uid());

create policy "members_can_manage_company_profile"
on public.company_profiles for all
using (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = company_profiles.workspace_id and wm.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = company_profiles.workspace_id and wm.user_id = auth.uid()
  )
);

create policy "members_can_manage_competitors"
on public.competitors for all
using (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = competitors.workspace_id and wm.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = competitors.workspace_id and wm.user_id = auth.uid()
  )
);

create policy "members_can_manage_monitored_sources"
on public.monitored_sources for all
using (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = monitored_sources.workspace_id and wm.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = monitored_sources.workspace_id and wm.user_id = auth.uid()
  )
);