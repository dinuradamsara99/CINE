'use client';

import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { Loader2, AlertCircle } from 'lucide-react';

interface VideoPlayerProps {
  rawUrl: string;
  className?: string;
}

interface ExtractResponse {
  status: string;
  direct_link: string;
  headers: {
    Referer?: string;
    'User-Agent'?: string;
    [key: string]: string | undefined;
  };
  format: string;
}

export default function VideoPlayer({ rawUrl, className = '' }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;

    const fetchAndPlay = async () => {
      if (!rawUrl) {
        setError('No video URL provided');
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        // 1. Call the Python API to extract the direct link and headers
        // Note: This request happens from the client's browser.
        const response = await fetch('https://cinemanest-cinema-nest-api.hf.space/extract', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ url: rawUrl }),
        });

        if (!response.ok) {
          throw new Error('Failed to extract video link');
        }

        const data: ExtractResponse = await response.json();

        if (data.status !== 'success') {
          throw new Error('Failed to extract video link');
        }

        const { direct_link, headers } = data;

        if (!isMounted) return;

        // 2. Initialize HLS.js
        if (Hls.isSupported()) {
          if (hlsRef.current) {
            hlsRef.current.destroy();
          }

          const hls = new Hls({
            // 3. CRITICAL: Inject headers into HLS requests
            xhrSetup: (xhr, url) => {
              // Only inject headers for the video segments/manifests
              // You might want to check if the url matches the direct_link domain
              if (headers) {
                Object.entries(headers).forEach(([key, value]) => {
                  if (value) {
                    // Note: Setting 'User-Agent' and 'Referer' might be blocked by the browser
                    // due to security restrictions (Refused to set unsafe header).
                    // This usually requires a proxy or browser extension if strict.
                    // However, we will attempt to set them as requested.
                    try {
                      xhr.setRequestHeader(key, value);
                    } catch (e) {
                      console.warn(`Could not set header ${key}:`, e);
                    }
                  }
                });
              }
            },
            // Optimize for smoother playback
            enableWorker: true,
            lowLatencyMode: true,
          });

          hlsRef.current = hls;

          if (videoRef.current) {
            hls.loadSource(direct_link);
            hls.attachMedia(videoRef.current);

            hls.on(Hls.Events.MANIFEST_PARSED, () => {
              setIsLoading(false);
              // Auto-play is often blocked by browsers unless muted
              // videoRef.current?.play().catch(() => console.log('Autoplay blocked'));
            });

            hls.on(Hls.Events.ERROR, (event, data) => {
              if (data.fatal) {
                switch (data.type) {
                  case Hls.ErrorTypes.NETWORK_ERROR:
                    console.error('HLS Network Error:', data);
                    hls.startLoad();
                    break;
                  case Hls.ErrorTypes.MEDIA_ERROR:
                    console.error('HLS Media Error:', data);
                    hls.recoverMediaError();
                    break;
                  default:
                    console.error('HLS Fatal Error:', data);
                    hls.destroy();
                    setError('Playback error occurred');
                    break;
                }
              }
            });
          }
        } else if (videoRef.current?.canPlayType('application/vnd.apple.mpegurl')) {
          // Fallback for Safari (native HLS support)
          // Note: Safari does not support injecting custom headers via standard HTML5 video
          // for native HLS playback. This is a known limitation.
          videoRef.current.src = direct_link;
          videoRef.current.addEventListener('loadedmetadata', () => {
            setIsLoading(false);
          });
          videoRef.current.addEventListener('error', () => {
             setError('Native playback error');
             setIsLoading(false);
          });
        } else {
          setError('HLS is not supported in this browser');
          setIsLoading(false);
        }

      } catch (err) {
        console.error('Video fetch error:', err);
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Failed to load video');
          setIsLoading(false);
        }
      }
    };

    fetchAndPlay();

    return () => {
      isMounted = false;
      if (hlsRef.current) {
        hlsRef.current.destroy();
      }
    };
  }, [rawUrl]);

  return (
    <div className={`relative w-full aspect-video bg-black rounded-lg overflow-hidden shadow-xl ${className}`}>
      {/* Video Element */}
      <video
        ref={videoRef}
        className="w-full h-full object-contain"
        controls
        playsInline
        poster="/placeholder-poster.jpg" // Optional: Add a poster prop
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-10">
          <Loader2 className="w-10 h-10 text-white animate-spin mb-4" />
          <p className="text-white text-sm font-medium tracking-wide">Loading Stream...</p>
        </div>
      )}

      {/* Error Overlay */}
      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-900 z-20 px-6 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
          <h3 className="text-white text-lg font-bold mb-2">Playback Error</h3>
          <p className="text-neutral-400 text-sm max-w-md">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-6 px-6 py-2 bg-white text-black text-sm font-bold rounded-full hover:bg-neutral-200 transition-colors"
          >
            Retry
          </button>
        </div>
      )}
    </div>
  );
}
