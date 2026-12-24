-- ==============================================================================
-- Cadensa: Tabla emotional_checkins con Zero Trust RLS
-- Registro emocional post-sesión (escala 1-5 + situación temida + defusión ACT/CBT).
-- ==============================================================================

create table if not exists public.emotional_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade not null,
  tension_level smallint not null check (tension_level between 1 and 5),
  feared_situation text not null default '',
  defusion_prompt text,
  technique_id text not null default 'sts',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Habilitar Row Level Security (Zero Trust)
alter table public.emotional_checkins enable row level security;

-- Políticas de aislamiento estricto por user_id = auth.uid()
create policy "Usuarios consultan solo sus registros emocionales"
  on public.emotional_checkins
  for select
  using (auth.uid() = user_id);

create policy "Usuarios insertan solo sus registros emocionales"
  on public.emotional_checkins
  for insert
  with check (auth.uid() = user_id);

create policy "Usuarios eliminan solo sus registros emocionales"
  on public.emotional_checkins
  for delete
  using (auth.uid() = user_id);

-- Índice para consultas de tendencia semanal por usuario
create index if not exists idx_emotional_checkins_user_created
  on public.emotional_checkins (user_id, created_at desc);
