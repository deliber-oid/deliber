-- Encuadre jurídico de cada afirmación (art. 133.1 LPAC) y fechas del trámite.
-- El voto ciudadano no depende de estas columnas.

alter table topics add column if not exists opened_at timestamptz;
alter table topics add column if not exists closed_at timestamptz;

alter table statements add column if not exists legal_axis text;

alter table statements drop constraint if exists statements_legal_axis_check;
alter table statements
  add constraint statements_legal_axis_check
  check (legal_axis is null or legal_axis in ('problem', 'necessity', 'objectives', 'alternatives'));

update topics
set opened_at = timestamptz '2026-03-02 08:00:00+00'
where id = '11111111-1111-4111-8111-111111111111'
  and opened_at is null;

update statements set legal_axis = 'problem'
where id in (
  '22222222-2222-4222-8222-222222222201',
  '22222222-2222-4222-8222-222222222202'
);

update statements set legal_axis = 'necessity'
where id = '22222222-2222-4222-8222-222222222203';

update statements set legal_axis = 'objectives'
where id in (
  '22222222-2222-4222-8222-222222222204',
  '22222222-2222-4222-8222-222222222205'
);

update statements set legal_axis = 'alternatives'
where id = '22222222-2222-4222-8222-222222222206';
