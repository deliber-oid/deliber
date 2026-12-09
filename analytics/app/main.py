from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.db import dispose_engine
from app.routes import router


@asynccontextmanager
async def lifespan(_app: FastAPI):
    yield
    await dispose_engine()


app = FastAPI(
    title="Ágora Analytics",
    summary="Mapa de opinión de una consulta pública: PCA, grupos y afirmaciones puente.",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_methods=["GET"],
    allow_headers=["*"],
)
app.include_router(router)


@app.get("/health", tags=["sistema"], summary="Comprueba que el proceso responde")
def health() -> dict[str, str]:
    return {"status": "ok"}
