'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Movie } from '@/types/movie';
import { useWatchlist } from '@/context/WatchlistContext';
import { useToast } from '@/context/ToastContext';

const IMG = 'https://image.tmdb.org/t/p';

export default function MovieCard({ movie, index = 0 }: { movie: Movie; index?: number }) {
  const [loaded, setLoaded] = useState(false);
  const { isInWatchlist, toggle } = useWatchlist();
  const { toast } = useToast();
  const inList = isInWatchlist(movie.id);
  const score = movie.vote_average;
  const scoreColor = score >= 7.5 ? '#4ade80' : score >= 6 ? '#facc15' : '#f87171';

  const handleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggle(movie);
    toast(movie.title, inList ? 'remove' : 'add');
  };

  return (
    <Link
      href={`/movie/${movie.id}`}
      className="group block animate-fade-up"
      style={{ animationDelay: `${index * 40}ms`, animationFillMode: 'both', opacity: 0 }}
    >
      <div className="relative aspect-[2/3] rounded-2xl overflow-hidden mb-3" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
        {/* Skeleton shimmer */}
        {!loaded && <div className="absolute inset-0 skeleton rounded-2xl" />}

        {/* Poster */}
        <img
          src={`${IMG}/w300${movie.poster_path}`}
          alt={movie.title}
          onLoad={() => setLoaded(true)}
          className={`w-full h-full object-cover transition-all duration-700 group-hover:scale-110 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Score chip */}
        <div className="absolute top-2.5 left-2.5 glass rounded-lg px-2 py-1 text-xs font-black" style={{ color: scoreColor, fontFamily: 'var(--font-display)' }}>
          ★ {score.toFixed(1)}
        </div>

        {/* Bookmark button */}
        <button
          onClick={handleBookmark}
          className={`absolute top-2.5 right-2.5 w-7 h-7 rounded-lg flex items-center justify-center text-sm transition-all duration-200 ${
            inList
              ? 'opacity-100 scale-100'
              : 'opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100'
          }`}
          style={{
            background: inList ? 'var(--accent)' : 'var(--glass-bg)',
            border: '1px solid var(--glass-border)',
            backdropFilter: 'blur(8px)',
            color: inList ? '#fff' : 'var(--text-secondary)',
          }}
        >
          {inList ? '✦' : '+'}
        </button>

        {/* Play button */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
          <div className="w-12 h-12 rounded-full flex items-center justify-center glass" style={{ border: '2px solid rgba(255,255,255,0.4)' }}>
            <span className="text-white text-base ml-0.5">▶</span>
          </div>
        </div>
      </div>

      {/* Info */}
      <p className="text-sm font-semibold line-clamp-1 transition-colors duration-200 group-hover:text-gradient" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
        {movie.title}
      </p>
      <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
        {movie.release_date?.slice(0, 4)}
      </p>
    </Link>
  );
}