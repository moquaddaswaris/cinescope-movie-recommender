import { Star } from "lucide-react";
import MoviePoster from "./MoviePoster";
import type { Movie } from "@/types/movie";

type MovieCardProps = {
  movie: Movie;
  onClick: (movie: Movie) => void;
};

export default function MovieCard({ movie, onClick }: MovieCardProps) {
  const matchPercent = Math.round(movie.similarity * 100);

  return (
    <button
      type="button"
      onClick={() => onClick(movie)}
      className="group relative flex h-full w-full flex-col overflow-hidden rounded-xl border border-white/10 bg-white/5 text-left transition-all duration-300 hover:-translate-y-1.5 hover:border-red-500/50 hover:shadow-2xl hover:shadow-red-950/30"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-gradient-to-br from-gray-800 to-gray-950">
        <MoviePoster
          posterPath={movie.poster_path}
          title={movie.title}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80" />

        {matchPercent > 0 && (
          <div className="absolute left-3 top-3 rounded-md bg-red-600/90 px-2 py-1 text-xs font-semibold text-white backdrop-blur-md">
            {matchPercent}% match
          </div>
        )}

        <div className="absolute right-3 top-3 flex items-center gap-1 rounded-md bg-black/75 px-2 py-1 text-xs font-medium text-yellow-400 backdrop-blur-md">
          <Star size={13} fill="currentColor" aria-hidden="true" />
          <span>
            {movie.vote_average > 0 ? movie.vote_average.toFixed(1) : "N/A"}
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-black/95 to-transparent px-4 pb-4 pt-10 transition-transform duration-300 group-hover:translate-y-0">
          <span className="text-sm font-medium text-white">
            View details →
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <h3 className="line-clamp-2 text-base font-semibold leading-6 text-white transition-colors group-hover:text-red-400">
          {movie.title}
        </h3>

        <p className="mt-2 line-clamp-1 text-xs font-medium text-red-400">
          {movie.release_date ? movie.release_date.slice(0, 4) : "Movie"}
        </p>
      </div>
    </button>
  );
}
