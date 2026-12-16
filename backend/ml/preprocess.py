from __future__ import annotations

import argparse
from dataclasses import dataclass
from pathlib import Path

import pandas as pd

BASE_DIR = Path(__file__).resolve().parent.parent
DEFAULT_DATASET_PATH = BASE_DIR / "data" / "TMDB_all_movies.csv"

REQUIRED_COLUMNS = [
    "id",
    "title",
    "overview",
    "genres",
    "keywords",
    "cast",
    "director",
    "poster_path",
    "vote_average",
    "vote_count",
    "popularity",
    "status",
    "release_date",
]


@dataclass(frozen=True)
class PreprocessProfile:
    output_path: Path
    min_votes: int
    max_movies: int | None
    filter_released: bool


PREPROCESS_PROFILES: dict[str, PreprocessProfile] = {
    "full": PreprocessProfile(
        output_path=BASE_DIR / "data" / "movies_processed.pkl",
        min_votes=0,
        max_movies=None,
        filter_released=False,
    ),
    "lite": PreprocessProfile(
        output_path=BASE_DIR / "data" / "movies_processed_lite.pkl",
        min_votes=50,
        max_movies=30000,
        filter_released=True,
    ),
}


def preprocess_dataset(
    dataset_path: Path = DEFAULT_DATASET_PATH,
    output_path: Path | None = None,
    profile: str = "full",
    min_votes: int | None = None,
    max_movies: int | None = None,
) -> Path:
    """Clean TMDB CSV metadata and generate combined lowercase feature tags."""
    if profile not in PREPROCESS_PROFILES:
        raise ValueError(f"Unknown profile {profile!r}. Choose from: {list(PREPROCESS_PROFILES)}")

    cfg = PREPROCESS_PROFILES[profile]
    resolved_output = output_path or cfg.output_path
    resolved_min_votes = cfg.min_votes if min_votes is None else min_votes
    resolved_max_movies = cfg.max_movies if max_movies is None else max_movies

    if not dataset_path.exists():
        raise FileNotFoundError(f"Dataset not found at {dataset_path}")

    movies = pd.read_csv(dataset_path, usecols=REQUIRED_COLUMNS)

    if cfg.filter_released or resolved_min_votes > 0 or resolved_max_movies is not None:
        movies["id"] = pd.to_numeric(movies["id"], errors="coerce")
        movies["vote_average"] = pd.to_numeric(movies["vote_average"], errors="coerce").fillna(0.0)
        movies["vote_count"] = pd.to_numeric(movies["vote_count"], errors="coerce").fillna(0)
        movies["popularity"] = pd.to_numeric(movies["popularity"], errors="coerce").fillna(0.0)

        movies = movies.dropna(subset=["id", "title", "overview", "poster_path"])
        movies["id"] = movies["id"].astype("int64")
        movies = movies.fillna("")

        movies["title"] = movies["title"].astype(str).str.strip()
        movies["overview"] = movies["overview"].astype(str).str.strip()
        movies["poster_path"] = movies["poster_path"].astype(str).str.strip()
        movies["status"] = movies["status"].astype(str).str.strip()

        mask = (
            (movies["title"] != "")
            & (movies["overview"] != "")
            & (movies["poster_path"] != "")
            & (movies["vote_count"] >= resolved_min_votes)
        )
        if cfg.filter_released:
            mask = mask & (movies["status"] == "Released")

        movies = movies[mask]
        movies = movies.sort_values(
            by=["vote_count", "popularity"],
            ascending=[False, False],
        ).drop_duplicates(subset=["id"], keep="first")

        if resolved_max_movies is not None and len(movies) > resolved_max_movies:
            movies = movies.head(resolved_max_movies)

        movies = movies.reset_index(drop=True)
        movies["vote_average"] = movies["vote_average"].astype("float32")
    else:
        movies = movies.fillna("")

    movies["tags"] = (
        movies["overview"].astype(str)
        + " "
        + movies["genres"].astype(str)
        + " "
        + movies["keywords"].astype(str)
        + " "
        + movies["cast"].astype(str)
        + " "
        + movies["director"].astype(str)
    ).str.lower()

    movies = movies[
        [
            "id",
            "title",
            "overview",
            "genres",
            "tags",
            "poster_path",
            "vote_average",
            "release_date",
        ]
    ]

    resolved_output.parent.mkdir(parents=True, exist_ok=True)
    movies.to_pickle(resolved_output)

    print(f"Dataset processed successfully ({profile}): {len(movies)} movies")
    print(f"Saved to: {resolved_output}")
    return resolved_output


def main() -> None:
    parser = argparse.ArgumentParser(description="Preprocess TMDB movie metadata.")
    parser.add_argument(
        "--profile",
        choices=sorted(PREPROCESS_PROFILES),
        default="full",
        help="Dataset profile: 'full' (all movies) or 'lite' (compact 30k Render catalog).",
    )
    args = parser.parse_args()
    preprocess_dataset(profile=args.profile)


if __name__ == "__main__":
    main()
