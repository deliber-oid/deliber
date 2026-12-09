-- Fecha de recepción y motivo tasado de descarte.
-- Aplicar después de confirmar la migración 005.
-- Las propuestas rechazadas dejan de cumplir status = 'approved',
-- así que no entran en la votación ni en la consulta analítica.

alter table statements add column if not exists created_at timestamptz not null default now();
alter table statements add column if not exists rejection_reason text;

alter table statements drop constraint if exists statements_rejection_reason_check;
alter table statements
  add constraint statements_rejection_reason_check
  check (
    rejection_reason is null
    or rejection_reason in ('offensive', 'duplicate', 'out_of_competence')
  );

alter table statements drop constraint if exists statements_rejection_status_check;
alter table statements
  add constraint statements_rejection_status_check
  check (
    (status = 'rejected' and rejection_reason is not null)
    or (status <> 'rejected' and rejection_reason is null)
  );
