const TMDB_API_KEY = process.env.TMDB_API_KEY;
const BASE_URL = 'https://api.themoviedb.org/3';

export class TMDBError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = 'TMDBError';
  }
}

export interface TMDBMovie {
  id: number;
  title: string;
  overview: string;
  backdrop_path: string | null;
  poster_path: string | null;
  release_date: string;
  vote_average: number;
  media_type: 'movie';
  genres: { id: number; name: string }[];
  runtime: number;
  credits: { cast: TMDBCast[] };
  similar: { results: TMDBMovie[] };
  videos: { results: TMDBVideo[] };
  revenue: number;
  budget: number;
  status: string;
  original_title: string;
}

export interface TMDBTVShow {
  id: number;
  name: string;
  overview: string;
  backdrop_path: string | null;
  poster_path: string | null;
  first_air_date: string;
  vote_average: number;
  media_type: 'tv';
  genres: { id: number; name: string }[];
  number_of_seasons: number;
  credits: { cast: TMDBCast[] };
  similar: { results: TMDBTVShow[] };
  videos: { results: TMDBVideo[] };
  status: string;
  type: string;
  networks: { name: string }[];
  original_name: string;
}

export interface TMDBCast {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

export interface TMDBVideo {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
}

const MOCK_MOVIE: TMDBMovie = {
  id: 1,
  title: "Mock Movie",
  overview: "This is a mock movie description because the TMDB API key is missing or the API call failed.",
  backdrop_path: null,
  poster_path: null,
  release_date: "2024-01-01",
  vote_average: 8.5,
  media_type: "movie",
  genres: [{ id: 1, name: "Action" }],
  runtime: 120,
  credits: { cast: [] },
  similar: { results: [] },
  videos: { results: [] },
  revenue: 1000000,
  budget: 500000,
  status: "Released",
  original_title: "Mock Movie Original"
};

const MOCK_TV: TMDBTVShow = {
  id: 1,
  name: "Mock TV Show",
  overview: "This is a mock TV show description because the TMDB API key is missing or the API call failed.",
  backdrop_path: null,
  poster_path: null,
  first_air_date: "2024-01-01",
  vote_average: 8.5,
  media_type: "tv",
  genres: [{ id: 1, name: "Drama" }],
  number_of_seasons: 1,
  credits: { cast: [] },
  similar: { results: [] },
  videos: { results: [] },
  status: "Returning Series",
  type: "Scripted",
  networks: [{ name: "Mock Network" }],
  original_name: "Mock TV Show Original"
};

async function fetchTMDB<T>(endpoint: string, params: Record<string, string> = {}, revalidate: number = 3600): Promise<T> {
  if (!TMDB_API_KEY) {
    throw new TMDBError("API key is missing", 401);
  }

  const url = new URL(`${BASE_URL}${endpoint}`);
  url.searchParams.append('api_key', TMDB_API_KEY);
  url.searchParams.append('language', 'en-US');
  Object.entries(params).forEach(([key, value]) => url.searchParams.append(key, value));

  try {
    const res = await fetch(url.toString(), { next: { revalidate } });

    if (!res.ok) {
      throw new TMDBError(`TMDB API Error: ${res.status} ${res.statusText}`, res.status);
    }

    return res.json() as Promise<T>;
  } catch (error) {
    if (error instanceof TMDBError) throw error;
    throw new TMDBError(error instanceof Error ? error.message : 'Unknown network error');
  }
}

export const getTrending = async (type: 'movie' | 'tv' = 'movie') => {
  try {
    return await fetchTMDB<{ results: (TMDBMovie | TMDBTVShow)[] }>(`/trending/${type}/week`, {}, 3600);
  } catch (error) {
    console.warn(`[getTrending] Failed to fetch trending ${type}:`, error instanceof Error ? error.message : error);
    // Return mock data to prevent app crash
    return { results: Array(10).fill(type === 'movie' ? MOCK_MOVIE : MOCK_TV).map((m, i) => ({ ...m, id: i })) };
  }
};

export const getDetails = async (type: 'movie' | 'tv', id: string): Promise<TMDBMovie | TMDBTVShow> => {
  try {
    return await fetchTMDB<TMDBMovie | TMDBTVShow>(`/${type}/${id}`, {
      append_to_response: 'credits,videos,similar,recommendations'
    }, 86400);
  } catch (error) {
    console.warn(`[getDetails] Failed to fetch details for ${type}/${id}:`, error instanceof Error ? error.message : error);
    // Return mock data to prevent app crash
    return type === 'movie' ? MOCK_MOVIE : MOCK_TV;
  }
};

export const searchMulti = async (query: string) => {
  try {
    return await fetchTMDB<{ results: (TMDBMovie | TMDBTVShow)[] }>('/search/multi', {
      query: encodeURIComponent(query),
      page: '1',
      include_adult: 'false'
    }, 0); // No cache for search
  } catch (error) {
    console.warn(`[searchMulti] Failed to search for "${query}":`, error instanceof Error ? error.message : error);
    return { results: [] };
  }
};

export const searchMovies = async (query: string) => {
  try {
    return await fetchTMDB<{ results: TMDBMovie[] }>('/search/movie', {
      query: encodeURIComponent(query),
      page: '1',
      include_adult: 'false'
    }, 0); // No cache for search
  } catch (error) {
    console.warn(`[searchMovies] Failed to search for "${query}":`, error instanceof Error ? error.message : error);
    return { results: [] };
  }
};

export const getImageUrl = (path: string | null, size: 'original' | 'w500' | 'w1280' = 'original') => {
  if (!path) return 'https://picsum.photos/seed/movie/800/600'; // Better placeholder
  return `https://image.tmdb.org/t/p/${size}${path}`;
};
