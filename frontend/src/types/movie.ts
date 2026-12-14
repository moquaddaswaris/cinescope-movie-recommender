export type MovieSummary = {
  id: number;
  title: string;
  overview: string;
  genres: string;
  poster_path: string;
  vote_average: number;
  release_date: string;
};

export type Movie = MovieSummary & {
  similarity: number;
};

export type RecommendResponse = {
  query: string;
  matched_movie: MovieSummary | null;
  recommendations: Movie[];
};

export type SearchResponse = {
  query: string;
  results: MovieSummary[];
};
