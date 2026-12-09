-- Ficha administrativa, calendario oficial con hora y memoria del artículo 133.1.

alter table topics add column if not exists resolution_url text not null default '';
alter table topics add column if not exists memory_problem text not null default '';
alter table topics add column if not exists memory_necessity text not null default '';
alter table topics add column if not exists memory_objectives text not null default '';
alter table topics add column if not exists memory_alternatives text not null default '';
alter table topics add column if not exists opens_at timestamptz;
alter table topics add column if not exists closes_at timestamptz;

update topics
set opens_at = (starts_on::timestamp at time zone 'Europe/Madrid')
where opens_at is null and starts_on is not null;

update topics
set closes_at = ((ends_on + time '23:59')::timestamp at time zone 'Europe/Madrid')
where closes_at is null and ends_on is not null;

alter table topics drop constraint if exists topics_resolution_url_length;
alter table topics
  add constraint topics_resolution_url_length
  check (char_length(resolution_url) <= 500);

alter table topics drop constraint if exists topics_memory_problem_length;
alter table topics
  add constraint topics_memory_problem_length
  check (char_length(memory_problem) <= 4000);

alter table topics drop constraint if exists topics_memory_necessity_length;
alter table topics
  add constraint topics_memory_necessity_length
  check (char_length(memory_necessity) <= 4000);

alter table topics drop constraint if exists topics_memory_objectives_length;
alter table topics
  add constraint topics_memory_objectives_length
  check (char_length(memory_objectives) <= 4000);

alter table topics drop constraint if exists topics_memory_alternatives_length;
alter table topics
  add constraint topics_memory_alternatives_length
  check (char_length(memory_alternatives) <= 4000);

update topics
set
  memory_problem = 'En el casco histórico las terrazas ocupan la acera y el ruido se prolonga más allá del horario de descanso de las viviendas.',
  memory_necessity = 'La regulación vigente no fija un límite común de ocupación ni de horario, y cada autorización se resuelve de forma singular.',
  memory_objectives = 'Fijar horarios, ocupación y condiciones de mobiliario que permitan la actividad hostelera sin impedir el paso ni el descanso.',
  memory_alternatives = 'Cabe mantener las autorizaciones caso por caso, aprobar una ordenanza común, o exigir un plan de ruido sin crear una norma nueva.'
where id = '11111111-1111-4111-8111-111111111111'
  and memory_problem = '';
