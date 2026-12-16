"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Star } from "lucide-react";
import MovieCard from "./MovieCard";
import MoviePoster from "./MoviePoster";
import type { Movie, MovieSummary } from "@/types/movie";

type SortMode = "match" | "rating" | "year";

type RecommendationSectionProps = {
  matchedMovie: MovieSummary | null;
  recommendations: Movie[];
  loading: boolean;
  hasSearched: boolean;
  lastQuery: string;
  onMovieClick: (movie: Movie) => void;
};

export default function RecommendationSection({
  matchedMovie,
  recommendations,
  loading,
  hasSearched,
  lastQuery,
  onMovieClick,
}: RecommendationSectionProps) {
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [sortBy, setSortBy] = useState<SortMode>("match");

  const availableGenres = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of recommendations) {
      for (const rawGenre of item.genres.split(",")) {
        const genre = rawGenre.trim();
        if (genre) {
          counts.set(genre, (counts.get(genre) ?? 0) + 1);
        }
      }
    }
    return [
      "All",
      ...Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([genre]) => genre),
    ];
  }, [recommendations]);

  const activeGenre = availableGenres.includes(selectedGenre)
    ? selectedGenre
    : "All";

  const visibleRecommendations = useMemo(() => {
    const filtered =
      activeGenre === "All"
        ? recommendations
        : recommendations.filter((item) =>
            item.genres
              .split(",")
              .map((g) => g.trim())
              .includes(activeGenre)
          );

    if (sortBy === "rating") {
      return [...filtered].sort((a, b) => b.vote_average - a.vote_average);
    }
    if (sortBy === "year") {
      return [...filtered].sort((a, b) =>
        (b.release_date || "").localeCompare(a.release_date || "")
      );
    }
    return filtered;
  }, [recommendations, activeGenre, sortBy]);

  if (!hasSearched && !loading) {
    return null;
  }

  if (loading && recommendations.length === 0) {
    return (
      <section
        id="recommendations"
        aria-busy="true"
        className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-12"
      >
        <div className="mb-8 space-y-3">
          <div className="h-4 w-44 rounded bg-secondary" />
          <div className="h-9 w-72 rounded bg-secondary" />
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5">
          {Array.from({ length: 10 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-lg border border-border bg-card"
            >
              <div className="aspect-[2/3] w-full animate-pulse bg-secondary" />
              <div className="space-y-2 p-3.5">
                <div className="h-4 w-4/5 rounded bg-secondary" />
                <div className="h-3 w-1/2 rounded bg-secondary" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (hasSearched && !loading && recommendations.length === 0) {
    return (
      <section
        id="recommendations"
        className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12"
      >
        <div
          role="status"
          aria-live="polite"
          className="mx-auto max-w-2xl rounded-xl border border-border bg-card p-8 text-center"
        >
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            No matching film found
          </h2>
          <p className="mt-2 text-sm text-muted">
            &ldquo;{lastQuery}&rdquo; didn&apos;t match a title in the catalog.
            Try choosing a film from the search dropdown.
          </p>
        </div>
      </section>
    );
  }

  const releaseYear = matchedMovie?.release_date?.slice(0, 4);

  return (
    <section
      id="recommendations"
      className={`mx-auto max-w-7xl px-5 py-12 transition-opacity duration-150 sm:px-8 sm:py-16 lg:px-12 ${
        loading ? "opacity-60" : "opacity-100"
      }`}
    >
      {matchedMovie && (
        <div className="hc-border mb-10 flex flex-col gap-5 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="relative h-28 w-20 shrink-0 overflow-hidden rounded-md border border-border bg-secondary">
            <MoviePoster
              posterPath={matchedMovie.poster_path}
              title={matchedMovie.title}
              sizes="80px"
              className="object-cover"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
              <span className="font-mono uppercase tracking-wider text-primary">
                Source Film
              </span>
              {releaseYear && (
                <span className="font-mono tabular-nums">{releaseYear}</span>
              )}
              {matchedMovie.vote_average > 0 && (
                <span className="inline-flex items-center gap-1 font-mono tabular-nums text-accent">
                  <Star size={11} fill="currentColor" aria-hidden="true" />
                  {matchedMovie.vote_average.toFixed(1)}
                </span>
              )}
              {matchedMovie.genres && (
                <span className="truncate">{matchedMovie.genres}</span>
              )}
            </div>

            <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {matchedMovie.title}
            </h2>

            {matchedMovie.overview && (
              <p className="mt-1.5 line-clamp-2 max-w-3xl text-sm leading-relaxed text-muted">
                {matchedMovie.overview}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onMovieClick({ ...matchedMovie, similarity: 0 })}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border bg-secondary px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-foreground/35 hover:bg-card-hover"
          >
            <span>Film details</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-border/80 pb-5 md:flex-row md:items-end">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Similar Films
          </h2>
          <p
            role="status"
            aria-live="polite"
            className="mt-1 text-sm text-muted"
          >
            Showing {visibleRecommendations.length} of {recommendations.length}{" "}
            recommendations
            {activeGenre !== "All" ? ` in ${activeGenre}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {availableGenres.length > 2 && (
            <div
              role="group"
              aria-label="Filter recommendations by genre"
              className="flex flex-wrap items-center gap-1.5"
            >
              {availableGenres.map((genre) => {
                const isSelected = activeGenre === genre;
                return (
                  <button
                    key={genre}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedGenre(genre)}
                    className={`min-h-9 rounded-md border px-3 py-1 text-xs font-medium transition-colors ${
                      isSelected
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-card text-muted hover:border-foreground/35 hover:text-foreground"
                    }`}
                  >
                    {genre}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center gap-2">
            <label htmlFor="sort-recs" className="text-xs text-muted">
              Sort
            </label>
            <select
              id="sort-recs"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortMode)}
              className="min-h-9 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground"
            >
              <option value="match">Best match</option>
              <option value="rating">Highest rated</option>
              <option value="year">Newest first</option>
            </select>
          </div>
        </div>
      </div>

      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5">
        {visibleRecommendations.map((movie) => (
          <li key={movie.id} className="movie-grid-item">
            <MovieCard movie={movie} onClick={onMovieClick} />
          </li>
        ))}
      </ul>
    </section>
  );
}
