from pathlib import Path
import os
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent

load_dotenv(BASE_DIR / ".env")


def _resolve_model_path() -> Path:
    raw = os.getenv("MODEL_PATH", "").strip()
    if raw:
        candidate = Path(raw)
        return candidate if candidate.is_absolute() else BASE_DIR / candidate

    full_path = BASE_DIR / "models" / "recommendation_model.pkl"
    if full_path.exists():
        return full_path
    return BASE_DIR / "models" / "recommendation_model_lite.pkl"


def _parse_cors_origins() -> list[str]:
    raw = os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


HOST = os.getenv("HOST", "127.0.0.1")
PORT = int(os.getenv("PORT", "5001"))
CORS_ORIGINS = _parse_cors_origins()
MODEL_PATH = _resolve_model_path()
