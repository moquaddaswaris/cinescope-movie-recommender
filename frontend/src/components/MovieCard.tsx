import { Star } from "lucide-react";
import MoviePoster from "./MoviePoster";
import { prefetchRecommendations } from "@/lib/api";
import type { Movie } from "@/types/movie";

type MovieCardProps = {
  movie: Movie;
  onClick: (movie: Movie) => void;
};

export default function MovieCard({ movie, onClick }: MovieCardProps) {
  const matchPercent = Math.round(movie.similarity * 100);
  const year = movie.release_date ? movie.release_date.slice(0, 4) : "";
  const primaryGenre = movie.genres
    ? movie.genres.split(",")[0]?.trim()
    : "";

  return (
    <button
      type="button"
      onClick={() => onClick(movie)}
      onMouseEnter={() => prefetchRecommendations(movie.title, movie.id)}
      className="hc-border group flex h-full w-full flex-col overflow-hidden rounded-lg border border-border bg-card text-left transition-colors duration-150 hover:border-foreground/35 hover:bg-card-hover"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-secondary">
        <MoviePoster
          posterPath={movie.poster_path}
          title={movie.title}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />

        <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-linear-to-b from-black/70 to-transparent" />

        {matchPercent > 0 && (
          <span className="absolute left-2.5 top-2.5 rounded bg-primary px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-white">
            {matchPercent}%
          </span>
        )}

        <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded bg-black/80 px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-accent">
          <Star size={11} fill="currentColor" aria-hidden="true" />
          <span>
            {movie.vote_average > 0 ? movie.vote_average.toFixed(1) : "—"}
          </span>
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-2 p-3.5">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-white sm:text-[15px]">
          {movie.title}
        </h3>

        <div className="flex items-center justify-between gap-2 font-mono text-xs text-muted tabular-nums">
          <span>{year || "Film"}</span>
          {primaryGenre && (
            <span className="truncate font-sans text-[11px] text-muted">
              {primaryGenre}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
