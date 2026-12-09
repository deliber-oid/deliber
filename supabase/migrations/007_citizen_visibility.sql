-- El anon solo lee trámites abiertos o finalizados.
-- Un borrador no es visible, ni tampoco sus afirmaciones.

drop policy if exists topics_public_read on topics;
create policy topics_public_read
  on topics
  for select
  using (status in ('active', 'closed'));

drop policy if exists statements_public_read on statements;
create policy statements_public_read
  on statements
  for select
  using (
    status = 'approved'
    and exists (
      select 1
      from topics
      where topics.id = statements.topic_id
        and topics.status in ('active', 'closed')
    )
  );

comment on table participants is
  'Identidad disociada. Solo el resumen SHA-256 de la sesión anónima. Sin nombre, correo, cuenta ni dirección IP.';

comment on table votes is
  'Voto ligado al participante disociado. Sin datos personales ni dirección IP.';
