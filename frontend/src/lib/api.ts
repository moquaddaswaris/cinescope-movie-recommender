import { API_BASE_URL, DEFAULT_RECOMMENDATION_LIMIT } from "./constants";
import type { RecommendResponse, SearchResponse } from "@/types/movie";

const MAX_CACHE_ENTRIES = 120;

const recommendCache = new Map<string, RecommendResponse>();
const recommendInFlight = new Map<string, Promise<RecommendResponse>>();
const searchCache = new Map<string, SearchResponse>();

function setBoundedCache<T>(cache: Map<string, T>, key: string, value: T): void {
  if (cache.has(key)) {
    cache.delete(key);
  } else if (cache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey !== undefined) {
      cache.delete(oldestKey);
    }
  }
  cache.set(key, value);
}

function getRecommendCacheKey(
  title: string,
  limit: number,
  movieId?: number
): string {
  const normalizedTitle = title.trim().toLowerCase();
  return movieId !== undefined
    ? `id:${movieId}:l:${limit}`
    : `t:${normalizedTitle}:l:${limit}`;
}

export function getCachedRecommendations(
  title: string,
  options?: { limit?: number; movieId?: number }
): RecommendResponse | undefined {
  const limit = options?.limit ?? DEFAULT_RECOMMENDATION_LIMIT;
  const key = getRecommendCacheKey(title, limit, options?.movieId);
  return recommendCache.get(key);
}

export async function getRecommendations(
  title: string,
  options?: { limit?: number; movieId?: number; signal?: AbortSignal }
): Promise<RecommendResponse> {
  const trimmed = title.trim();
  const limit = options?.limit ?? DEFAULT_RECOMMENDATION_LIMIT;
  const key = getRecommendCacheKey(trimmed, limit, options?.movieId);

  const cached = recommendCache.get(key);
  if (cached) {
    return cached;
  }

  const existingRequest = recommendInFlight.get(key);
  if (existingRequest && !options?.signal) {
    return existingRequest;
  }

  const params = new URLSearchParams({
    title: trimmed,
    limit: String(limit),
  });
  if (options?.movieId !== undefined) {
    params.set("movie_id", String(options.movieId));
  }

  const fetchPromise = fetch(`${API_BASE_URL}/recommend?${params}`, {
    signal: options?.signal,
  })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }
      const data = (await response.json()) as RecommendResponse;
      setBoundedCache(recommendCache, key, data);
      if (data.matched_movie) {
        setBoundedCache(
          recommendCache,
          getRecommendCacheKey(data.matched_movie.title, limit, data.matched_movie.id),
          data
        );
      }
      return data;
    })
    .finally(() => {
      recommendInFlight.delete(key);
    });

  if (!options?.signal) {
    recommendInFlight.set(key, fetchPromise);
  }

  return fetchPromise;
}

export function prefetchRecommendations(
  title: string,
  movieId?: number
): void {
  const trimmed = title.trim();
  if (!trimmed) {
    return;
  }
  const key = getRecommendCacheKey(trimmed, DEFAULT_RECOMMENDATION_LIMIT, movieId);
  if (recommendCache.has(key) || recommendInFlight.has(key)) {
    return;
  }
  void getRecommendations(trimmed, { movieId }).catch(() => {
    // Ignore background prefetch errors
  });
}

export async function searchMovies(
  query: string,
  options?: { limit?: number; signal?: AbortSignal }
): Promise<SearchResponse> {
  const trimmed = query.trim();
  const limit = options?.limit ?? 6;
  const cacheKey = `${trimmed.toLowerCase()}:${limit}`;

  const cached = searchCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const params = new URLSearchParams({
    q: trimmed,
    limit: String(limit),
  });

  const response = await fetch(`${API_BASE_URL}/movies/search?${params}`, {
    signal: options?.signal,
  });

  if (!response.ok) {
    throw new Error(`Search failed with status ${response.status}`);
  }

  const data = (await response.json()) as SearchResponse;
  setBoundedCache(searchCache, cacheKey, data);
  return data;
}

export async function checkBackendHealth(signal?: AbortSignal): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`, { signal });
    if (!response.ok) {
      return false;
    }
    const data = (await response.json()) as { model_loaded?: boolean };
    return Boolean(data.model_loaded);
  } catch {
    return false;
  }
}
