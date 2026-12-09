-- Salvaguardas cívicas: memoria congelada, integridad sellada, vales de un solo uso
-- y descarte a cuatro ojos. Los valores por defecto permiten leer expedientes anteriores.

alter table topics add column if not exists memory_rectification text not null default '';
alter table topics add column if not exists scope_note text not null default '';
alter table topics add column if not exists integrity_code text;
alter table topics add column if not exists integrity_issued_at timestamptz;
alter table topics add column if not exists frozen_conclusions text;
alter table topics add column if not exists conclusions_addenda jsonb not null default '[]'::jsonb;
alter table topics add column if not exists close_requested_by text;
alter table topics add column if not exists close_requested_at timestamptz;
alter table topics add column if not exists close_confirmed_by text;

alter table topics drop constraint if exists topics_memory_rectification_length;
alter table topics
  add constraint topics_memory_rectification_length
  check (char_length(memory_rectification) <= 2000);

alter table topics drop constraint if exists topics_scope_note_length;
alter table topics
  add constraint topics_scope_note_length
  check (char_length(scope_note) <= 2000);

alter table statements add column if not exists decided_by text;
alter table statements add column if not exists context text not null default '';
alter table statements add column if not exists pending_rejection_reason text;
alter table statements add column if not exists pending_rejection_by text;

alter table statements drop constraint if exists statements_context_length;
alter table statements
  add constraint statements_context_length
  check (char_length(context) <= 200);

alter table statements drop constraint if exists statements_pending_rejection_check;
alter table statements
  add constraint statements_pending_rejection_check
  check (
    (pending_rejection_reason is null and pending_rejection_by is null)
    or (
      pending_rejection_reason in ('offensive', 'duplicate', 'out_of_competence')
      and pending_rejection_by is not null
      and char_length(pending_rejection_by) between 2 and 80
    )
  );

create table if not exists participation_vales (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references topics (id) on delete cascade,
  code_hash text not null,
  created_at timestamptz not null default now(),
  redeemed_at timestamptz,
  participant_id uuid references participants (id),
  unique (topic_id, code_hash)
);

create unique index if not exists participation_vales_one_participant
  on participation_vales (topic_id, participant_id)
  where participant_id is not null;
