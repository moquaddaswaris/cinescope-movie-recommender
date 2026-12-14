from pydantic import BaseModel, Field


class MovieSummary(BaseModel):
    id: int
    title: str
    overview: str
    genres: str
    poster_path: str
    vote_average: float
    release_date: str


class MovieRecommendation(MovieSummary):
    similarity: float


class RecommendRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    limit: int = Field(default=10, ge=1, le=20)
    movie_id: int | None = None


class RecommendResponse(BaseModel):
    query: str
    matched_movie: MovieSummary | None = None
    recommendations: list[MovieRecommendation]


class SearchResponse(BaseModel):
    query: str
    results: list[MovieSummary]


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    total_movies: int
