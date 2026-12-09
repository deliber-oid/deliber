import numpy as np
import pandas as pd
import pytest

from app.errors import InsufficientSampleError
from app.pipeline import analyze_frame, impute_participant_mean


def _ids(prefix: str, count: int) -> list[str]:
    return [f"{prefix}-{index:02d}" for index in range(count)]


def _frame_from_matrix(matrix: np.ndarray) -> pd.DataFrame:
    participants = np.repeat(_ids("p", matrix.shape[0]), matrix.shape[1])
    statements = np.tile(_ids("s", matrix.shape[1]), matrix.shape[0])
    contents = {
        "s-00": "El grupo A está a favor y el B en contra.",
        "s-01": "Segunda afirmación que separa a los grupos.",
        "s-02": "El grupo B está a favor y el A en contra.",
        "s-03": "Segunda afirmación inversa.",
        "s-04": "Todos los grupos están de acuerdo.",
        "s-05": "Casi nadie se pronuncia.",
    }
    return pd.DataFrame(
        {
            "participant_id": participants,
            "statement_id": statements,
            "content": pd.Series(statements).map(contents),
            "vote_value": matrix.reshape(-1),
        }
    )


def _two_blocs() -> pd.DataFrame:
    group_a = np.tile(np.array([1, 1, -1, -1, 1, 0], dtype=float), (15, 1))
    group_b = np.tile(np.array([-1, -1, 1, 1, 1, 0], dtype=float), (15, 1))
    return _frame_from_matrix(np.vstack([group_a, group_b]))


def test_impute_uses_row_mean_and_preserves_abstention() -> None:
    imputed = impute_participant_mean(np.array([[1.0, np.nan, 0.0]]))

    assert imputed[0, 0] == 1.0
    assert imputed[0, 2] == 0.0
    assert imputed[0, 1] == pytest.approx(0.5)


def test_two_blocs_find_bridge_conflict_and_neutral() -> None:
    result = analyze_frame(_two_blocs())

    assert result.participants == 30
    assert result.votes == 180
    assert result.points["cluster_id"].nunique() == 2
    assert result.explained_variance_ratio.sum() > 0.5
    assert list(result.bridges.index) == ["s-04"]
    assert result.bridges.loc["s-04", "weighted_support"] == pytest.approx(1.0)
    assert set(result.conflicts.index) == {"s-00", "s-01", "s-02", "s-03"}
    assert bool(result.conflicts["polarized"].all())
    assert result.conflicts["divergence"].min() == pytest.approx(2.0)
    assert list(result.neutrals.index) == ["s-05"]
    assert result.neutrals.loc["s-05", "abstain_ratio"] == pytest.approx(1.0)


def test_missing_votes_do_not_count_as_agreement() -> None:
    matrix = np.vstack(
        [
            np.tile(np.array([1, 1, -1, -1, 1, 0], dtype=float), (15, 1)),
            np.tile(np.array([-1, -1, 1, 1, 1, 0], dtype=float), (15, 1)),
        ]
    )
    matrix[0, 4] = np.nan
    result = analyze_frame(_frame_from_matrix(matrix).dropna(subset=["vote_value"]))

    bridge = result.support.loc[result.support["statement_id"] == "s-04"]
    assert bridge["agree_ratio"].min() > 0.65
    assert "s-04" in result.bridges.index


def test_rejects_fewer_than_ten_participants() -> None:
    matrix = np.tile(np.array([1, -1, 0], dtype=float), (9, 1))
    with pytest.raises(InsufficientSampleError):
        analyze_frame(_frame_from_matrix(matrix))


def test_rejects_flat_votes() -> None:
    matrix = np.ones((10, 3), dtype=float)
    with pytest.raises(InsufficientSampleError, match="varianza"):
        analyze_frame(_frame_from_matrix(matrix))
