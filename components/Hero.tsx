import Link from 'next/link';
import Image from 'next/image';
import { getImageUrl } from '@/lib/tmdb';
import { urlFor } from '@/lib/sanity';
import { Play } from 'lucide-react';

interface HeroProps {
  movie: any;
}

export default function Hero({ movie }: HeroProps) {
  if (!movie) return null;

  const backdropUrl = movie.backdrop 
    ? urlFor(movie.backdrop).url() 
    : getImageUrl(movie.backdrop_path, 'original');

  const title = movie.title || movie.name;
  const overview = movie.overview;
  const id = movie._id || movie.id; // Sanity uses _id, TMDB uses id
  const mediaType = movie.media_type || 'movie';

  return (
    <section className="relative h-screen w-full overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <Image
          src={backdropUrl}
          alt={title}
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col justify-end pb-32 px-6 max-w-7xl mx-auto">
        <div className="max-w-3xl space-y-6">
          <span className="inline-block px-3 py-1 border border-white/30 rounded-full text-xs font-medium uppercase tracking-widest backdrop-blur-sm">
            Featured Premiere
          </span>
          
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold leading-[0.9] tracking-tight">
            {title}
          </h1>
          
          <p className="text-lg md:text-xl text-neutral-200 line-clamp-3 max-w-2xl font-light leading-relaxed">
            {overview}
          </p>

          <div className="flex items-center gap-4 pt-4">
            <Link 
              href={`/${mediaType === 'tv' ? 'tv' : 'films'}/${id}`}
              className="group flex items-center gap-3 bg-white text-black px-8 py-4 rounded-full font-medium tracking-wide hover:bg-neutral-200 transition-colors"
            >
              <Play size={20} fill="currentColor" />
              <span>Watch Now</span>
            </Link>
            
            <button className="px-8 py-4 rounded-full border border-white/20 hover:bg-white/10 transition-colors font-medium tracking-wide backdrop-blur-sm">
              Add to List
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
