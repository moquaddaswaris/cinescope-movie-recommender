"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AlertCircle, Search } from "lucide-react";
import { searchMovies } from "@/lib/api";
import { SUGGESTED_MOVIES } from "@/lib/constants";
import type { MovieSummary } from "@/types/movie";

type HeroProps = {
  movie: string;
  setMovie: (movie: string) => void;
  onRecommend: (titleOverride?: string, movieId?: number) => void;
  loading: boolean;
  error: string | null;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
};

export default function Hero({
  movie,
  setMovie,
  onRecommend,
  loading,
  error,
  searchInputRef,
}: HeroProps) {
  const [autocompleteResults, setAutocompleteResults] = useState<MovieSummary[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();
  const inputId = useId();

  useEffect(() => {
    const trimmed = movie.trim();
    if (trimmed.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        setIsSearching(true);
        const data = await searchMovies(trimmed, {
          limit: 6,
          signal: controller.signal,
        });
        setAutocompleteResults(data.results);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setAutocompleteResults([]);
        }
      } finally {
        setIsSearching(false);
      }
    }, 220);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [movie]);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading || !movie.trim()) {
      return;
    }
    setShowDropdown(false);
    onRecommend(movie.trim());
  };

  const handleSelectSuggestion = (item: MovieSummary) => {
    setMovie(item.title);
    setShowDropdown(false);
    onRecommend(item.title, item.id);
  };

  return (
    <section
      id="hero"
      className="relative min-h-[calc(100vh-73px)] overflow-hidden"
    >
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/images/movies.jpg')" }}
      />

      <div className="absolute inset-0 bg-black/45" />
      <div className="absolute inset-0 bg-linear-to-r from-black via-black/75 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-64 bg-linear-to-t from-black via-black/70 to-transparent" />
      <div className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-black/70 to-transparent" />

      <div className="relative z-10 flex min-h-[calc(100vh-73px)] items-center px-6 py-10 sm:px-10 lg:px-20">
        <div className="w-full max-w-3xl">
          <h1 className="max-w-3xl text-5xl font-black leading-[1.05] tracking-tight text-white sm:text-6xl md:text-7xl lg:text-8xl">
            Find Your Next
            <span className="mt-2 block text-red-500">Favorite Movie</span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-7 text-gray-300 sm:text-lg sm:leading-8">
            Tell us what you love watching and discover movies that match your
            taste using intelligent, AI-powered recommendations.
          </p>

          <div ref={containerRef} className="relative mt-10 w-full max-w-2xl">
            <search>
              <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-3 rounded-xl border border-white/15 bg-black/60 p-2 backdrop-blur-xl sm:flex-row"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3 px-4">
                  <Search
                    size={22}
                    className="shrink-0 text-gray-400"
                    aria-hidden="true"
                  />
                  <label htmlFor={inputId} className="sr-only">
                    Search for a movie title
                  </label>
                  <input
                    ref={searchInputRef}
                    id={inputId}
                    name="movie"
                    type="search"
                    role="combobox"
                    value={movie}
                    onChange={(e) => {
                      const nextValue = e.target.value;
                      setMovie(nextValue);
                      if (nextValue.trim().length < 2) {
                        setAutocompleteResults([]);
                        setIsSearching(false);
                        setShowDropdown(false);
                      } else {
                        setShowDropdown(true);
                      }
                    }}
                    onFocus={() => {
                      if (movie.trim().length >= 2) {
                        setShowDropdown(true);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        setShowDropdown(false);
                      }
                    }}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    enterKeyHint="search"
                    aria-autocomplete="list"
                    aria-controls={listboxId}
                    aria-expanded={showDropdown && autocompleteResults.length > 0}
                    placeholder="Search for a movie (e.g. Inception)..."
                    className="min-h-12 w-full bg-transparent py-2 text-base text-white outline-none placeholder:text-gray-400"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || !movie.trim()}
                  className="flex min-h-12 items-center justify-center rounded-lg bg-red-600 px-7 py-3 font-semibold text-white transition-all duration-300 hover:bg-red-700 hover:shadow-lg hover:shadow-red-600/30 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span>{loading ? "Finding..." : "Recommend"}</span>
                </button>
              </form>
            </search>

            {showDropdown && movie.trim().length >= 2 && (isSearching || autocompleteResults.length > 0) && (
              <ul
                id={listboxId}
                role="listbox"
                aria-label="Matching movies"
                className="absolute left-0 right-0 top-full z-30 mt-2 max-h-72 overflow-y-auto rounded-xl border border-white/15 bg-zinc-950/95 p-1.5 shadow-2xl backdrop-blur-xl"
              >
                {isSearching && autocompleteResults.length === 0 ? (
                  <li className="px-4 py-3 text-sm text-gray-400">
                    Searching catalog...
                  </li>
                ) : (
                  autocompleteResults.map((item) => (
                    <li key={item.id} role="option" aria-selected={false}>
                      <button
                        type="button"
                        onClick={() => handleSelectSuggestion(item)}
                        className="flex w-full items-center justify-between gap-3 rounded-lg px-4 py-2.5 text-left text-sm transition hover:bg-white/10"
                      >
                        <span className="truncate font-medium text-white">
                          {item.title}
                        </span>
                        <span className="shrink-0 text-xs text-gray-400">
                          {item.release_date ? item.release_date.slice(0, 4) : "—"}
                          {item.vote_average > 0
                            ? ` · ★ ${item.vote_average.toFixed(1)}`
                            : ""}
                        </span>
                      </button>
                    </li>
                  ))
                )}
              </ul>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 flex max-w-2xl items-center gap-2 rounded-lg border border-red-500/40 bg-red-950/60 px-4 py-3 text-sm text-red-200"
            >
              <AlertCircle size={18} className="shrink-0 text-red-400" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-gray-400">
            <span className="text-gray-400">Try:</span>
            {SUGGESTED_MOVIES.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => {
                  setMovie(suggestion);
                  setShowDropdown(false);
                  onRecommend(suggestion);
                }}
                className="rounded-md border border-white/10 bg-white/5 px-3 py-1.5 text-gray-200 transition-all duration-200 hover:border-red-500/50 hover:bg-red-500/15 hover:text-white"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-24 bg-linear-to-t from-black to-transparent" />
    </section>
  );
}
