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

-- Index utiles
create index if not exists idx_workspace_members_user on public.workspace_members(user_id);
create index if not exists idx_competitors_workspace on public.competitors(workspace_id);

-- Activer Row Level Security (RLS)
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.company_profiles enable row level security;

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
