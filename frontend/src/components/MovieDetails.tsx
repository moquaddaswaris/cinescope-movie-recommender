"use client";

import { useEffect, useRef } from "react";
import { ArrowLeft, Compass, Star } from "lucide-react";
import MoviePoster from "./MoviePoster";
import { prefetchRecommendations } from "@/lib/api";
import type { Movie } from "@/types/movie";

type MovieDetailsProps = {
  movie: Movie;
  onBack: () => void;
  onFindSimilar: (title: string, movieId: number) => void;
};

export default function MovieDetails({
  movie,
  onBack,
  onFindSimilar,
}: MovieDetailsProps) {
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const matchPercent = Math.round(movie.similarity * 100);
  const year = movie.release_date ? movie.release_date.slice(0, 4) : "";
  const genreList = movie.genres
    ? movie.genres
        .split(",")
        .map((g) => g.trim())
        .filter(Boolean)
    : [];

  useEffect(() => {
    headingRef.current?.focus();
    prefetchRecommendations(movie.title, movie.id);
  }, [movie.id, movie.title]);

  return (
    <article className="bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
        <button
          type="button"
          onClick={onBack}
          className="mb-8 inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:border-foreground/35 hover:bg-card-hover"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to results</span>
          <kbd className="hidden rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[11px] text-muted sm:inline-block">
            Esc
          </kbd>
        </button>

        <div className="grid items-start gap-8 md:grid-cols-[260px_1fr] lg:gap-12">
          <div className="hc-border relative mx-auto aspect-[2/3] w-full max-w-[260px] overflow-hidden rounded-xl border border-border bg-secondary shadow-2xl shadow-black/60 md:mx-0">
            <MoviePoster
              key={movie.poster_path || movie.id}
              posterPath={movie.poster_path}
              title={movie.title}
              sizes="260px"
              priority
              className="object-cover"
            />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {genreList.length > 0 ? (
                genreList.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted"
                  >
                    {genre}
                  </span>
                ))
              ) : (
                <span className="rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted">
                  Feature Film
                </span>
              )}
            </div>

            <h1
              ref={headingRef}
              tabIndex={-1}
              className="mt-4 text-3xl font-extrabold leading-[1.1] tracking-tight text-foreground outline-none sm:text-5xl"
            >
              {movie.title}
              {year && (
                <span className="ml-3 font-mono text-xl font-normal text-muted sm:text-2xl">
                  ({year})
                </span>
              )}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-4">
              <div className="inline-flex items-center gap-1.5 font-mono text-base font-semibold tabular-nums text-accent">
                <Star size={17} fill="currentColor" aria-hidden="true" />
                <span>
                  {movie.vote_average > 0
                    ? movie.vote_average.toFixed(1)
                    : "N/A"}
                </span>
                <span className="text-xs font-normal text-muted">/ 10 TMDB</span>
              </div>

              {matchPercent > 0 && (
                <span className="rounded-md border border-primary/45 bg-primary/15 px-3 py-1 font-mono text-xs font-semibold tabular-nums text-foreground">
                  {matchPercent}% content match
                </span>
              )}
            </div>

            <p className="mt-6 max-w-2xl text-base leading-7 text-foreground/85 sm:text-[17px] sm:leading-8">
              {movie.overview || "No synopsis is available for this title."}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onMouseEnter={() => prefetchRecommendations(movie.title, movie.id)}
                onClick={() => onFindSimilar(movie.title, movie.id)}
                className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-dark"
              >
                <Compass size={16} aria-hidden="true" />
                <span>Find similar films</span>
              </button>
            </div>

            <dl className="mt-10 grid grid-cols-2 gap-4 border-t border-border/80 pt-8 sm:grid-cols-3">
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted">
                  Release Date
                </dt>
                <dd className="mt-1.5 font-mono text-sm font-medium text-foreground tabular-nums">
                  {movie.release_date || "Unavailable"}
                </dd>
              </div>

              <div>
                <dt className="text-xs uppercase tracking-wider text-muted">
                  Rating
                </dt>
                <dd className="mt-1.5 font-mono text-sm font-medium text-foreground tabular-nums">
                  {movie.vote_average > 0
                    ? `${movie.vote_average.toFixed(1)} / 10`
                    : "Unrated"}
                </dd>
              </div>

              <div>
                <dt className="text-xs uppercase tracking-wider text-muted">
                  Catalog Match
                </dt>
                <dd className="mt-1.5 font-mono text-sm font-medium text-foreground tabular-nums">
                  {matchPercent > 0 ? `${matchPercent}%` : "Source film"}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </article>
  );
}
