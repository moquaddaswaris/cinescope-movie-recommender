"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import RecommendationSection from "@/components/RecommendationSection";
import MovieDetails from "@/components/MovieDetails";
import Footer from "@/components/Footer";
import { checkBackendHealth, getCachedRecommendations, getRecommendations } from "@/lib/api";
import type { Movie, MovieSummary } from "@/types/movie";

type RecentItem = {
  title: string;
  movieId?: number;
};

export default function Home() {
  const [movie, setMovie] = useState("");
  const [matchedMovie, setMatchedMovie] = useState<MovieSummary | null>(null);
  const [recommendations, setRecommendations] = useState<Movie[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(false);
  const [isWakingBackend, setIsWakingBackend] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [lastQuery, setLastQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState<RecentItem[]>([]);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const activeRequestRef = useRef<AbortController | null>(null);
  const savedScrollYRef = useRef(0);

  // Wake up Render free-tier backend on initial page load
  useEffect(() => {
    const controller = new AbortController();
    void checkBackendHealth(controller.signal);
    return () => controller.abort();
  }, []);

  // Update document title for detail view accessibility
  useEffect(() => {
    document.title = selectedMovie
      ? `${selectedMovie.title} | Cinescope`
      : "Cinescope — Film Discovery & Similar Movies";
  }, [selectedMovie]);

  const handleCloseDetails = useCallback(() => {
    setSelectedMovie(null);
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: savedScrollYRef.current, behavior: "auto" });
    });
  }, []);

  const handleOpenDetails = useCallback((item: Movie) => {
    savedScrollYRef.current = window.scrollY;
    setSelectedMovie(item);
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && selectedMovie) {
        handleCloseDetails();
        return;
      }

      if (event.key === "/" && !selectedMovie) {
        const target = event.target as HTMLElement | null;
        const tag = target?.tagName;
        if (
          tag !== "INPUT" &&
          tag !== "TEXTAREA" &&
          tag !== "SELECT" &&
          !target?.isContentEditable
        ) {
          event.preventDefault();
          searchInputRef.current?.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedMovie, handleCloseDetails]);

  const recordRecent = (title: string, movieId?: number) => {
    setRecentSearches((prev) => {
      const normalized = title.trim().toLowerCase();
      const filtered = prev.filter(
        (item) => item.title.trim().toLowerCase() !== normalized
      );
      return [{ title: title.trim(), movieId }, ...filtered].slice(0, 5);
    });
  };

  const scrollToResults = () => {
    window.requestAnimationFrame(() => {
      document.getElementById("recommendations")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  const handleRecommend = async (titleOverride?: string, movieId?: number) => {
    const query = (titleOverride ?? movie).trim();
    if (!query) {
      return;
    }

    activeRequestRef.current?.abort();
    setError(null);
    setSelectedMovie(null);
    setMovie(query);

    // Instant 0ms path if already cached or prefetched
    const cached = getCachedRecommendations(query, { movieId });
    if (cached) {
      setMatchedMovie(cached.matched_movie);
      setRecommendations(cached.recommendations);
      setLastQuery(query);
      setHasSearched(true);
      setLoading(false);
      setIsWakingBackend(false);
      if (cached.matched_movie) {
        recordRecent(cached.matched_movie.title, cached.matched_movie.id);
      }
      scrollToResults();
      return;
    }

    const controller = new AbortController();
    activeRequestRef.current = controller;
    const wakeTimer = window.setTimeout(() => {
      setIsWakingBackend(true);
    }, 1800);

    try {
      setLoading(true);
      scrollToResults();

      const data = await getRecommendations(query, {
        movieId,
        signal: controller.signal,
      });

      setMatchedMovie(data.matched_movie);
      setRecommendations(data.recommendations);
      setLastQuery(query);
      setHasSearched(true);
      if (data.matched_movie) {
        recordRecent(data.matched_movie.title, data.matched_movie.id);
      }
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        return;
      }
      console.error("Recommendation error:", err);
      setError(
        "Unable to reach the recommendation API. If it is waking from sleep, wait a moment and try again."
      );
    } finally {
      window.clearTimeout(wakeTimer);
      setIsWakingBackend(false);
      setLoading(false);
    }
  };

  const handleStartSearch = () => {
    setSelectedMovie(null);
    window.requestAnimationFrame(() => {
      searchInputRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      searchInputRef.current?.focus();
    });
  };

  const isDetailOpen = Boolean(selectedMovie);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar
        hasRecommendations={recommendations.length > 0}
        isDetailOpen={isDetailOpen}
        onResetView={() => {
          if (selectedMovie) {
            handleCloseDetails();
          }
        }}
        onStartSearch={handleStartSearch}
      />

      <main id="main-content" className="flex-1">
        <div
          className={isDetailOpen ? "cached-view is-hidden" : "cached-view"}
          aria-hidden={isDetailOpen}
          {...(isDetailOpen ? ({ inert: true } as Record<string, unknown>) : {})}
        >
          <Hero
            movie={movie}
            setMovie={setMovie}
            onRecommend={handleRecommend}
            loading={loading}
            isWakingBackend={isWakingBackend}
            error={error}
            recentSearches={recentSearches}
            searchInputRef={searchInputRef}
          />

          <RecommendationSection
            matchedMovie={matchedMovie}
            recommendations={recommendations}
            loading={loading}
            hasSearched={hasSearched}
            lastQuery={lastQuery}
            onMovieClick={handleOpenDetails}
          />
        </div>

        {selectedMovie && (
          <MovieDetails
            movie={selectedMovie}
            onBack={handleCloseDetails}
            onFindSimilar={(title, id) => handleRecommend(title, id)}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}
