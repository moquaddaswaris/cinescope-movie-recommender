"use client";

import { useRef, useState } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import RecommendationSection from "@/components/RecommendationSection";
import MovieDetails from "@/components/MovieDetails";
import { getRecommendations } from "@/lib/api";
import type { Movie, MovieSummary } from "@/types/movie";

export default function Home() {
  const [movie, setMovie] = useState("");
  const [matchedMovie, setMatchedMovie] = useState<MovieSummary | null>(null);
  const [recommendations, setRecommendations] = useState<Movie[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [lastQuery, setLastQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const handleRecommend = async (titleOverride?: string, movieId?: number) => {
    const query = (titleOverride ?? movie).trim();
    if (!query) {
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSelectedMovie(null);
      setMovie(query);

      const data = await getRecommendations(query, { movieId });

      setMatchedMovie(data.matched_movie);
      setRecommendations(data.recommendations);
      setLastQuery(query);
      setHasSearched(true);

      window.setTimeout(() => {
        document.getElementById("recommendations")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    } catch (err) {
      console.error("Recommendation error:", err);
      setError(
        "Unable to reach the recommendation API. Make sure the backend server is running."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleStartSearch = () => {
    setSelectedMovie(null);
    window.setTimeout(() => {
      searchInputRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      searchInputRef.current?.focus();
    }, 50);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar
        hasRecommendations={recommendations.length > 0}
        onResetView={() => setSelectedMovie(null)}
        onStartSearch={handleStartSearch}
      />

      <main>
        {selectedMovie ? (
          <MovieDetails
            movie={selectedMovie}
            onBack={() => setSelectedMovie(null)}
            onFindSimilar={(title, id) => handleRecommend(title, id)}
          />
        ) : (
          <>
            <Hero
              movie={movie}
              setMovie={setMovie}
              onRecommend={handleRecommend}
              loading={loading}
              error={error}
              searchInputRef={searchInputRef}
            />

            <RecommendationSection
              matchedMovie={matchedMovie}
              recommendations={recommendations}
              hasSearched={hasSearched}
              lastQuery={lastQuery}
              onMovieClick={setSelectedMovie}
            />
          </>
        )}
      </main>
    </div>
  );
}
