-- Valoración técnica por afirmación y conclusiones de la ponencia para el informe de retorno.

alter table topics add column if not exists technical_conclusions text not null default '';
alter table statements add column if not exists analyst_note text not null default '';

alter table topics drop constraint if exists topics_technical_conclusions_length;
alter table topics
  add constraint topics_technical_conclusions_length
  check (char_length(technical_conclusions) <= 8000);

alter table statements drop constraint if exists statements_analyst_note_length;
alter table statements
  add constraint statements_analyst_note_length
  check (char_length(analyst_note) <= 2000);
