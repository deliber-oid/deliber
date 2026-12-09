from uuid import UUID

from pydantic import BaseModel, Field


class ErrorBody(BaseModel):
    detail: str


class SummaryResponse(BaseModel):
    topic_id: UUID
    participants: int = Field(..., ge=0, description="Participantes con al menos un voto observado.")
    votes: int = Field(..., ge=0, description="Votos observados. Las celdas imputadas no cuentan.")
    clusters: int = Field(..., ge=2, le=5, description="Grupos de opinión retenidos tras la silueta.")
    explained_variance_percent: float = Field(
        ...,
        ge=0,
        le=100,
        description="Varianza acumulada de los dos primeros componentes, en porcentaje.",
    )
    component_variance_percent: list[float] = Field(
        ...,
        min_length=2,
        max_length=2,
        description="Porcentaje de varianza de PC1 y de PC2, en ese orden.",
    )
    bridge_agree_threshold: float = Field(
        ...,
        gt=0,
        le=1,
        description="Corte de acuerdo exigido en todos los grupos para un consenso intergrupal.",
    )


class ParticipantPoint(BaseModel):
    participant_id: UUID
    x: float
    y: float
    cluster_id: int = Field(..., ge=0, le=4)


class ClusterSupport(BaseModel):
    cluster_id: int = Field(..., ge=0, le=4)
    participants: int = Field(..., ge=1, description="Tamaño del grupo.")
    voters: int = Field(..., ge=1, description="Miembros del grupo que votaron esta afirmación.")
    agree_ratio: float = Field(..., ge=0, le=1, description="Proporción de votos +1 sobre los votos observados.")
    disagree_ratio: float = Field(..., ge=0, le=1)
    abstain_ratio: float = Field(..., ge=0, le=1)
    mean_vote: float = Field(..., ge=-1, le=1)


class BridgeStatement(BaseModel):
    statement_id: UUID
    content: str
    weighted_support: float = Field(
        ...,
        ge=0,
        le=1,
        description="Proporción de votos +1 ponderada por los votos de cada grupo.",
    )
    support_by_cluster: list[ClusterSupport]


class ConflictStatement(BaseModel):
    statement_id: UUID
    content: str
    divergence: float = Field(
        ...,
        ge=0,
        description="Diferencia entre la media de voto más alta y la más baja de los grupos.",
    )
    polarized: bool = Field(
        ...,
        description="Un grupo supera el 75% a favor y otro el 75% en contra.",
    )
    support_by_cluster: list[ClusterSupport]


class NeutralStatement(BaseModel):
    statement_id: UUID
    content: str
    abstain_ratio: float = Field(..., ge=0, le=1)
    max_axis_correlation: float = Field(
        ...,
        ge=0,
        le=1,
        description="Mayor correlación absoluta de la afirmación con PC1 o PC2.",
    )


class InsightsResponse(BaseModel):
    bridges: list[BridgeStatement] = Field(
        ...,
        description="Consenso transversal: más del 65% de votos +1 en todos los grupos a la vez.",
    )
    conflicts: list[ConflictStatement] = Field(
        ...,
        description="Fricción: regla del 75% o divergencia de medias de al menos 1 punto.",
    )
    neutrals: list[NeutralStatement] = Field(
        ...,
        description="Abstención alta o sin correlación clara con los ejes del plano.",
    )
