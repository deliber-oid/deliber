-- Voto deliberativo en una sola transacción.
-- El upsert usa (statement_id, participant_id). El participante ya es único por el hash de sesión.
-- Si el trámite no está activo, la función aborta antes de tocar votes.

create or replace function public.cast_deliberative_vote(
  p_statement_id uuid,
  p_participant_id uuid,
  p_vote_value smallint
)
returns table (
  id uuid,
  statement_id uuid,
  participant_id uuid,
  vote_value smallint,
  created_at timestamptz
)
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_statement_status statement_status;
  v_topic_status topic_status;
begin
  if p_vote_value not in (-1, 0, 1) then
    raise exception 'Valor de voto no válido.' using errcode = '22023';
  end if;

  select s.status, t.status
    into v_statement_status, v_topic_status
  from public.statements s
  join public.topics t on t.id = s.topic_id
  where s.id = p_statement_id
  for update of s, t;

  if v_statement_status is null then
    raise exception 'Afirmación no disponible.' using errcode = 'P0002';
  end if;

  if v_statement_status <> 'approved' then
    raise exception 'Esta afirmación no admite votos.' using errcode = 'P0001';
  end if;

  if v_topic_status = 'closed' then
    raise exception 'El trámite está cerrado: la votación y las nuevas propuestas quedan congeladas.'
      using errcode = 'P0001';
  end if;

  if v_topic_status is distinct from 'active' then
    raise exception 'Esta consulta no admite participación.' using errcode = 'P0001';
  end if;

  return query
  insert into public.votes (statement_id, participant_id, vote_value)
  values (p_statement_id, p_participant_id, p_vote_value)
  on conflict (statement_id, participant_id)
  do update set vote_value = excluded.vote_value
  returning votes.id, votes.statement_id, votes.participant_id, votes.vote_value, votes.created_at;
end;
$$;

revoke all on function public.cast_deliberative_vote(uuid, uuid, smallint) from public;
grant execute on function public.cast_deliberative_vote(uuid, uuid, smallint) to service_role;
