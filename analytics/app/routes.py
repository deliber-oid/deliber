import logging
from uuid import UUID

from fastapi import APIRouter, HTTPException

from app.errors import DatabaseUnavailableError, InsufficientSampleError, TopicNotFoundError
from app.present import to_insights, to_points, to_summary
from app.schemas import ErrorBody, InsightsResponse, ParticipantPoint, SummaryResponse
from app.service import analyze_topic

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/analytics", tags=["analítica"])

ERRORS = {
    404: {"model": ErrorBody, "description": "La consulta no existe."},
    422: {"model": ErrorBody, "description": "Muestra insuficiente para PCA y clústeres."},
    503: {"model": ErrorBody, "description": "La base de datos no está disponible."},
}


async def _analysis(topic_id: UUID):
    try:
        return await analyze_topic(topic_id)
    except TopicNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except InsufficientSampleError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except DatabaseUnavailableError as exc:
        logger.exception("Lectura analítica fallida para %s", topic_id)
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@router.get(
    "/{topic_id}/summary",
    response_model=SummaryResponse,
    responses=ERRORS,
    summary="Métricas globales del mapa de opinión",
    description=(
        "Total de participantes, votos observados, grupos identificados y "
        "varianza explicada por los dos primeros componentes principales."
    ),
)
async def summary(topic_id: UUID) -> SummaryResponse:
    return to_summary(topic_id, await _analysis(topic_id))


@router.get(
    "/{topic_id}/visualization",
    response_model=list[ParticipantPoint],
    responses=ERRORS,
    summary="Coordenadas del plano de opinión",
    description="Un punto por participante: posición PCA (x, y) y grupo asignado.",
)
async def visualization(topic_id: UUID) -> list[ParticipantPoint]:
    return to_points(await _analysis(topic_id))


@router.get(
    "/{topic_id}/insights",
    response_model=InsightsResponse,
    responses=ERRORS,
    summary="Consensos, fricciones y afirmaciones neutras",
    description=(
        "Puente: más del 65% de votos a favor en todos los grupos. "
        "Conflicto: un grupo por encima del 75% a favor y otro por encima del 75% en contra, "
        "o una divergencia de medias de al menos 1 punto en la escala -1 a 1. "
        "Neutra: abstención de al menos el 40% o correlación inferior a 0.20 con los dos ejes."
    ),
)
async def insights(topic_id: UUID) -> InsightsResponse:
    return to_insights(await _analysis(topic_id))
