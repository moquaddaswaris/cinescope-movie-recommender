"use client";

import { ArrowLeft, Sparkles, Star } from "lucide-react";
import MoviePoster from "./MoviePoster";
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
  const matchPercent = Math.round(movie.similarity * 100);

  return (
    <article className="bg-black text-white">
      <section className="relative min-h-[70vh] overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.15),transparent_50%)]" />
        <div className="absolute inset-0 bg-linear-to-b from-black via-black/80 to-black" />

        <div className="relative z-10 mx-auto flex min-h-[70vh] max-w-7xl items-center px-6 py-16 lg:px-16">
          <div className="grid w-full items-center gap-12 lg:grid-cols-[280px_1fr]">
            <div className="relative aspect-[2/3] w-full max-w-[280px] overflow-hidden rounded-2xl border border-white/10 shadow-2xl shadow-black/50">
              <MoviePoster
                key={movie.poster_path || movie.id}
                posterPath={movie.poster_path}
                title={movie.title}
                sizes="280px"
                className="object-cover"
              />
            </div>

            <div className="max-w-3xl">
              <button
                type="button"
                onClick={onBack}
                className="mb-8 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-white"
              >
                <ArrowLeft size={18} aria-hidden="true" />
                Back to recommendations
              </button>

              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-red-500">
                {movie.genres || "Movie"}
              </p>

              <h1 className="text-4xl font-black leading-tight sm:text-6xl lg:text-7xl">
                {movie.title}
              </h1>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2 text-yellow-400">
                  <Star size={20} fill="currentColor" aria-hidden="true" />
                  <span className="text-lg font-semibold">
                    {movie.vote_average > 0
                      ? movie.vote_average.toFixed(1)
                      : "N/A"}
                  </span>
                  <span className="text-gray-500">/ 10</span>
                </div>

                {matchPercent > 0 && (
                  <span className="rounded-full border border-red-500/40 bg-red-500/15 px-3 py-1 text-sm font-medium text-red-300">
                    {matchPercent}% similarity match
                  </span>
                )}
              </div>

              <p className="mt-8 max-w-2xl text-base leading-8 text-gray-300 sm:text-lg">
                {movie.overview || "No overview available for this movie."}
              </p>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => onFindSimilar(movie.title, movie.id)}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
                >
                  <Sparkles size={16} aria-hidden="true" />
                  Find movies like this
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-16">
        <h2 className="text-3xl font-bold">About This Movie</h2>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <p className="text-sm text-gray-400">Rating</p>
            <p className="mt-2 text-xl font-semibold">
              {movie.vote_average > 0
                ? `${movie.vote_average.toFixed(1)} / 10`
                : "N/A"}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <p className="text-sm text-gray-400">Genre</p>
            <p className="mt-2 text-xl font-semibold">
              {movie.genres || "N/A"}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <p className="text-sm text-gray-400">Release Date</p>
            <p className="mt-2 text-xl font-semibold">
              {movie.release_date || "N/A"}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <p className="text-sm text-gray-400">Similarity Score</p>
            <p className="mt-2 text-xl font-semibold text-red-400">
              {matchPercent > 0 ? `${matchPercent}% Match` : "AI Selected"}
            </p>
          </div>
        </div>
      </section>
    </article>
  );
}
