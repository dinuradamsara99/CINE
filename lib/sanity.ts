import { createClient, type QueryParams } from 'next-sanity';
import imageUrlBuilder from '@sanity/image-url';

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'your-project-id';
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2024-01-01';

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false, // Set to false for realtime/fresh data
});

const builder = imageUrlBuilder(client);

export function urlFor(source: any) {
  return builder.image(source);
}

export async function sanityFetch<T>({
  query,
  params = {},
  tags,
}: {
  query: string;
  params?: QueryParams;
  tags?: string[];
}): Promise<T> {
  return client.fetch<T>(query, params, {
    next: {
      revalidate: 0, // for realtime
      tags,
    },
  });
}

export const MOVIES_QUERY = `*[_type == "movie"] | order(releaseDate desc) {
  _id,
  title,
  "slug": slug.current,
  overview,
  poster,
  backdrop,
  releaseDate,
  rating,
  videoLink,
  "media_type": "movie"
}`;

export const MOVIE_BY_ID_QUERY = `*[_type == "movie" && _id == $id][0] {
  _id,
  title,
  "slug": slug.current,
  overview,
  poster,
  backdrop,
  releaseDate,
  rating,
  videoLink,
  "media_type": "movie",
  "genres": genres[]->{_id, title}
}`;
