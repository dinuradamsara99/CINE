import { getDetails, getImageUrl, TMDBMovie } from '@/lib/tmdb';
import { sanityFetch, MOVIE_BY_ID_QUERY, urlFor } from '@/lib/sanity';
import VideoPlayer from '@/components/VideoPlayer';
import Link from 'next/link';
import Image from 'next/image';
import { Clock, Calendar, Star, Play, Share2, Plus } from 'lucide-react';
import type { Metadata } from 'next';

interface PageProps {
  params: {
    id: string;
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const sanityMovie = await sanityFetch<any>({ 
    query: MOVIE_BY_ID_QUERY, 
    params: { id: params.id } 
  });

  if (sanityMovie) {
    return {
      title: `${sanityMovie.title} | CINE`,
      description: sanityMovie.overview,
      openGraph: {
        images: [sanityMovie.backdrop ? urlFor(sanityMovie.backdrop).url() : ''],
      },
    };
  }

  const movie = await getDetails('movie', params.id) as TMDBMovie;
  return {
    title: `${movie.title} | CINE`,
    description: movie.overview,
    openGraph: {
      images: [getImageUrl(movie.backdrop_path, 'original')],
    },
  };
}

export default async function FilmPage({ params }: PageProps) {
  const sanityMovie = await sanityFetch<any>({ 
    query: MOVIE_BY_ID_QUERY, 
    params: { id: params.id } 
  });

  let movie: any = sanityMovie;
  let isSanity = !!sanityMovie;

  if (!movie) {
    movie = await getDetails('movie', params.id);
  }
  
  // Normalize data
  const title = movie.title || movie.name;
  const overview = movie.overview;
  const backdropUrl = isSanity && movie.backdrop 
    ? urlFor(movie.backdrop).url() 
    : getImageUrl(movie.backdrop_path, 'original');
  const releaseDate = movie.releaseDate || movie.release_date;
  const runtime = movie.runtime || 0; // Sanity might not have runtime yet
  const rating = movie.rating || movie.vote_average || 0;
  const genres = movie.genres || [];
  
  // Stream URL: Sanity videoLink or mock URL for TMDB
  const streamUrl = isSanity 
    ? movie.videoLink 
    : "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Hero Section */}
      <div className="relative h-[80vh] w-full overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={backdropUrl}
            alt={title}
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-16 max-w-7xl mx-auto">
          <div className="max-w-4xl space-y-6 animate-in fade-in slide-in-from-bottom-10 duration-1000">
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold tracking-tight leading-none relative z-10">
              {title}
            </h1>
            
            <div className="flex flex-wrap items-center gap-6 text-sm md:text-base font-mono uppercase tracking-wider text-neutral-300 relative z-10">
              <div className="flex items-center gap-2">
                <Calendar size={16} />
                <span>{releaseDate ? new Date(releaseDate).getFullYear() : 'N/A'}</span>
              </div>
              {runtime > 0 && (
                <div className="flex items-center gap-2">
                  <Clock size={16} />
                  <span>{Math.floor(runtime / 60)}h {runtime % 60}m</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-accent">
                <Star size={16} fill="currentColor" />
                <span>{rating.toFixed(1)}</span>
              </div>
              <div className="flex gap-2">
                {genres.map((g: any) => (
                  <span key={g._id || g.id} className="px-2 py-1 border border-white/20 rounded-full text-xs">
                    {g.title || g.name}
                  </span>
                ))}
              </div>
            </div>

            <p className="text-lg md:text-xl text-neutral-200 leading-relaxed max-w-2xl font-light relative z-10">
              {overview}
            </p>

            <div className="flex items-center gap-4 pt-6 relative z-10">
              <button className="flex items-center gap-3 bg-white text-black px-8 py-4 rounded-full font-bold uppercase tracking-wide hover:bg-neutral-200 transition-colors">
                <Play size={20} fill="currentColor" />
                <span>Watch Film</span>
              </button>
              <button className="p-4 rounded-full border border-white/20 hover:bg-white/10 transition-colors">
                <Plus size={20} />
              </button>
              <button className="p-4 rounded-full border border-white/20 hover:bg-white/10 transition-colors">
                <Share2 size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="max-w-7xl mx-auto px-6 py-24 grid grid-cols-1 lg:grid-cols-12 gap-16">
        {/* Main Content */}
        <div className="lg:col-span-8 space-y-16">
          {/* Video Player Section */}
          <section className="space-y-6">
             <h2 className="text-2xl font-serif font-medium">Stream</h2>
             <VideoPlayer rawUrl={streamUrl} className="w-full aspect-video rounded-lg overflow-hidden" />
          </section>

          {/* Cast (Only for TMDB for now, unless Sanity has cast) */}
          {!isSanity && movie.credits && (
            <section>
              <h2 className="text-2xl font-serif font-medium mb-8">Cast</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                {movie.credits.cast.slice(0, 8).map((person: any) => (
                  <div key={person.id} className="space-y-3 group">
                    <div className="aspect-[3/4] overflow-hidden rounded-sm bg-neutral-900 relative">
                      {person.profile_path ? (
                        <Image
                          src={getImageUrl(person.profile_path, 'w500')}
                          alt={person.name}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          sizes="(max-width: 768px) 50vw, 25vw"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-neutral-700">
                          No Image
                        </div>
                      )}
                    </div>
                    <div>
                      <h3 className="font-medium leading-tight">{person.name}</h3>
                      <p className="text-sm text-neutral-500">{person.character}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-4 space-y-12">
          <div className="p-8 bg-neutral-900/50 rounded-xl border border-white/5 space-y-6">
            <h3 className="font-serif text-xl">Details</h3>
            <dl className="space-y-4 text-sm">
              <div>
                <dt className="text-neutral-500 mb-1">Original Title</dt>
                <dd className="font-medium">{movie.original_title || title}</dd>
              </div>
              <div>
                <dt className="text-neutral-500 mb-1">Status</dt>
                <dd className="font-medium">{movie.status || 'Released'}</dd>
              </div>
              {movie.budget > 0 && (
                <div>
                  <dt className="text-neutral-500 mb-1">Budget</dt>
                  <dd className="font-medium">${movie.budget.toLocaleString()}</dd>
                </div>
              )}
              {movie.revenue > 0 && (
                <div>
                  <dt className="text-neutral-500 mb-1">Revenue</dt>
                  <dd className="font-medium">${movie.revenue.toLocaleString()}</dd>
                </div>
              )}
            </dl>
          </div>

          {!isSanity && movie.similar && (
            <div>
              <h3 className="font-serif text-xl mb-6">Similar Films</h3>
              <div className="space-y-6">
                {movie.similar.results.slice(0, 4).map((item: any) => (
                  <Link key={item.id} href={`/films/${item.id}`} className="flex gap-4 group">
                    <div className="w-24 aspect-[2/3] bg-neutral-900 flex-shrink-0 overflow-hidden rounded-sm relative">
                      <Image
                        src={getImageUrl(item.poster_path, 'w500')}
                        alt={item.title}
                        fill
                        className="object-cover transition-transform group-hover:scale-105"
                        sizes="96px"
                      />
                    </div>
                    <div className="py-2">
                      <h4 className="font-medium leading-tight group-hover:text-accent transition-colors">
                        {item.title}
                      </h4>
                      <p className="text-sm text-neutral-500 mt-1">
                        {new Date(item.release_date).getFullYear()}
                      </p>
                      <div className="flex items-center gap-1 text-xs text-accent mt-2">
                        <Star size={12} fill="currentColor" />
                        <span>{item.vote_average.toFixed(1)}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
