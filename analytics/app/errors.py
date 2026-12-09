class TopicNotFoundError(Exception):
    """La consulta no existe."""


class InsufficientSampleError(Exception):
    """No hay participantes o afirmaciones suficientes para el álgebra."""


class DatabaseUnavailableError(Exception):
    """Postgres no ha respondido."""
