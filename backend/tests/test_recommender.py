from pathlib import Path
import sys

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.config import MODEL_PATH
from app.services.recommender import MovieRecommender


def run_smoke_test() -> None:
    recommender = MovieRecommender(MODEL_PATH)
    recommender.load()

    search_results = recommender.search_movies("Inception", limit=5)
    assert len(search_results) > 0, "Expected search results for Inception"
    print(f"Search results for 'Inception': {[m['title'] for m in search_results]}")

    matched, recs = recommender.recommend("Inception", limit=5)
    assert matched is not None, "Expected matched movie for Inception"
    assert matched["id"] == 27205, f"Expected Nolan's Inception (27205), got {matched}"
    assert len(recs) == 5, f"Expected 5 recommendations, got {len(recs)}"
    print(f"Matched: {matched['title']} ({matched['release_date']})")
    for movie in recs:
        print(f"  - {movie['title']} ({movie['release_date']}) [sim={movie['similarity']}]")


if __name__ == "__main__":
    run_smoke_test()
