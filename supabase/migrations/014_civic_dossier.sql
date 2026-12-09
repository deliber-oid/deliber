-- Ficha ciudadana, documentos del expediente y análisis de cada medida.

alter table topics add column if not exists civic_briefing jsonb not null default '{
  "summary": "",
  "measures": "",
  "strengths": "",
  "weaknesses": "",
  "affected": "",
  "impact": "",
  "calendar": "",
  "legalBasis": ""
}'::jsonb;

alter table topics drop constraint if exists topics_civic_briefing_length;
alter table topics
  add constraint topics_civic_briefing_length
  check (
    jsonb_typeof(civic_briefing) = 'object'
    and char_length(coalesce(civic_briefing->>'summary', '')) <= 4000
    and char_length(coalesce(civic_briefing->>'measures', '')) <= 4000
    and char_length(coalesce(civic_briefing->>'strengths', '')) <= 4000
    and char_length(coalesce(civic_briefing->>'weaknesses', '')) <= 4000
    and char_length(coalesce(civic_briefing->>'affected', '')) <= 4000
    and char_length(coalesce(civic_briefing->>'impact', '')) <= 4000
    and char_length(coalesce(civic_briefing->>'calendar', '')) <= 4000
    and char_length(coalesce(civic_briefing->>'legalBasis', '')) <= 4000
  );

alter table statements add column if not exists points_for jsonb not null default '[]'::jsonb;
alter table statements add column if not exists points_against jsonb not null default '[]'::jsonb;

alter table statements drop constraint if exists statements_points_for_shape;
alter table statements
  add constraint statements_points_for_shape
  check (jsonb_typeof(points_for) = 'array' and jsonb_array_length(points_for) <= 8);

alter table statements drop constraint if exists statements_points_against_shape;
alter table statements
  add constraint statements_points_against_shape
  check (jsonb_typeof(points_against) = 'array' and jsonb_array_length(points_against) <= 8);

create table if not exists topic_documents (
  id          uuid primary key,
  topic_id    uuid not null references topics (id) on delete cascade,
  title       text not null,
  file_name   text not null,
  mime_type   text not null,
  size_bytes  integer not null,
  created_at  timestamptz not null default now(),
  constraint topic_documents_title_length check (char_length(title) between 1 and 180),
  constraint topic_documents_file_name_length check (char_length(file_name) between 1 and 240),
  constraint topic_documents_mime check (
    mime_type in ('application/pdf', 'text/plain', 'image/png', 'image/jpeg', 'image/webp')
  ),
  constraint topic_documents_size check (size_bytes > 0 and size_bytes <= 8388608)
);

create index if not exists topic_documents_topic_idx
  on topic_documents (topic_id, created_at);

alter table topic_documents enable row level security;

update topics
set civic_briefing = jsonb_build_object(
  'summary', 'Consulta previa sobre horarios, ocupación de acera y ruido de las terrazas del casco histórico. El texto de la ordenanza todavía no está redactado.',
  'measures', 'Cierre entre semana a las 23:30; ocupación máxima de la mitad del ancho peatonal; recogida del mobiliario al cerrar; silencio de la música exterior desde las 22:00; plan de ruido en terrazas grandes; freno a nuevas licencias en calles saturadas.',
  'strengths', 'Da una regla común donde hoy cada autorización se resuelve aparte, y protege el paso y el descanso.',
  'weaknesses', 'Puede reducir la actividad de noche y dejar fuera terrazas en calles muy estrechas.',
  'affected', 'Hostelería del casco histórico, viviendas de esas calles y quien camina por ellas.',
  'impact', 'Cambia el uso nocturno de la acera. No fija todavía una cifra de presupuesto municipal.',
  'calendar', 'La ordenanza, si se aprueba, se aplicaría en la temporada siguiente a su publicación.',
  'legalBasis', 'Artículo 133.1 de la Ley 39/2015. La competencia municipal de ordenación de la vía pública.'
)
where id = '11111111-1111-4111-8111-111111111111';

update statements
set
  points_for = '["Protege el descanso entre semana.","Alinea el cierre con otras zonas residenciales."]'::jsonb,
  points_against = '["Recorta el servicio de cenas largas.","En verano la calle vive más tarde."]'::jsonb
where id = '22222222-2222-4222-8222-222222222201';

update statements
set
  points_for = '["Deja paso a sillas de ruedas y carritos.","La acera sigue siendo transitable."]'::jsonb,
  points_against = '["En calles estrechas casi no cabe una terraza.","Algunos locales perderían la mayor parte de las mesas."]'::jsonb
where id = '22222222-2222-4222-8222-222222222202';

update statements
set
  points_for = '["De noche la acera queda libre.","Evita mobiliario abandonado."]'::jsonb,
  points_against = '["Exige personal al cierre.","El montaje de cada día añade coste."]'::jsonb
where id = '22222222-2222-4222-8222-222222222203';

update statements
set
  points_for = '["Baja el ruido en las viviendas.","El horario es fácil de comprobar."]'::jsonb,
  points_against = '["Parte del ambiente de la terraza depende de la música.","Un límite único no distingue calles peatonales y residenciales."]'::jsonb
where id = '22222222-2222-4222-8222-222222222204';

update statements
set
  points_for = '["Obliga a medir el ruido y a corregirlo.","Concentra el control en las terrazas de más impacto."]'::jsonb,
  points_against = '["El trámite puede ser caro.","Si el umbral no es claro, también alcanza a locales pequeños."]'::jsonb
where id = '22222222-2222-4222-8222-222222222205';

update statements
set
  points_for = '["Evita calles que ya no se pueden cruzar.","Reparte mejor la actividad por el barrio."]'::jsonb,
  points_against = '["Cierra la puerta a negocios nuevos.","Hace falta un criterio público de saturación."]'::jsonb
where id = '22222222-2222-4222-8222-222222222206';
