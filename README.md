# Cinescope

Cinescope is an AI-powered movie recommendation platform that helps users discover movies based on their preferences. It combines a content-based machine learning recommendation engine served via FastAPI with a Next.js web interface.

---

## Features

* Live movie title search and autocomplete across the TMDB catalog (1.22M movies locally, or 30,000 popular movies in the compact Render model)
* Dual model support: full catalog (`recommendation_model.pkl`) and compact 512 MB-RAM-safe (`recommendation_model_lite.pkl`)
* Content-based movie recommendations using TF-IDF vectorization and cosine nearest neighbors
* Similarity match percentages, ratings, release years, genres, and overviews
* Interactive movie detail view with recursive "Find movies like this" exploration
* Responsive dark cinematic UI built with Next.js, React, TypeScript, and Tailwind CSS
* Ready for free deployment on Render (backend) and Vercel (frontend)

---

## Project Structure

```text
Movie Recommender/
├── backend/
│   ├── app/
│   │   ├── services/
│   │   │   └── recommender.py    # Model loading, title indexing, search, and recommend()
│   │   ├── config.py             # Environment-driven configuration
│   │   ├── main.py               # FastAPI application and routes
│   │   └── schemas.py            # Pydantic request/response schemas
│   ├── ml/
│   │   ├── preprocess.py         # Cleans TMDB CSV metadata and builds feature tags
│   │   └── train_model.py        # Trains TF-IDF + NearestNeighbors model
│   ├── tests/
│   │   └── test_recommender.py   # Recommender smoke tests
│   ├── data/                     # Raw TMDB dataset & processed cache (gitignored)
│   ├── models/
│   │   ├── recommendation_model.pkl       # Full 1.22M-movie model (~971 MB, gitignored)
│   │   └── recommendation_model_lite.pkl  # Compact 30k-movie model (~46 MB, tracked for Render)
│   ├── .env.example
│   ├── .gitignore
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   │   └── images/
│   │       └── movies.jpg
│   ├── src/
│   │   ├── app/                  # Next.js App Router pages, layout, and styles
│   │   ├── components/           # UI components (Hero, Navbar, MovieCard, MovieDetails, etc.)
│   │   ├── lib/                  # API client and shared constants
│   │   └── types/                # TypeScript types matching backend schemas
│   ├── .env.example
│   ├── .gitignore
│   ├── next.config.ts
│   ├── package.json
│   └── tsconfig.json
│
├── .gitignore
├── LICENSE
├── README.md
└── render.yaml                   # Render Blueprint for the FastAPI backend
```

---

## Tech Stack

### Frontend (`frontend/`)
* Next.js 16 (App Router)
* React 19
* TypeScript
* Tailwind CSS v4
* Lucide React

### Backend & ML (`backend/`)
* Python 3.11+
* FastAPI & Uvicorn
* Pandas & NumPy
* Scikit-learn (`TfidfVectorizer` + `NearestNeighbors` with cosine distance)

---

## Getting Started

### Prerequisites
* Python 3.11+
* Node.js 20+ and npm

### 1. Run the Backend (`backend/`)

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

* **Windows (PowerShell):** `.venv\Scripts\Activate.ps1`
* **macOS/Linux:** `source .venv/bin/activate`

Install dependencies and copy environment configuration:

```bash
pip install -r requirements.txt
cp .env.example .env
```

### Model Profiles (`full` vs `lite`)

The backend supports two trained model files selectable via `MODEL_PATH` in `backend/.env` (if `MODEL_PATH` is unset, it loads `models/recommendation_model.pkl` when present locally and otherwise falls back to `models/recommendation_model_lite.pkl`):

| Profile | File | Catalog | Disk Size | Tracked in Git | Best For |
| --- | --- | --- | --- | --- | --- |
| `full` | `models/recommendation_model.pkl` | 1,224,083 movies | ~971 MB | No (gitignored) | Local machines & high-RAM servers |
| `lite` | `models/recommendation_model_lite.pkl` | 30,000 popular released movies (`vote_count >= 50`) | ~46 MB | Yes | Free-tier hosting (Render 512 MB RAM) |

*(Optional — rebuild either profile from `backend/data/TMDB_all_movies.csv`)*:

```bash
# Full model (default)
python -m ml.preprocess --profile full
python -m ml.train_model --profile full

# Compact Render-ready model
python -m ml.preprocess --profile lite
python -m ml.train_model --profile lite
```

Start the FastAPI server (default `http://127.0.0.1:5001`):

```bash
python -m uvicorn app.main:app --host 127.0.0.1 --port 5001
```

### 2. Run the Frontend (`frontend/`)

Open a new terminal:

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Deployment (Free Tier)

The repository is configured to deploy the **backend on Render (Free)** and the **frontend on Vercel (Hobby/Free)** with no external model storage required (`backend/models/recommendation_model_lite.pkl` is ~46 MB and tracked in Git, while the full `recommendation_model.pkl` stays gitignored).

### 1. Deploy the Backend on Render

1. Push your repository (including `render.yaml` and `backend/models/recommendation_model_lite.pkl`) to GitHub.
2. In the [Render Dashboard](https://dashboard.render.com/), choose **New → Blueprint** and connect your GitHub repository. Render will automatically read `render.yaml` with:
   * **Root Directory:** `backend`
   * **Build Command:** `pip install -r requirements.txt`
   * **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   * **Health Check Path:** `/health`
   * **Python Version:** `3.11.9`
   * **Model Path:** `models/recommendation_model_lite.pkl`
3. When prompted for `CORS_ORIGINS`, temporarily enter `http://localhost:3000` (you will update it with your Vercel URL in step 3).
4. Once deployed, verify `https://<your-render-service>.onrender.com/health` returns `"model_loaded": true`.

*(Note: Render Free web services spin down after 15 minutes of inactivity, so the first request after sleeping can take ~30–60 seconds to wake up.)*

### 2. Deploy the Frontend on Vercel

1. In [Vercel](https://vercel.com/), import the same GitHub repository.
2. Set **Root Directory** to `frontend`.
3. Add the environment variable:
   * `NEXT_PUBLIC_API_URL` = `https://<your-render-service>.onrender.com` *(no trailing slash)*
4. Deploy.

### 3. Connect CORS

Go back to your Render service **Environment** settings and update `CORS_ORIGINS` to your deployed Vercel URL (comma-separated if you want both local and production):

```text
https://<your-app>.vercel.app,http://localhost:3000
```

Save changes so Render restarts with the updated CORS allowlist.

---

## API Endpoints

* `GET /health` — Service health, model readiness, and catalog size
* `GET /movies/search?q=<query>&limit=8` — Prefix/substring movie search for autocomplete
* `POST /recommend` — Body: `{ "title": "Inception", "limit": 10, "movie_id": 27205 }`
* `GET /recommend?title=Inception&limit=10` — Query-parameter alias for recommendations

Interactive OpenAPI docs are available at `http://127.0.0.1:5001/docs` when the backend is running.

---

## License

This project is open-source and available under the MIT License. See [LICENSE](LICENSE).

## Author

Developed by **Moquaddas Tanweer Waris**.
