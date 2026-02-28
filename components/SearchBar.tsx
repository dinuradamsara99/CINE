'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getSearchSuggestions } from '@/app/actions';
import { TMDBMovie, TMDBTVShow } from '@/lib/tmdb';
import Image from 'next/image';

export default function SearchBar() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<(TMDBMovie | TMDBTVShow)[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSuggestions([]);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.length >= 2) {
        setIsLoading(true);
        try {
          const results = await getSearchSuggestions(query);
          setSuggestions(results);
        } catch (error) {
          console.error('Failed to fetch suggestions:', error);
        } finally {
          setIsLoading(false);
        }
      } else {
        setSuggestions([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      setIsOpen(false);
      setQuery('');
      setSuggestions([]);
    }
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    inputRef.current?.focus();
  };

  const handleSuggestionClick = (item: TMDBMovie | TMDBTVShow) => {
    const type = item.media_type === 'tv' ? 'tv' : 'films';
    router.push(`/${type}/${item.id}`);
    setIsOpen(false);
    setQuery('');
    setSuggestions([]);
  };

  return (
    <div ref={containerRef} className="relative flex items-center z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 320, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="absolute right-0 top-0"
          >
            <form
              onSubmit={handleSubmit}
              className="flex items-center overflow-hidden bg-neutral-900/95 backdrop-blur-md border border-white/10 rounded-t-2xl rounded-b-2xl shadow-2xl"
              style={{ borderRadius: suggestions.length > 0 ? '1rem 1rem 0 0' : '9999px' }}
            >
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search titles..."
                className="flex-1 min-w-0 bg-transparent border-none text-sm text-white placeholder-neutral-400 px-4 py-3 focus:outline-none focus:ring-0"
              />
              {isLoading ? (
                <div className="pr-4 text-neutral-400 animate-spin flex-shrink-0">
                  <Loader2 size={16} />
                </div>
              ) : query && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="pr-4 text-neutral-400 hover:text-white transition-colors flex-shrink-0 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </form>

            {suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 bg-neutral-900/95 backdrop-blur-md border-x border-b border-white/10 rounded-b-2xl overflow-hidden shadow-2xl">
                {suggestions.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleSuggestionClick(item)}
                    className="w-full flex items-center gap-3 p-3 hover:bg-white/5 transition-colors text-left border-t border-white/5 first:border-t-0"
                  >
                    <div className="relative w-8 h-12 flex-shrink-0 bg-neutral-800 rounded-sm overflow-hidden">
                      {item.poster_path ? (
                        <Image
                          src={`https://image.tmdb.org/t/p/w92${item.poster_path}`}
                          alt={(item as TMDBMovie).title || (item as TMDBTVShow).name}
                          fill
                          className="object-cover"
                          sizes="32px"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[8px] text-neutral-500">N/A</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {(item as TMDBMovie).title || (item as TMDBTVShow).name}
                      </p>
                      <p className="text-xs text-neutral-400 truncate">
                        {new Date((item as TMDBMovie).release_date || (item as TMDBTVShow).first_air_date || '').getFullYear() || 'N/A'} • {item.media_type === 'tv' ? 'Series' : 'Film'}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Search"
        className={`relative z-10 p-2 transition-colors ${isOpen ? 'text-accent' : 'hover:text-accent'}`}
      >
        <Search size={20} strokeWidth={1.5} />
      </button>
    </div>
  );
}
