from uuid import UUID

from app.pipeline import BRIDGE_AGREE_THRESHOLD, AnalysisResult
from app.schemas import (
    BridgeStatement,
    ClusterSupport,
    ConflictStatement,
    InsightsResponse,
    NeutralStatement,
    ParticipantPoint,
    SummaryResponse,
)


def _ratio(value: float) -> float:
    return round(float(value), 4)


def _supports(result: AnalysisResult, statement_id: str) -> list[ClusterSupport]:
    rows = result.support.loc[result.support["statement_id"] == statement_id].sort_values("cluster_id")
    return [
        ClusterSupport(
            cluster_id=int(row.cluster_id),
            participants=int(row.participants),
            voters=int(row.voters),
            agree_ratio=_ratio(row.agree_ratio),
            disagree_ratio=_ratio(row.disagree_ratio),
            abstain_ratio=_ratio(row.abstain_ratio),
            mean_vote=_ratio(row.mean_vote),
        )
        for row in rows.itertuples(index=False)
    ]


def to_summary(topic_id: UUID, result: AnalysisResult) -> SummaryResponse:
    percents = [round(float(ratio) * 100, 2) for ratio in result.explained_variance_ratio]
    return SummaryResponse(
        topic_id=topic_id,
        participants=result.participants,
        votes=result.votes,
        clusters=int(result.points["cluster_id"].nunique()),
        explained_variance_percent=round(sum(percents), 2),
        component_variance_percent=percents,
        bridge_agree_threshold=BRIDGE_AGREE_THRESHOLD,
    )


def to_points(result: AnalysisResult) -> list[ParticipantPoint]:
    return [
        ParticipantPoint(
            participant_id=UUID(str(row.participant_id)),
            x=round(float(row.x), 4),
            y=round(float(row.y), 4),
            cluster_id=int(row.cluster_id),
        )
        for row in result.points.itertuples(index=False)
    ]


def to_insights(result: AnalysisResult) -> InsightsResponse:
    bridges = [
        BridgeStatement(
            statement_id=UUID(str(statement_id)),
            content=str(row.content),
            weighted_support=_ratio(row.weighted_support),
            support_by_cluster=_supports(result, str(statement_id)),
        )
        for statement_id, row in result.bridges.iterrows()
    ]
    conflicts = [
        ConflictStatement(
            statement_id=UUID(str(statement_id)),
            content=str(row.content),
            divergence=_ratio(row.divergence),
            polarized=bool(row.polarized),
            support_by_cluster=_supports(result, str(statement_id)),
        )
        for statement_id, row in result.conflicts.iterrows()
    ]
    neutrals = [
        NeutralStatement(
            statement_id=UUID(str(statement_id)),
            content=str(row.content),
            abstain_ratio=_ratio(row.abstain_ratio),
            max_axis_correlation=_ratio(row.max_axis_correlation),
        )
        for statement_id, row in result.neutrals.iterrows()
    ]
    return InsightsResponse(bridges=bridges, conflicts=conflicts, neutrals=neutrals)
