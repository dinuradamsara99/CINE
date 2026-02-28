import { searchMulti, getImageUrl, TMDBMovie, TMDBTVShow } from '@/lib/tmdb';
import Link from 'next/link';
import Image from 'next/image';

interface SearchPageProps {
  searchParams: {
    q: string;
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const query = searchParams.q;
  const results = query ? await searchMulti(query) : { results: [] };

  // Filter out people, only show movies and tv
  const items = results.results.filter((item): item is TMDBMovie | TMDBTVShow => 
    item.media_type === 'movie' || item.media_type === 'tv'
  );

  return (
    <main className="min-h-screen bg-background text-foreground pt-32 px-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-serif font-bold mb-8">
          {query ? `Search results for "${query}"` : 'Search'}
        </h1>

        {items.length === 0 ? (
          <p className="text-neutral-500">No results found.</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-6 gap-y-12">
            {items.map((item) => (
              <Link
                key={item.id}
                href={`/${item.media_type === 'tv' ? 'tv' : 'films'}/${item.id}`}
                className="group block"
              >
                <div className="relative aspect-[2/3] overflow-hidden rounded-sm mb-4 bg-neutral-900">
                  <Image
                    src={getImageUrl(item.poster_path, 'w500')}
                    alt={(item as TMDBMovie).title || (item as TMDBTVShow).name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw"
                  />
                  
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
                </div>

                <div className="space-y-1">
                  <h3 className="font-medium leading-tight group-hover:text-accent transition-colors line-clamp-1">
                    {(item as TMDBMovie).title || (item as TMDBTVShow).name}
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-neutral-500 font-mono uppercase tracking-wider">
                    <span>
                      {(item as TMDBMovie).release_date || (item as TMDBTVShow).first_air_date
                        ? new Date((item as TMDBMovie).release_date || (item as TMDBTVShow).first_air_date).getFullYear()
                        : 'N/A'}
                    </span>
                    <span>•</span>
                    <span>{item.media_type === 'tv' ? 'Series' : 'Film'}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
