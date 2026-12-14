from pathlib import Path
import pickle
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.neighbors import NearestNeighbors

from ml.preprocess import preprocess_dataset

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_PATH = BASE_DIR / "data" / "movies_processed.pkl"
MODEL_PATH = BASE_DIR / "models" / "recommendation_model.pkl"


def train_model(
    data_path: Path = DATA_PATH,
    model_path: Path = MODEL_PATH,
) -> Path:
    """Train TF-IDF vectorizer and cosine NearestNeighbors recommendation model."""
    if not data_path.exists():
        print("Processed dataset not found; running preprocessing step first...")
        preprocess_dataset(output_path=data_path)

    print("Loading processed dataset...")
    movies = pd.read_pickle(data_path)
    print(f"Movies loaded: {len(movies)}")

    print("Creating TF-IDF vectors...")
    vectorizer = TfidfVectorizer(
        max_features=100000,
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
        n_jobs=-1,
    )
    model.fit(vectors)

    model_data = {
        "movies": movies,
        "vectorizer": vectorizer,
        "vectors": vectors,
        "model": model,
    }

    model_path.parent.mkdir(parents=True, exist_ok=True)
    print("Saving model...")
    with open(model_path, "wb") as file:
        pickle.dump(model_data, file)

    print(f"Recommendation model trained successfully -> {model_path}")
    return model_path


if __name__ == "__main__":
    train_model()
