-- Marca de la última modificación administrativa del expediente
-- y ficha única de gobernanza del ayuntamiento.

alter table topics add column if not exists updated_at timestamptz;
update topics
set updated_at = coalesce(closed_at, opened_at, created_at)
where updated_at is null;
alter table topics alter column updated_at set default now();
alter table topics alter column updated_at set not null;

create table if not exists institution_settings (
  id                    smallint primary key default 1,
  official_name         text not null default '',
  coat_of_arms_url      text not null default '',
  electronic_office_url text not null default '',
  registry_url          text not null default '',
  privacy_text          text not null default '',
  updated_at            timestamptz,
  constraint institution_settings_singleton check (id = 1),
  constraint institution_settings_name_length check (char_length(official_name) <= 180),
  constraint institution_settings_privacy_length check (char_length(privacy_text) <= 8000)
);

alter table institution_settings enable row level security;

insert into institution_settings (id)
values (1)
on conflict (id) do nothing;
