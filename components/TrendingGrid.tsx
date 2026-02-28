import Link from 'next/link';
import Image from 'next/image';
import { getImageUrl } from '@/lib/tmdb';
import { urlFor } from '@/lib/sanity';

interface TrendingGridProps {
  items: any[];
  title: string;
}

export default function TrendingGrid({ items, title }: TrendingGridProps) {
  return (
    <section className="py-24 px-6 max-w-[1600px] mx-auto">
      <div className="flex items-end justify-between mb-12 border-b border-neutral-800 pb-6">
        <h2 className="text-4xl md:text-5xl font-serif font-medium tracking-tight">
          {title}
        </h2>
        <Link href="/films" className="text-sm uppercase tracking-widest hover:text-accent transition-colors pb-2">
          View All
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-16">
        {items.slice(0, 8).map((item, index) => {
          const isSanity = !!item._id;
          const id = item._id || item.id;
          const title = item.title || item.name;
          const posterUrl = isSanity && item.poster 
            ? urlFor(item.poster).url() 
            : getImageUrl(item.poster_path, 'w500');
          const releaseDate = item.releaseDate || item.release_date || item.first_air_date;
          const rating = item.rating || item.vote_average || 0;
          const mediaType = item.media_type || 'movie';

          return (
            <Link 
              key={id} 
              href={`/${mediaType === 'tv' ? 'tv' : 'films'}/${id}`}
              className="group block"
            >
              <div className="relative aspect-[2/3] overflow-hidden rounded-sm mb-6 bg-neutral-900">
                <Image
                  src={posterUrl}
                  alt={title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-500" />
                
                {/* Minimal overlay on hover */}
                <div className="absolute bottom-0 left-0 right-0 p-6 opacity-0 group-hover:opacity-100 transition-opacity duration-500 translate-y-4 group-hover:translate-y-0">
                  <span className="inline-block px-3 py-1 bg-white text-black text-xs font-bold uppercase tracking-wider rounded-full">
                    View
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <h3 className="text-xl font-medium leading-tight group-hover:text-accent transition-colors">
                  {title}
                </h3>
                <div className="flex items-center gap-3 text-xs text-neutral-500 font-mono uppercase tracking-wider">
                  <span>{releaseDate ? new Date(releaseDate).getFullYear() : 'N/A'}</span>
                  <span>•</span>
                  <span>{mediaType === 'tv' ? 'Series' : 'Film'}</span>
                  <span>•</span>
                  <span>Rating: {rating.toFixed(1)}</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
