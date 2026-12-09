from uuid import UUID

from app.db import session_scope
from app.errors import DatabaseUnavailableError, TopicNotFoundError
from app.pipeline import AnalysisResult, analyze_frame
from app.repository import load_votes, topic_exists


async def analyze_topic(topic_id: UUID) -> AnalysisResult:
    try:
        async with session_scope() as session:
            if not await topic_exists(session, topic_id):
                raise TopicNotFoundError("Consulta no encontrada.")
            frame = await load_votes(session, topic_id)
    except TopicNotFoundError:
        raise
    except DatabaseUnavailableError:
        raise
    except Exception as exc:
        raise DatabaseUnavailableError("No se ha podido leer la base de datos.") from exc
    return analyze_frame(frame)
