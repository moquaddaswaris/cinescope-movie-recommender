from __future__ import annotations

import logging
import pickle
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd

logger = logging.getLogger(__name__)


class MovieRecommender:
    """Content-based movie recommender backed by TF-IDF vectors and NearestNeighbors."""

    def __init__(self, model_path: Path) -> None:
        self.model_path = model_path
        self._num_movies: int = 0
        self.vectors = None
        self.model = None
        self._ids: list[int] = []
        self._titles: list[str] = []
        self._overviews: list[str] = []
        self._genres: list[str] = []
        self._posters: list[str] = []
        self._votes: list[float] = []
        self._release_dates: list[str] = []
        self._id_to_pos: dict[int, int] = {}
        self._title_to_pos: dict[str, int] = {}
        self._search_entries: list[tuple[int, str]] = []

    @property
    def is_loaded(self) -> bool:
        return self._num_movies > 0 and self.vectors is not None and self.model is not None

    @property
    def total_movies(self) -> int:
        return self._num_movies

    def load(self) -> None:
        if not self.model_path.exists():
            raise FileNotFoundError(
                f"Recommendation model not found at {self.model_path}. "
                "Run `python -m ml.preprocess` and `python -m ml.train_model` first."
            )

        logger.info("Loading recommendation model from %s", self.model_path)
        with open(self.model_path, "rb") as file:
            model_data = pickle.load(file)

        movies: pd.DataFrame = model_data["movies"]
        # Drop large text corpus column not needed at inference time
        if "tags" in movies.columns:
            movies = movies.drop(columns=["tags"])

        movies = movies.reset_index(drop=True)

        self.vectors = model_data["vectors"]
        self.model = model_data["model"]

        self._build_indexes(movies)
        logger.info("Model ready with %d movies", self._num_movies)

    def _build_indexes(self, movies: pd.DataFrame) -> None:
        ids = pd.to_numeric(movies["id"], errors="coerce").fillna(-1).astype(int)
        titles = movies["title"].fillna("").astype(str)
        titles_stripped = titles.str.strip()
        titles_lower = titles_stripped.str.lower()
        votes = pd.to_numeric(movies["vote_average"], errors="coerce").fillna(0.0)
        overviews = movies["overview"].fillna("").astype(str).str.strip()
        genres = movies["genres"].fillna("").astype(str).str.strip()
        posters = movies["poster_path"].fillna("").astype(str).str.strip()
        release_dates = movies["release_date"].fillna("").astype(str).str.strip()

        self._ids = ids.tolist()
        self._titles = titles_stripped.tolist()
        self._overviews = overviews.tolist()
        self._genres = genres.tolist()
        self._posters = posters.tolist()
        self._votes = [round(float(v), 1) for v in votes.tolist()]
        self._release_dates = release_dates.tolist()
        self._num_movies = len(self._titles)

        has_poster = posters.str.len() > 0
        has_overview = overviews.str.len() > 0

        self._id_to_pos = {
            movie_id: pos
            for pos, movie_id in enumerate(self._ids)
            if movie_id >= 0
        }

        # Rank rows so duplicate titles resolve to the best-known movie (poster + overview + rating)
        rank_df = pd.DataFrame(
            {
                "pos": np.arange(self._num_movies, dtype=np.int32),
                "title_lower": titles_lower,
                "has_poster": has_poster.astype(np.int8),
                "has_overview": has_overview.astype(np.int8),
                "vote": votes.astype(np.float32),
            }
        )
        rank_df = rank_df[rank_df["title_lower"] != ""]
        rank_df = rank_df.sort_values(
            by=["has_poster", "has_overview", "vote"],
            ascending=[False, False, False],
            kind="mergesort",
        )

        best_titles = rank_df.drop_duplicates(subset=["title_lower"], keep="first")
        self._title_to_pos = dict(
            zip(best_titles["title_lower"].tolist(), best_titles["pos"].tolist())
        )
        self._search_entries = list(
            zip(rank_df["pos"].tolist(), rank_df["title_lower"].tolist())
        )

    def _row_to_summary(self, pos: int) -> dict[str, Any]:
        return {
            "id": self._ids[pos],
            "title": self._titles[pos],
            "overview": self._overviews[pos],
            "genres": self._genres[pos],
            "poster_path": self._posters[pos],
            "vote_average": self._votes[pos],
            "release_date": self._release_dates[pos],
        }

    def search_movies(self, query: str, limit: int = 8) -> list[dict[str, Any]]:
        if not self.is_loaded:
            raise RuntimeError("Recommendation model is not loaded")

        q = query.strip().lower()
        if not q:
            return []

        prefix_positions: list[int] = []
        substring_positions: list[int] = []
        seen_keys: set[tuple[str, str]] = set()
        release_dates = self._release_dates

        for pos, title_lower in self._search_entries:
            if q not in title_lower:
                continue

            year = release_dates[pos][:4]
            dedup_key = (title_lower, year)
            if dedup_key in seen_keys:
                continue
            seen_keys.add(dedup_key)

            if title_lower.startswith(q):
                prefix_positions.append(pos)
                if len(prefix_positions) >= limit:
                    break
            elif len(substring_positions) < limit:
                substring_positions.append(pos)

        selected = (prefix_positions + substring_positions)[:limit]
        return [self._row_to_summary(pos) for pos in selected]

    def _resolve_movie_pos(self, movie_title: str, movie_id: int | None = None) -> int | None:
        if movie_id is not None and movie_id in self._id_to_pos:
            return self._id_to_pos[movie_id]

        normalized = movie_title.strip().lower()
        if not normalized:
            return None

        if normalized in self._title_to_pos:
            return self._title_to_pos[normalized]

        # Fallback: pick top-ranked prefix match, then top-ranked substring match
        first_substring: int | None = None
        for pos, title_lower in self._search_entries:
            if title_lower.startswith(normalized):
                return pos
            if first_substring is None and normalized in title_lower:
                first_substring = pos

        return first_substring

    def recommend(
        self,
        movie_title: str,
        limit: int = 10,
        movie_id: int | None = None,
    ) -> tuple[dict[str, Any] | None, list[dict[str, Any]]]:
        if not self.is_loaded:
            raise RuntimeError("Recommendation model is not loaded")

        assert self.vectors is not None
        assert self.model is not None

        pos = self._resolve_movie_pos(movie_title, movie_id=movie_id)
        if pos is None:
            return None, []

        matched_movie = self._row_to_summary(pos)
        matched_id = matched_movie["id"]
        matched_title_lower = matched_movie["title"].lower()

        n_neighbors = min(limit + 10, self._num_movies)
        distances, indices = self.model.kneighbors(
            self.vectors[pos],
            n_neighbors=n_neighbors,
        )

        recommendations: list[dict[str, Any]] = []
        seen_ids: set[int] = {matched_id}

        for distance, neighbor_pos in zip(distances[0], indices[0]):
            neighbor_idx = int(neighbor_pos)
            summary = self._row_to_summary(neighbor_idx)

            if summary["id"] in seen_ids or summary["title"].lower() == matched_title_lower:
                continue
            seen_ids.add(summary["id"])

            similarity = round(max(0.0, min(1.0, 1.0 - float(distance))), 4)
            summary["similarity"] = similarity
            recommendations.append(summary)

            if len(recommendations) >= limit:
                break

        return matched_movie, recommendations
