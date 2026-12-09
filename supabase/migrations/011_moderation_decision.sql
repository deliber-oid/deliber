-- Fecha de la decisión de moderación. Las decisiones anteriores a esta columna quedan sin marca.

alter table statements
  add column if not exists decided_at timestamptz;
