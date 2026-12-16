import os

# Keep BLAS/OpenMP single-threaded so multi-core hosts don't pre-allocate large thread buffers
os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
os.environ.setdefault("OMP_NUM_THREADS", "1")
os.environ.setdefault("MKL_NUM_THREADS", "1")

from contextlib import asynccontextmanager
import logging

from fastapi import FastAPI, HTTPException, Query, Response
from fastapi.middleware.cors import CORSMiddleware

from app.config import CORS_ORIGINS, MODEL_PATH
from app.schemas import (
    HealthResponse,
    RecommendRequest,
    RecommendResponse,
    SearchResponse,
)
from app.services.recommender import MovieRecommender

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)

recommender = MovieRecommender(MODEL_PATH)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    recommender.load()
    yield


app = FastAPI(
    title="Cinescope API",
    description="Content-based movie recommendation API powered by TF-IDF and NearestNeighbors.",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root() -> dict[str, str]:
    return {
        "message": "Cinescope API is running",
        "docs": "/docs",
        "health": "/health",
    }


@app.get("/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    return HealthResponse(
        status="ok" if recommender.is_loaded else "loading",
        model_loaded=recommender.is_loaded,
        total_movies=recommender.total_movies,
    )


@app.get("/movies/search", response_model=SearchResponse)
def search_movies(
    response: Response,
    q: str = Query(..., min_length=1, max_length=100, description="Partial movie title"),
    limit: int = Query(8, ge=1, le=20),
) -> SearchResponse:
    if not recommender.is_loaded:
        raise HTTPException(status_code=503, detail="Recommendation model is still loading")

    response.headers["Cache-Control"] = "public, max-age=300"
    results = recommender.search_movies(q, limit=limit)
    return SearchResponse(query=q.strip(), results=results)


@app.post("/recommend", response_model=RecommendResponse)
def recommend_post(request: RecommendRequest) -> RecommendResponse:
    if not recommender.is_loaded:
        raise HTTPException(status_code=503, detail="Recommendation model is still loading")

    matched_movie, recommendations = recommender.recommend(
        request.title,
        limit=request.limit,
        movie_id=request.movie_id,
    )
    return RecommendResponse(
        query=request.title.strip(),
        matched_movie=matched_movie,
        recommendations=recommendations,
    )


@app.get("/recommend", response_model=RecommendResponse)
def recommend_get(
    response: Response,
    title: str = Query(..., min_length=1, max_length=200),
    limit: int = Query(10, ge=1, le=20),
    movie_id: int | None = Query(None),
) -> RecommendResponse:
    if not recommender.is_loaded:
        raise HTTPException(status_code=503, detail="Recommendation model is still loading")

    response.headers["Cache-Control"] = "public, max-age=300"
    matched_movie, recommendations = recommender.recommend(
        title,
        limit=limit,
        movie_id=movie_id,
    )
    return RecommendResponse(
        query=title.strip(),
        matched_movie=matched_movie,
        recommendations=recommendations,
    )
