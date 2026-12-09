-- Metadatos del expediente administrativo de cada consulta.
-- El voto ciudadano no depende de estas columnas.
-- opened_at y closed_at siguen siendo el momento real de apertura y de cierre.
-- starts_on y ends_on son las fechas formales del trámite que fija el órgano convocante.

alter table topics add column if not exists file_number text;
alter table topics add column if not exists department text;
alter table topics add column if not exists starts_on date;
alter table topics add column if not exists ends_on date;

alter table topics drop constraint if exists topics_file_number_length;
alter table topics
  add constraint topics_file_number_length
  check (file_number is null or char_length(btrim(file_number)) between 1 and 80);

alter table topics drop constraint if exists topics_department_length;
alter table topics
  add constraint topics_department_length
  check (department is null or char_length(btrim(department)) between 1 and 160);

alter table topics drop constraint if exists topics_formal_dates_order;
alter table topics
  add constraint topics_formal_dates_order
  check (starts_on is null or ends_on is null or ends_on >= starts_on);

update topics
set
  file_number = coalesce(file_number, 'EXP/2026/0142'),
  department = coalesce(department, 'Área de Urbanismo'),
  starts_on = coalesce(starts_on, date '2026-03-02'),
  ends_on = coalesce(ends_on, date '2026-06-30')
where id = '11111111-1111-4111-8111-111111111111';
