-- 1. Analyses IA structurées associées aux événements de changement
create table if not exists public.ai_analyses (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  change_event_id uuid not null references public.change_events(id) on delete cascade,
  observed_facts text[] not null default '{}',
  interpretations text[] not null default '{}',
  hypotheses text[] not null default '{}',
  recommendations text[] not null default '{}',
  target_segments text[] not null default '{}',
  source_urls text[] not null default '{}',
  source_event_ids uuid[] not null default '{}',
  model_info text,
  user_feedback text check (
    user_feedback in ('pertinente', 'incorrecte', 'insuffisante')
  ),
  feedback_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (change_event_id)
);

-- 2. Fils de discussion de l'assistant conversationnel de veille
create table if not exists public.assistant_threads (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Messages de l'assistant avec traçabilité des sources et absence d'information
create table if not exists public.assistant_messages (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  thread_id uuid not null references public.assistant_threads(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  insufficient_data boolean not null default false,
  cited_sources jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 4. Comparatifs multi-concurrents enregistrés
create table if not exists public.competitor_comparisons (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  created_by uuid not null references auth.users(id) on delete cascade,
  title text not null,
  competitor_ids uuid[] not null,
  criteria text[] not null default '{}',
  summary_notes text,
  created_at timestamptz not null default now()
);

-- Index utiles
create index if not exists idx_ai_analyses_workspace on public.ai_analyses(workspace_id);
create index if not exists idx_ai_analyses_change_event on public.ai_analyses(change_event_id);
create index if not exists idx_assistant_threads_workspace_user on public.assistant_threads(workspace_id, user_id, updated_at desc);
create index if not exists idx_assistant_messages_thread on public.assistant_messages(thread_id, created_at asc);
create index if not exists idx_competitor_comparisons_workspace on public.competitor_comparisons(workspace_id, created_at desc);

-- Activer Row Level Security (RLS)
alter table public.ai_analyses enable row level security;
alter table public.assistant_threads enable row level security;
alter table public.assistant_messages enable row level security;
alter table public.competitor_comparisons enable row level security;

-- Politiques RLS : accès réservé aux membres du workspace
create policy "members_can_manage_ai_analyses"
on public.ai_analyses for all
using (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = ai_analyses.workspace_id and wm.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = ai_analyses.workspace_id and wm.user_id = auth.uid()
  )
);

create policy "members_can_manage_assistant_threads"
on public.assistant_threads for all
using (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = assistant_threads.workspace_id and wm.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = assistant_threads.workspace_id and wm.user_id = auth.uid()
  )
);

create policy "members_can_manage_assistant_messages"
on public.assistant_messages for all
using (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = assistant_messages.workspace_id and wm.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = assistant_messages.workspace_id and wm.user_id = auth.uid()
  )
);

create policy "members_can_manage_competitor_comparisons"
on public.competitor_comparisons for all
using (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = competitor_comparisons.workspace_id and wm.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = competitor_comparisons.workspace_id and wm.user_id = auth.uid()
  )
);
