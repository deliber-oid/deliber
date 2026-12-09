"""PCA, K-Means y clasificación de afirmaciones.

Los votos que no existen se imputan con la media del participante para la
geometría del plano. El voto 0 observado se conserva: es una abstención, no
un hueco. Los porcentajes de consenso se calculan solo con votos observados.
"""

from dataclasses import dataclass

import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from sklearn.metrics import silhouette_score

from app.errors import InsufficientSampleError

MIN_PARTICIPANTS = 10
MIN_STATEMENTS = 3
BRIDGE_AGREE_THRESHOLD = 0.65
POLARIZATION_THRESHOLD = 0.75
DIVERGENCE_CONFLICT_THRESHOLD = 1.0
ABSTAIN_NEUTRAL_THRESHOLD = 0.40
AXIS_CORRELATION_THRESHOLD = 0.20

SAMPLE_MESSAGE = (
    "La muestra es insuficiente para el cálculo matricial: "
    "hacen falta al menos 10 participantes y 3 afirmaciones con votos."
)


@dataclass(frozen=True)
class AnalysisResult:
    participants: int
    votes: int
    explained_variance_ratio: np.ndarray
    points: pd.DataFrame
    support: pd.DataFrame
    bridges: pd.DataFrame
    conflicts: pd.DataFrame
    neutrals: pd.DataFrame


def impute_participant_mean(values: np.ndarray) -> np.ndarray:
    """Rellena NaN con la media de la fila. Los ceros observados no se tocan."""
    with np.errstate(all="ignore"):
        row_means = np.nanmean(values, axis=1, keepdims=True)
    return np.where(np.isnan(values), row_means, values)


def analyze_frame(frame: pd.DataFrame) -> AnalysisResult:
    votes = frame.loc[frame["vote_value"].isin([-1, 0, 1]), ["participant_id", "statement_id", "content", "vote_value"]]
    votes = votes.copy()
    votes["participant_id"] = votes["participant_id"].astype(str)
    votes["statement_id"] = votes["statement_id"].astype(str)
    votes["vote_value"] = votes["vote_value"].astype(float)

    participants = votes["participant_id"].nunique()
    statements = votes["statement_id"].nunique()
    if participants < MIN_PARTICIPANTS or statements < MIN_STATEMENTS:
        raise InsufficientSampleError(SAMPLE_MESSAGE)

    matrix = votes.pivot_table(
        index="participant_id",
        columns="statement_id",
        values="vote_value",
        aggfunc="mean",
    )
    matrix = matrix.reindex(index=sorted(matrix.index), columns=sorted(matrix.columns))
    observed = matrix.to_numpy(dtype=float)
    imputed = impute_participant_mean(observed)
    if np.isnan(imputed).any() or _is_flat(imputed):
        raise InsufficientSampleError("La muestra no tiene varianza suficiente para proyectar un plano.")

    pca = PCA(n_components=2, random_state=42)
    coords = pca.fit_transform(imputed)
    if coords.shape != (imputed.shape[0], 2) or not np.isfinite(coords).all():
        raise InsufficientSampleError("La muestra no tiene varianza suficiente para proyectar un plano.")

    labels = _best_kmeans(coords)
    variance = np.nan_to_num(pca.explained_variance_ratio_, nan=0.0)
    contents = votes.drop_duplicates("statement_id").set_index("statement_id")["content"].reindex(matrix.columns)
    classified = _classify(observed, imputed, coords, labels, contents)

    points = pd.DataFrame(
        {
            "participant_id": matrix.index.to_numpy(),
            "x": coords[:, 0],
            "y": coords[:, 1],
            "cluster_id": labels,
        }
    )
    return AnalysisResult(
        participants=int(matrix.shape[0]),
        votes=int(len(votes)),
        explained_variance_ratio=variance,
        points=points,
        support=classified["support"],
        bridges=classified["bridges"],
        conflicts=classified["conflicts"],
        neutrals=classified["neutrals"],
    )


def _is_flat(values: np.ndarray) -> bool:
    return bool(np.allclose(values, values[0]))


def _best_kmeans(coords: np.ndarray) -> np.ndarray:
    k_max = min(5, coords.shape[0] - 1)
    if k_max < 2:
        raise InsufficientSampleError(SAMPLE_MESSAGE)

    best_labels: np.ndarray | None = None
    best_score = -np.inf
    # k solo toma 4 valores. No recorre participantes ni votos.
    for k in range(2, k_max + 1):
        labels = KMeans(n_clusters=k, n_init=10, random_state=42).fit_predict(coords)
        if len(np.unique(labels)) < 2:
            continue
        try:
            score = float(silhouette_score(coords, labels))
        except ValueError:
            continue
        if np.isfinite(score) and score > best_score:
            best_score = score
            best_labels = labels

    if best_labels is None:
        raise InsufficientSampleError("No se ha podido separar grupos de opinión con la muestra actual.")
    return _relabel_by_size(best_labels)


def _relabel_by_size(labels: np.ndarray) -> np.ndarray:
    counts = np.bincount(labels)
    order = np.argsort(-counts, kind="stable")
    remap = np.empty(order.shape[0], dtype=int)
    remap[order] = np.arange(order.shape[0])
    return remap[labels]


def _classify(
    observed: np.ndarray,
    imputed: np.ndarray,
    coords: np.ndarray,
    labels: np.ndarray,
    contents: pd.Series,
) -> dict[str, pd.DataFrame]:
    known = ~np.isnan(observed)
    participant_index, statement_index = np.where(known)
    long = pd.DataFrame(
        {
            "statement_id": contents.index.to_numpy()[statement_index],
            "cluster_id": labels[participant_index],
            "vote": observed[participant_index, statement_index],
        }
    )
    long["agree"] = (long["vote"] == 1).astype(float)
    long["disagree"] = (long["vote"] == -1).astype(float)
    long["abstain"] = (long["vote"] == 0).astype(float)

    support = long.groupby(["statement_id", "cluster_id"], as_index=False).agg(
        voters=("vote", "size"),
        agree_ratio=("agree", "mean"),
        disagree_ratio=("disagree", "mean"),
        abstain_ratio=("abstain", "mean"),
        mean_vote=("vote", "mean"),
    )
    cluster_sizes = pd.Series(labels).value_counts()
    support["participants"] = support["cluster_id"].map(cluster_sizes).astype(int)
    support["weighted_piece"] = support["agree_ratio"] * support["voters"]

    n_clusters = int(labels.max()) + 1
    cluster_columns = list(range(n_clusters))
    agree_wide = support.pivot(index="statement_id", columns="cluster_id", values="agree_ratio").reindex(
        columns=cluster_columns
    )
    disagree_wide = support.pivot(index="statement_id", columns="cluster_id", values="disagree_ratio").reindex(
        columns=cluster_columns
    )
    mean_wide = support.pivot(index="statement_id", columns="cluster_id", values="mean_vote").reindex(
        columns=cluster_columns
    )
    weighted = support.groupby("statement_id")["weighted_piece"].sum() / support.groupby("statement_id")["voters"].sum()
    divergence = mean_wide.max(axis=1) - mean_wide.min(axis=1)
    is_bridge = agree_wide.notna().all(axis=1) & (agree_wide > BRIDGE_AGREE_THRESHOLD).all(axis=1)
    is_polarized = (agree_wide > POLARIZATION_THRESHOLD).any(axis=1) & (disagree_wide > POLARIZATION_THRESHOLD).any(
        axis=1
    )
    is_conflict = ~is_bridge & (is_polarized.fillna(False) | (divergence >= DIVERGENCE_CONFLICT_THRESHOLD))

    known_counts = known.sum(axis=0)
    abstain_ratio = pd.Series(
        np.divide(
            ((observed == 0) & known).sum(axis=0),
            known_counts,
            out=np.zeros(known_counts.shape[0], dtype=float),
            where=known_counts > 0,
        ),
        index=contents.index,
    )
    max_axis_correlation = pd.Series(_axis_correlation(imputed, coords), index=contents.index)
    is_neutral = ~is_bridge & ~is_conflict & (
        (abstain_ratio >= ABSTAIN_NEUTRAL_THRESHOLD) | (max_axis_correlation < AXIS_CORRELATION_THRESHOLD)
    )

    catalog = pd.DataFrame(
        {
            "content": contents,
            "weighted_support": weighted,
            "divergence": divergence,
            "polarized": is_polarized.reindex(contents.index).fillna(False).astype(bool),
            "abstain_ratio": abstain_ratio,
            "max_axis_correlation": max_axis_correlation,
        }
    )
    bridge_mask = is_bridge.reindex(catalog.index).fillna(False).astype(bool)
    conflict_mask = is_conflict.reindex(catalog.index).fillna(False).astype(bool)
    neutral_mask = is_neutral.reindex(catalog.index).fillna(False).astype(bool)
    bridges = catalog.loc[bridge_mask].sort_values("weighted_support", ascending=False)
    conflicts = catalog.loc[conflict_mask].sort_values("divergence", ascending=False)
    neutrals = catalog.loc[neutral_mask].sort_values("abstain_ratio", ascending=False)
    return {"support": support, "bridges": bridges, "conflicts": conflicts, "neutrals": neutrals}


def _axis_correlation(imputed: np.ndarray, coords: np.ndarray) -> np.ndarray:
    rows = imputed.shape[0]
    if rows < 2:
        return np.zeros(imputed.shape[1], dtype=float)
    centered_votes = imputed - imputed.mean(axis=0)
    centered_plane = coords - coords.mean(axis=0)
    numerator = centered_votes.T @ centered_plane / (rows - 1)
    denominator = np.outer(centered_votes.std(axis=0, ddof=1), centered_plane.std(axis=0, ddof=1))
    correlation = np.divide(
        numerator,
        denominator,
        out=np.zeros_like(numerator),
        where=denominator > 1e-12,
    )
    return np.max(np.abs(correlation), axis=1)
