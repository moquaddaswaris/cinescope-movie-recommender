from pathlib import Path
import pandas as pd

BASE_DIR = Path(__file__).resolve().parent.parent
DEFAULT_DATASET_PATH = BASE_DIR / "data" / "TMDB_all_movies.csv"
DEFAULT_OUTPUT_PATH = BASE_DIR / "data" / "movies_processed.pkl"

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
    "release_date",
]


def preprocess_dataset(
    dataset_path: Path = DEFAULT_DATASET_PATH,
    output_path: Path = DEFAULT_OUTPUT_PATH,
) -> Path:
    """Clean TMDB CSV metadata and generate combined lowercase feature tags."""
    if not dataset_path.exists():
        raise FileNotFoundError(f"Dataset not found at {dataset_path}")

    movies = pd.read_csv(dataset_path, usecols=REQUIRED_COLUMNS)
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

    output_path.parent.mkdir(parents=True, exist_ok=True)
    movies.to_pickle(output_path)

    print(f"Dataset processed successfully: {len(movies)} movies")
    print(f"Saved to: {output_path}")
    return output_path


if __name__ == "__main__":
    preprocess_dataset()
