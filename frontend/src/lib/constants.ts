export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:5001"
).replace(/\/+$/, "");

export const TMDB_IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";
export const TMDB_THUMB_BASE_URL = "https://image.tmdb.org/t/p/w92";

export const DEFAULT_RECOMMENDATION_LIMIT = 10;

export const SUGGESTED_MOVIES = [
  "Inception",
  "The Dark Knight",
  "Interstellar",
  "Parasite",
  "Whiplash",
] as const;
