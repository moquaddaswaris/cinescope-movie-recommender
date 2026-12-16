"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { AlertCircle, ChevronRight, Loader2, Search, X } from "lucide-react";
import MoviePoster from "./MoviePoster";
import { prefetchRecommendations, searchMovies } from "@/lib/api";
import { SUGGESTED_MOVIES } from "@/lib/constants";
import type { MovieSummary } from "@/types/movie";

type RecentItem = {
  title: string;
  movieId?: number;
};

type HeroProps = {
  movie: string;
  setMovie: (movie: string) => void;
  onRecommend: (titleOverride?: string, movieId?: number) => void;
  loading: boolean;
  isWakingBackend: boolean;
  error: string | null;
  recentSearches: RecentItem[];
  searchInputRef: React.RefObject<HTMLInputElement | null>;
};

function HighlightedTitle({ title, query }: { title: string; query: string }) {
  const q = query.trim();
  if (!q) {
    return <>{title}</>;
  }
  const index = title.toLowerCase().indexOf(q.toLowerCase());
  if (index === -1) {
    return <>{title}</>;
  }
  const before = title.slice(0, index);
  const match = title.slice(index, index + q.length);
  const after = title.slice(index + q.length);

  return (
    <>
      {before}
      <mark className="rounded-xs bg-primary/25 px-0.5 text-white">
        {match}
      </mark>
      {after}
    </>
  );
}

export default function Hero({
  movie,
  setMovie,
  onRecommend,
  loading,
  isWakingBackend,
  error,
  recentSearches,
  searchInputRef,
}: HeroProps) {
  const [autocompleteResults, setAutocompleteResults] = useState<MovieSummary[]>([]);
  const [hasFetchedQuery, setHasFetchedQuery] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();
  const inputId = useId();
  const hintId = useId();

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
        setHasFetchedQuery(true);
        setActiveIndex(-1);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setAutocompleteResults([]);
          setHasFetchedQuery(true);
        }
      } finally {
        setIsSearching(false);
      }
    }, 140);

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
        setActiveIndex(-1);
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
    setActiveIndex(-1);
    onRecommend(movie.trim());
  };

  const handleSelectSuggestion = (item: MovieSummary) => {
    setMovie(item.title);
    setShowDropdown(false);
    setActiveIndex(-1);
    onRecommend(item.title, item.id);
  };

  const handleClear = () => {
    setMovie("");
    setAutocompleteResults([]);
    setHasFetchedQuery(false);
    setIsSearching(false);
    setShowDropdown(false);
    setActiveIndex(-1);
    searchInputRef.current?.focus();
  };

  const trimmedLength = movie.trim().length;
  const isDropdownVisible =
    showDropdown &&
    trimmedLength >= 2 &&
    (isSearching || autocompleteResults.length > 0 || hasFetchedQuery);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) {
      return;
    }

    if (e.key === "Escape") {
      setShowDropdown(false);
      setActiveIndex(-1);
      return;
    }

    if (!isDropdownVisible || autocompleteResults.length === 0) {
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next =
        activeIndex < autocompleteResults.length - 1 ? activeIndex + 1 : 0;
      setActiveIndex(next);
      const item = autocompleteResults[next];
      if (item) {
        prefetchRecommendations(item.title, item.id);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev =
        activeIndex > 0 ? activeIndex - 1 : autocompleteResults.length - 1;
      setActiveIndex(prev);
      const item = autocompleteResults[prev];
      if (item) {
        prefetchRecommendations(item.title, item.id);
      }
    } else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      const selected = autocompleteResults[activeIndex];
      if (selected) {
        handleSelectSuggestion(selected);
      }
    }
  };

  const activeDescendantId =
    isDropdownVisible && activeIndex >= 0
      ? `${listboxId}-opt-${activeIndex}`
      : undefined;

  return (
    <section
      id="hero"
      className="relative overflow-hidden border-b border-border/70 bg-background"
    >
      <div className="pointer-events-none absolute inset-0">
        <Image
          src="/images/movies.jpg"
          alt=""
          fill
          priority
          fetchPriority="high"
          quality={75}
          sizes="100vw"
          className="object-cover object-center opacity-70"
        />
        <div className="absolute inset-0 bg-black/30" />
        <div className="absolute inset-0 bg-linear-to-r from-background via-background/70 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-linear-to-t from-background to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
        <div className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
            Film Discovery Catalog · 30,000+ Releases
          </p>

          <h1 className="mt-4 text-5xl font-extrabold leading-[1.04] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
            Find films that carry
            <span className="mt-1 block text-primary">the same pulse.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-7 text-muted sm:text-[17px]">
            Start with a movie you loved. We surface ten kindred titles based on
            story, cast, genres, and tone.
          </p>

          <div ref={containerRef} className="mt-8 w-full max-w-2xl">
            <search>
              <form
                onSubmit={handleSubmit}
                aria-label="Search movies"
                className="flex flex-col gap-2.5 sm:flex-row sm:items-stretch"
              >
                <div className="relative min-w-0 flex-1">
                  <div className="search-field-shell hc-border group flex h-14 items-center gap-3 rounded-md border border-white/35 bg-black/60 px-4 backdrop-blur-md transition-colors focus-within:border-white/85 focus-within:bg-black/75">
                    {isSearching ? (
                      <Loader2
                        size={19}
                        className="shrink-0 animate-spin text-primary"
                        aria-hidden="true"
                      />
                    ) : (
                      <Search
                        size={19}
                        className="shrink-0 text-muted transition-colors group-focus-within:text-foreground"
                        aria-hidden="true"
                      />
                    )}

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
                        setActiveIndex(-1);
                        setHasFetchedQuery(false);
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
                      onKeyDown={handleInputKeyDown}
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      enterKeyHint="search"
                      aria-autocomplete="list"
                      aria-controls={listboxId}
                      aria-expanded={isDropdownVisible}
                      aria-activedescendant={activeDescendantId}
                      aria-describedby={hintId}
                      placeholder="Search a movie title (e.g. Inception, Parasite)"
                      className="h-full w-full bg-transparent text-base text-foreground outline-none placeholder:text-muted/85"
                    />

                    {movie.length > 0 && (
                      <button
                        type="button"
                        onClick={handleClear}
                        aria-label="Clear search"
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-white/10 hover:text-foreground"
                      >
                        <X size={16} aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {isDropdownVisible && (
                    <div className="hc-border absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-lg border border-white/20 bg-secondary shadow-2xl shadow-black/85">
                      <div className="flex items-center justify-between border-b border-border/70 px-4 py-2 text-[11px] text-muted">
                        <span className="font-medium uppercase tracking-wider">
                          {isSearching ? "Searching catalog" : "Catalog matches"}
                        </span>
                        <span className="hidden font-mono sm:inline">
                          ↑↓ navigate · ↵ select
                        </span>
                      </div>

                      <ul
                        id={listboxId}
                        role="listbox"
                        aria-label="Matching movies"
                        className="max-h-80 overflow-y-auto p-1.5"
                      >
                        {isSearching && autocompleteResults.length === 0 ? (
                          <li className="px-3.5 py-3 text-sm text-muted">
                            Looking up titles...
                          </li>
                        ) : autocompleteResults.length === 0 ? (
                          <li className="px-3.5 py-3 text-sm text-muted">
                            No instant matches for &ldquo;{movie.trim()}&rdquo;
                            — press{" "}
                            <strong className="text-foreground">
                              Recommend
                            </strong>{" "}
                            to search anyway.
                          </li>
                        ) : (
                          autocompleteResults.map((item, idx) => {
                            const isHighlighted = idx === activeIndex;
                            const primaryGenre = item.genres
                              ? item.genres.split(",")[0]?.trim()
                              : "";

                            return (
                              <li
                                key={item.id}
                                id={`${listboxId}-opt-${idx}`}
                                role="option"
                                aria-selected={isHighlighted}
                              >
                                <button
                                  type="button"
                                  onMouseEnter={() => {
                                    setActiveIndex(idx);
                                    prefetchRecommendations(
                                      item.title,
                                      item.id
                                    );
                                  }}
                                  onFocus={() =>
                                    prefetchRecommendations(
                                      item.title,
                                      item.id
                                    )
                                  }
                                  onClick={() => handleSelectSuggestion(item)}
                                  className={`flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-left transition-colors ${
                                    isHighlighted
                                      ? "bg-card-hover text-white"
                                      : "hover:bg-card-hover/80"
                                  }`}
                                >
                                  <div className="relative h-12 w-8 shrink-0 overflow-hidden rounded border border-border bg-card">
                                    <MoviePoster
                                      posterPath={item.poster_path}
                                      title={item.title}
                                      sizes="32px"
                                      variant="thumb"
                                      className="object-cover"
                                    />
                                  </div>

                                  <div className="min-w-0 flex-1">
                                    <div className="truncate text-sm font-medium text-foreground">
                                      <HighlightedTitle
                                        title={item.title}
                                        query={movie}
                                      />
                                    </div>
                                    <div className="mt-0.5 flex items-center gap-2 text-xs text-muted">
                                      <span className="font-mono tabular-nums">
                                        {item.release_date
                                          ? item.release_date.slice(0, 4)
                                          : "—"}
                                      </span>
                                      {primaryGenre && (
                                        <>
                                          <span aria-hidden="true">·</span>
                                          <span className="truncate">
                                            {primaryGenre}
                                          </span>
                                        </>
                                      )}
                                    </div>
                                  </div>

                                  {item.vote_average > 0 && (
                                    <span className="shrink-0 font-mono text-xs tabular-nums text-accent">
                                      ★ {item.vote_average.toFixed(1)}
                                    </span>
                                  )}
                                </button>
                              </li>
                            );
                          })
                        )}
                      </ul>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading || !movie.trim()}
                  className="inline-flex h-14 shrink-0 items-center justify-center gap-1.5 rounded-md bg-primary px-7 text-base font-bold tracking-tight text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60 sm:text-lg"
                >
                  <span>{loading ? "Finding..." : "Recommend"}</span>
                  {!loading && (
                    <ChevronRight
                      size={20}
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                  )}
                </button>
              </form>
            </search>

            <p id={hintId} className="sr-only">
              Type at least two characters to filter catalog matches, then use
              arrow keys and Enter to select.
            </p>
          </div>

          {isWakingBackend && !error && (
            <p
              role="status"
              aria-live="polite"
              className="mt-3 font-mono text-xs text-muted"
            >
              Waking recommendation server (first request after idle may take
              30–60s)...
            </p>
          )}

          {error && (
            <div
              role="alert"
              className="mt-4 flex max-w-2xl items-center gap-2.5 rounded-lg border border-primary/50 bg-primary/10 px-4 py-3 text-sm text-foreground"
            >
              <AlertCircle
                size={17}
                className="shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-2 text-sm">
            <span className="mr-1 text-xs font-medium uppercase tracking-wider text-muted">
              Try
            </span>
            {SUGGESTED_MOVIES.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onMouseEnter={() => prefetchRecommendations(suggestion)}
                onFocus={() => prefetchRecommendations(suggestion)}
                onClick={() => {
                  setMovie(suggestion);
                  setShowDropdown(false);
                  onRecommend(suggestion);
                }}
                className="min-h-9 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-foreground/35 hover:bg-card-hover"
              >
                {suggestion}
              </button>
            ))}
          </div>

          {recentSearches.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <span className="mr-1 font-medium uppercase tracking-wider text-muted">
                Recent
              </span>
              {recentSearches.map((recent) => (
                <button
                  key={`${recent.title}-${recent.movieId ?? "title"}`}
                  type="button"
                  onClick={() => {
                    setMovie(recent.title);
                    setShowDropdown(false);
                    onRecommend(recent.title, recent.movieId);
                  }}
                  className="min-h-8 rounded-md border border-border/70 bg-background/70 px-2.5 py-1 text-xs text-muted transition-colors hover:border-foreground/30 hover:text-foreground"
                >
                  {recent.title}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
