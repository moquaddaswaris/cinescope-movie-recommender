from __future__ import annotations

import argparse
from dataclasses import dataclass
from pathlib import Path
import pickle

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.neighbors import NearestNeighbors

from ml.preprocess import PREPROCESS_PROFILES, preprocess_dataset

BASE_DIR = Path(__file__).resolve().parent.parent


@dataclass(frozen=True)
class TrainProfile:
    data_path: Path
    model_path: Path
    max_features: int
    min_df: int
    n_jobs: int


TRAIN_PROFILES: dict[str, TrainProfile] = {
    "full": TrainProfile(
        data_path=PREPROCESS_PROFILES["full"].output_path,
        model_path=BASE_DIR / "models" / "recommendation_model.pkl",
        max_features=100000,
        min_df=1,
        n_jobs=-1,
    ),
    "lite": TrainProfile(
        data_path=PREPROCESS_PROFILES["lite"].output_path,
        model_path=BASE_DIR / "models" / "recommendation_model_lite.pkl",
        max_features=25000,
        min_df=2,
        n_jobs=1,
    ),
}


def train_model(
    data_path: Path | None = None,
    model_path: Path | None = None,
    profile: str = "full",
) -> Path:
    """Train TF-IDF vectorizer and cosine NearestNeighbors recommendation model."""
    if profile not in TRAIN_PROFILES:
        raise ValueError(f"Unknown profile {profile!r}. Choose from: {list(TRAIN_PROFILES)}")

    cfg = TRAIN_PROFILES[profile]
    resolved_data = data_path or cfg.data_path
    resolved_model = model_path or cfg.model_path

    if not resolved_data.exists():
        print(f"Processed dataset not found for '{profile}'; running preprocessing step first...")
        preprocess_dataset(output_path=resolved_data, profile=profile)

    print(f"Loading processed dataset ({profile})...")
    movies = pd.read_pickle(resolved_data)
    print(f"Movies loaded: {len(movies)}")

    print("Creating TF-IDF vectors...")
    vectorizer = TfidfVectorizer(
        max_features=cfg.max_features,
        min_df=cfg.min_df,
        stop_words="english",
        dtype=np.float32,
    )
    vectors = vectorizer.fit_transform(movies["tags"])
    print(f"Vector shape: {vectors.shape}")

    print("Training nearest neighbors model...")
    model = NearestNeighbors(
        n_neighbors=21,
        metric="cosine",
        algorithm="brute",
        n_jobs=cfg.n_jobs,
    )
    model.fit(vectors)

    # Drop the raw tags corpus before persisting to keep the artifact smaller
    movies_metadata = movies.drop(columns=["tags"]).reset_index(drop=True)

    model_data = {
        "movies": movies_metadata,
        "vectors": vectors,
        "model": model,
    }

    resolved_model.parent.mkdir(parents=True, exist_ok=True)
    print("Saving model...")
    with open(resolved_model, "wb") as file:
        pickle.dump(model_data, file)

    print(f"Recommendation model ({profile}) trained successfully -> {resolved_model}")
    return resolved_model


def main() -> None:
    parser = argparse.ArgumentParser(description="Train Cinescope recommendation model.")
    parser.add_argument(
        "--profile",
        choices=sorted(TRAIN_PROFILES),
        default="full",
        help="Model profile: 'full' (all movies) or 'lite' (compact 30k Render catalog).",
    )
    args = parser.parse_args()
    train_model(profile=args.profile)


if __name__ == "__main__":
    main()
