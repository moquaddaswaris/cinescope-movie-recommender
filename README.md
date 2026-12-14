# Cinescope

Cinescope is an AI-powered movie recommendation platform that helps users discover movies based on their preferences. It combines a content-based machine learning recommendation engine served via FastAPI with a Next.js web interface.

---

## Features

* Live movie title search and autocomplete across the TMDB catalog
* Content-based movie recommendations using TF-IDF vectorization and cosine nearest neighbors
* Similarity match percentages, ratings, release years, genres, and overviews
* Interactive movie detail view with recursive "Find movies like this" exploration
* Responsive dark cinematic UI built with Next.js, React, TypeScript, and Tailwind CSS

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
│   ├── data/                     # Raw TMDB dataset (gitignored)
│   ├── models/                   # Trained recommendation_model.pkl (gitignored)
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
└── README.md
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

*(Optional — only needed if `models/recommendation_model.pkl` is not present)*:

```bash
python -m ml.preprocess
python -m ml.train_model
```

Start the FastAPI server (default `http://127.0.0.1:5001`):

```bash
uvicorn app.main:app --host 127.0.0.1 --port 5001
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
