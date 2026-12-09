from uuid import UUID

import pandas as pd
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

VOTE_QUERY = text(
    """
    SELECT
        v.participant_id::text AS participant_id,
        v.statement_id::text AS statement_id,
        s.content AS content,
        v.vote_value::int AS vote_value
    FROM votes AS v
    JOIN statements AS s ON s.id = v.statement_id
    JOIN participants AS p ON p.id = v.participant_id
    WHERE p.topic_id = CAST(:topic_id AS uuid)
      AND s.topic_id = CAST(:topic_id AS uuid)
      AND s.status = 'approved'
      AND v.vote_value IN (-1, 0, 1)
    -- status = 'approved' deja fuera pendientes y rechazadas.
    -- Una propuesta descartada no vuelve a este cálculo.
    """
)

TOPIC_QUERY = text("SELECT 1 FROM topics WHERE id = CAST(:topic_id AS uuid)")


async def topic_exists(session: AsyncSession, topic_id: UUID) -> bool:
    result = await session.execute(TOPIC_QUERY, {"topic_id": str(topic_id)})
    return result.first() is not None


async def load_votes(session: AsyncSession, topic_id: UUID) -> pd.DataFrame:
    result = await session.execute(VOTE_QUERY, {"topic_id": str(topic_id)})
    rows = result.mappings().all()
    if not rows:
        return pd.DataFrame(columns=["participant_id", "statement_id", "content", "vote_value"])
    return pd.DataFrame(rows)
