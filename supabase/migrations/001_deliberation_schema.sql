-- Ágora — esquema de deliberación ciudadana
-- Consulta pública previa. Sin datos personales, sin IP, sin correo.
-- Aplicar en el SQL Editor de Supabase o con `supabase db push`.

create extension if not exists pgcrypto;

create type topic_status as enum ('draft', 'active', 'closed');
create type statement_status as enum ('approved', 'pending_moderation');

create table topics (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text not null,
  status      topic_status not null default 'draft',
  created_at  timestamptz not null default now()
);

create table participants (
  id                  uuid primary key default gen_random_uuid(),
  topic_id            uuid not null references topics (id) on delete cascade,
  session_token_hash  text not null,
  created_at          timestamptz not null default now(),
  constraint participants_topic_session_unique unique (topic_id, session_token_hash)
);

create table statements (
  id                        uuid primary key default gen_random_uuid(),
  topic_id                  uuid not null references topics (id) on delete cascade,
  content                   text not null,
  created_by_participant_id uuid references participants (id) on delete set null,
  status                    statement_status not null default 'pending_moderation',
  order_index               integer not null default 0,
  constraint statements_content_length check (char_length(content) between 1 and 140)
);

create table votes (
  id              uuid primary key default gen_random_uuid(),
  statement_id    uuid not null references statements (id) on delete cascade,
  participant_id  uuid not null references participants (id) on delete cascade,
  vote_value      smallint not null,
  created_at      timestamptz not null default now(),
  constraint votes_value_check check (vote_value in (-1, 0, 1)),
  constraint votes_statement_participant_unique unique (statement_id, participant_id)
);

create index statements_topic_status_order_idx
  on statements (topic_id, status, order_index);

create index votes_participant_id_idx
  on votes (participant_id);

-- Agregación de resultados por afirmación, sin necesidad de leer identidades.
create index votes_statement_value_idx
  on votes (statement_id, vote_value);

alter table topics enable row level security;
alter table statements enable row level security;
alter table participants enable row level security;
alter table votes enable row level security;

-- Lectura pública acotada. No hay políticas de escritura ni de lectura
-- sobre participants o votes: el navegador no puede enumerarlos con la anon key.
-- El servidor usa la service role, que omite RLS.
create policy topics_public_read
  on topics
  for select
  using (status = 'active');

create policy statements_public_read
  on statements
  for select
  using (status = 'approved');
