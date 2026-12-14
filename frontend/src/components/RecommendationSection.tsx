import MovieCard from "./MovieCard";
import type { Movie, MovieSummary } from "@/types/movie";

type RecommendationSectionProps = {
  matchedMovie: MovieSummary | null;
  recommendations: Movie[];
  hasSearched: boolean;
  lastQuery: string;
  onMovieClick: (movie: Movie) => void;
};

export default function RecommendationSection({
  matchedMovie,
  recommendations,
  hasSearched,
  lastQuery,
  onMovieClick,
}: RecommendationSectionProps) {
  if (!hasSearched) {
    return null;
  }

  if (recommendations.length === 0) {
    return (
      <section
        id="recommendations"
        className="border-t border-white/10 px-6 py-16 lg:px-16"
      >
        <div
          role="status"
          aria-live="polite"
          className="mx-auto max-w-3xl rounded-2xl border border-white/10 bg-white/5 p-8 text-center"
        >
          <h2 className="text-2xl font-bold text-white">No matching movie found</h2>
          <p className="mt-2 text-sm text-gray-400">
            We couldn&apos;t find &ldquo;{lastQuery}&rdquo; in our TMDB catalog.
            Try another title or pick from the search suggestions above.
          </p>
        </div>
      </section>
    );
  }

  const releaseYear = matchedMovie?.release_date?.slice(0, 4);

  return (
    <section
      id="recommendations"
      className="relative overflow-hidden border-t border-white/10 px-6 py-20 lg:px-16"
    >
      <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-96 w-96 -translate-x-1/2 rounded-full bg-red-600/10 blur-[140px]" />

      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-red-500">
              {matchedMovie
                ? `Based on ${matchedMovie.title}${releaseYear ? ` (${releaseYear})` : ""}`
                : "Based on your selection"}
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Recommended Movies
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-gray-400 sm:text-base">
              Discover your next favorite movie with content-based
              recommendations tailored to your taste.
            </p>
          </div>

          <div className="text-sm text-gray-400">
            {recommendations.length} movies found
          </div>
        </div>

        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-5">
          {recommendations.map((movie) => (
            <li key={movie.id}>
              <MovieCard movie={movie} onClick={onMovieClick} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
