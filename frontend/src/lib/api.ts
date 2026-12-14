import { API_BASE_URL, DEFAULT_RECOMMENDATION_LIMIT } from "./constants";
import type { RecommendResponse, SearchResponse } from "@/types/movie";

export async function getRecommendations(
  title: string,
  options?: { limit?: number; movieId?: number; signal?: AbortSignal }
): Promise<RecommendResponse> {
  const response = await fetch(`${API_BASE_URL}/recommend`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title: title.trim(),
      limit: options?.limit ?? DEFAULT_RECOMMENDATION_LIMIT,
      ...(options?.movieId !== undefined ? { movie_id: options.movieId } : {}),
    }),
    signal: options?.signal,
  });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return response.json();
}

export async function searchMovies(
  query: string,
  options?: { limit?: number; signal?: AbortSignal }
): Promise<SearchResponse> {
  const params = new URLSearchParams({
    q: query.trim(),
    limit: String(options?.limit ?? 6),
  });

  const response = await fetch(`${API_BASE_URL}/movies/search?${params}`, {
    signal: options?.signal,
  });

  if (!response.ok) {
    throw new Error(`Search failed with status ${response.status}`);
  }

  return response.json();
}
