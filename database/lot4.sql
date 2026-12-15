-- 1. Préférences de notification par utilisateur et workspace
create table if not exists public.notification_preferences (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  categories text[] not null default '{"prix","offre","fonctionnalite","actualite","page"}',
  frequency text not null default 'immediate' check (
    frequency in ('immediate', 'digest_weekly', 'digest_monthly')
  ),
  only_important boolean not null default true,
  email_enabled boolean not null default true,
  in_app_enabled boolean not null default true,
  updated_at timestamptz not null default now(),
  unique (workspace_id, user_id)
);

-- 2. Alertes et notifications détectées
create table if not exists public.alerts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  competitor_id uuid references public.competitors(id) on delete set null,
  change_event_id uuid references public.change_events(id) on delete cascade,
  category text not null check (
    category in (
      'prix', 'offre', 'fonctionnalite', 'produit',
      'actualite', 'communication', 'page'
    )
  ),
  title text not null,
  message text not null,
  importance text not null default 'elevee' check (
    importance in ('faible', 'moyenne', 'elevee', 'critique')
  ),
  is_read boolean not null default false,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

-- 3. Rapports de veille (à la demande ou planifiés)
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  created_by uuid references auth.users(id) on delete set null,
  title text not null,
  schedule_type text not null default 'manual' check (
    schedule_type in ('manual', 'weekly', 'monthly')
  ),
  detail_level text not null default 'standard' check (
    detail_level in ('synthetique', 'standard', 'detaille')
  ),
  period_start timestamptz not null,
  period_end timestamptz not null,
  competitor_ids uuid[] not null default '{}',
  included_categories text[] not null default '{}',
  highlighted_topics text[] not null default '{}',
  executive_summary text,
  content_sections jsonb not null default '{}'::jsonb,
  sources_snapshot jsonb not null default '[]'::jsonb,
  has_confirmed_data boolean not null default true,
  pdf_storage_path text,
  status text not null default 'generated' check (
    status in ('scheduled', 'generating', 'generated', 'failed')
  ),
  next_run_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Catalogue des formules d'abonnement SaaS
create table if not exists public.subscription_plans (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text,
  max_competitors int not null default 5,
  max_sources int not null default 20,
  collection_frequency text not null default 'daily' check (
    collection_frequency in ('manual', 'daily', 'twice_daily', 'hourly')
  ),
  max_ai_analyses_per_month int not null default 100,
  max_reports_per_month int not null default 10,
  max_members int not null default 3,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 5. Abonnement actif d'un workspace
create table if not exists public.workspace_subscriptions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null unique references public.workspaces(id) on delete cascade,
  plan_id uuid not null references public.subscription_plans(id),
  status text not null default 'active' check (
    status in ('trialing', 'active', 'past_due', 'canceled', 'expired')
  ),
  auto_renew boolean not null default true,
  current_period_start timestamptz not null default now(),
  current_period_end timestamptz not null default (now() + interval '1 month'),
  billing_email text,
  billing_company_name text,
  updated_at timestamptz not null default now()
);

-- 6. Compteurs de consommation par période de facturation
create table if not exists public.workspace_usage_counters (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  period_start date not null,
  period_end date not null,
  ai_analyses_used int not null default 0,
  reports_generated int not null default 0,
  updated_at timestamptz not null default now(),
  unique (workspace_id, period_start, period_end)
);

-- 7. Factures d'abonnement
create table if not exists public.subscription_invoices (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  subscription_id uuid references public.workspace_subscriptions(id) on delete set null,
  invoice_number text not null unique,
  amount numeric(12, 2) not null,
  currency text not null default 'EUR',
  status text not null default 'paid' check (
    status in ('draft', 'open', 'paid', 'void', 'failed')
  ),
  issued_at timestamptz not null default now(),
  paid_at timestamptz,
  invoice_url text
);

-- Index utiles
create index if not exists idx_alerts_workspace_unread on public.alerts(workspace_id, is_read, created_at desc);
create index if not exists idx_reports_workspace_date on public.reports(workspace_id, created_at desc);
create index if not exists idx_reports_schedule on public.reports(schedule_type, next_run_at);
create index if not exists idx_usage_counters_workspace on public.workspace_usage_counters(workspace_id, period_start desc);
create index if not exists idx_invoices_workspace on public.subscription_invoices(workspace_id, issued_at desc);

-- Activer Row Level Security (RLS)
alter table public.notification_preferences enable row level security;
alter table public.alerts enable row level security;
alter table public.reports enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.workspace_subscriptions enable row level security;
alter table public.workspace_usage_counters enable row level security;
alter table public.subscription_invoices enable row level security;

-- Lecture publique des plans actifs pour affichage des formules
create policy "anyone_can_view_active_plans"
on public.subscription_plans for select
using (is_active = true);

-- Politiques RLS : accès réservé aux membres du workspace
create policy "members_can_manage_own_notification_preferences"
on public.notification_preferences for all
using (
  user_id = auth.uid()
  and exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = notification_preferences.workspace_id and wm.user_id = auth.uid()
  )
)
with check (
  user_id = auth.uid()
  and exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = notification_preferences.workspace_id and wm.user_id = auth.uid()
  )
);

create policy "members_can_manage_alerts"
on public.alerts for all
using (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = alerts.workspace_id and wm.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = alerts.workspace_id and wm.user_id = auth.uid()
  )
);

create policy "members_can_manage_reports"
on public.reports for all
using (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = reports.workspace_id and wm.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = reports.workspace_id and wm.user_id = auth.uid()
  )
);

create policy "members_can_view_workspace_subscription"
on public.workspace_subscriptions for select
using (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = workspace_subscriptions.workspace_id and wm.user_id = auth.uid()
  )
);

create policy "admins_can_manage_workspace_subscription"
on public.workspace_subscriptions for all
using (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = workspace_subscriptions.workspace_id
      and wm.user_id = auth.uid()
      and wm.role = 'admin'
  )
)
with check (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = workspace_subscriptions.workspace_id
      and wm.user_id = auth.uid()
      and wm.role = 'admin'
  )
);

create policy "members_can_view_usage_counters"
on public.workspace_usage_counters for select
using (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = workspace_usage_counters.workspace_id and wm.user_id = auth.uid()
  )
);

create policy "admins_can_view_invoices"
on public.subscription_invoices for select
using (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = subscription_invoices.workspace_id
      and wm.user_id = auth.uid()
      and wm.role = 'admin'
  )
);
