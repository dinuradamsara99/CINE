import { getTrending } from '@/lib/tmdb';
import { sanityFetch, MOVIES_QUERY } from '@/lib/sanity';
import Hero from '@/components/Hero';
import TrendingGrid from '@/components/TrendingGrid';

export const revalidate = 0; // Realtime

export default async function Home() {
  // Fetch movies from Sanity
  const sanityMovies = await sanityFetch<any[]>({ query: MOVIES_QUERY });
  
  // Fallback to TMDB if no Sanity movies
  const trendingMovies = await getTrending('movie');
  const trendingTV = await getTrending('tv');

  // Use Sanity movies if available, otherwise TMDB
  const movies = sanityMovies.length > 0 ? sanityMovies : trendingMovies.results;
  
  // Use the first movie as the hero
  const heroMovie = movies[0];
  
  // Filter out the hero movie from the grid
  const gridMovies = movies.slice(1);

  return (
    <main className="min-h-screen bg-background text-foreground selection:bg-accent selection:text-accent-foreground">
      <Hero movie={heroMovie} />
      
      <div className="space-y-12">
        <TrendingGrid items={gridMovies} title="Trending Films" />
        
        {/* Editorial Break */}
        <section className="py-32 px-6 bg-neutral-100 text-neutral-900">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <span className="text-accent font-mono text-sm uppercase tracking-widest">
                Curator's Pick
              </span>
              <h2 className="text-5xl md:text-7xl font-serif font-bold leading-none">
                The Art of <br />
                <span className="italic text-neutral-500">Visual Storytelling</span>
              </h2>
              <p className="text-xl leading-relaxed max-w-md text-neutral-600">
                Dive deep into our collection of visually stunning masterpieces. 
                From the golden age of cinema to modern avant-garde.
              </p>
              <button className="px-8 py-4 border border-neutral-900 rounded-full uppercase tracking-widest text-xs font-bold hover:bg-neutral-900 hover:text-white transition-colors">
                Explore Collection
              </button>
            </div>
            <div className="relative aspect-square lg:aspect-[4/5] overflow-hidden rounded-sm">
               <img 
                 src="https://image.tmdb.org/t/p/original/mSDsSDwaP3E7JjtoQks0GLyjo12.jpg" 
                 alt="Editorial"
                 className="object-cover w-full h-full grayscale hover:grayscale-0 transition-all duration-1000"
               />
            </div>
          </div>
        </section>

        <TrendingGrid items={trendingTV.results} title="Essential Series" />
      </div>
    </main>
  );
}
