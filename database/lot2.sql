-- 1. Captures / observations de collecte par source surveillée
create table if not exists public.source_snapshots (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  monitored_source_id uuid not null references public.monitored_sources(id) on delete cascade,
  collected_at timestamptz not null default now(),
  published_at timestamptz,
  extracted_content text,
  content_hash text,
  collection_status text not null default 'ok' check (
    collection_status in ('ok', 'error', 'blocked', 'partial')
  ),
  error_message text,
  created_at timestamptz not null default now()
);

-- 2. Événements de changement détectés (fil central)
create table if not exists public.change_events (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  competitor_id uuid not null references public.competitors(id) on delete cascade,
  monitored_source_id uuid references public.monitored_sources(id) on delete set null,
  category text not null check (
    category in (
      'prix', 'offre', 'fonctionnalite', 'produit',
      'actualite', 'communication', 'page'
    )
  ),
  title text not null,
  summary text not null,
  old_value text,
  new_value text,
  importance text not null default 'moyenne' check (
    importance in ('faible', 'moyenne', 'elevee', 'critique')
  ),
  certainty text not null default 'confirme' check (
    certainty in ('confirme', 'incertain', 'indisponible')
  ),
  fingerprint text not null,
  detected_at timestamptz not null default now(),
  published_at timestamptz,
  source_url text,
  is_read boolean not null default false,
  is_saved boolean not null default false,
  is_flagged_incorrect boolean not null default false,
  incorrect_reason text,
  personal_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Suivi des offres et tarifs par concurrent
create table if not exists public.offer_records (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  competitor_id uuid not null references public.competitors(id) on delete cascade,
  monitored_source_id uuid references public.monitored_sources(id) on delete set null,
  offer_name text not null,
  price_amount numeric(12, 2),
  currency text,
  billing_period text,
  features text[] not null default '{}',
  limits_summary text,
  promotion_text text,
  commercial_terms text,
  certainty text not null default 'confirme' check (
    certainty in ('confirme', 'incertain', 'indisponible')
  ),
  source_url text,
  last_observed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Historique des variations d'offres / prix
create table if not exists public.offer_price_history (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  offer_record_id uuid not null references public.offer_records(id) on delete cascade,
  previous_price numeric(12, 2),
  new_price numeric(12, 2),
  currency text,
  billing_period text,
  change_type text not null check (
    change_type in (
      'creation', 'hausse_prix', 'baisse_prix', 'modification_formule',
      'suppression_formule', 'promotion', 'conditions', 'indisponible'
    )
  ),
  observed_at timestamptz not null default now(),
  source_url text
);

-- Index utiles pour les filtres, l'historique et la déduplication
create index if not exists idx_snapshots_source_date on public.source_snapshots(monitored_source_id, collected_at desc);
create index if not exists idx_snapshots_hash on public.source_snapshots(monitored_source_id, content_hash);
create index if not exists idx_change_events_workspace_date on public.change_events(workspace_id, detected_at desc);
create index if not exists idx_change_events_competitor on public.change_events(competitor_id);
create index if not exists idx_change_events_fingerprint on public.change_events(workspace_id, fingerprint);
create index if not exists idx_offer_records_competitor on public.offer_records(competitor_id);
create index if not exists idx_offer_history_offer on public.offer_price_history(offer_record_id, observed_at desc);

-- Activer Row Level Security (RLS)
alter table public.source_snapshots enable row level security;
alter table public.change_events enable row level security;
alter table public.offer_records enable row level security;
alter table public.offer_price_history enable row level security;

-- Politiques RLS : accès réservé aux membres du workspace
create policy "members_can_manage_source_snapshots"
on public.source_snapshots for all
using (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = source_snapshots.workspace_id and wm.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = source_snapshots.workspace_id and wm.user_id = auth.uid()
  )
);

create policy "members_can_manage_change_events"
on public.change_events for all
using (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = change_events.workspace_id and wm.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = change_events.workspace_id and wm.user_id = auth.uid()
  )
);

create policy "members_can_manage_offer_records"
on public.offer_records for all
using (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = offer_records.workspace_id and wm.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = offer_records.workspace_id and wm.user_id = auth.uid()
  )
);

create policy "members_can_manage_offer_price_history"
on public.offer_price_history for all
using (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = offer_price_history.workspace_id and wm.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = offer_price_history.workspace_id and wm.user_id = auth.uid()
  )
);
