'use server';

import { searchMulti } from '@/lib/tmdb';

export async function getSearchSuggestions(query: string) {
  if (!query || query.length < 2) return [];
  const data = await searchMulti(query);
  // Filter for movies and tv shows only, limit to 5 results
  return data.results
    .filter((item: any) => item.media_type === 'movie' || item.media_type === 'tv')
    .slice(0, 5);
}
