'use client';
import Link from 'next/link';
import { useWatchlist } from '@/context/WatchlistContext';
import MovieCard from '@/components/MovieCard';
import Navbar from '@/components/Navbar';

export default function WatchlistPage() {
  const { watchlist } = useWatchlist();

  return (
    <div className="min-h-screen">
      <Navbar showSearch={false} />
      <div className="px-6 md:px-12 pt-28 pb-16">
        <div className="flex items-baseline gap-4 mb-10">
          <h1 className="tracking-tighter" style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 800, color: 'var(--text-primary)' }}>
            My <span className="text-gradient">Watchlist</span>
          </h1>
          {watchlist.length > 0 && (
            <span className="pill" style={{ color: 'var(--accent)', borderColor: 'var(--accent)', fontFamily: 'var(--font-display)' }}>
              {watchlist.length} {watchlist.length === 1 ? 'title' : 'titles'}
            </span>
          )}
        </div>

        {watchlist.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="glass-card w-24 h-24 rounded-3xl flex items-center justify-center text-4xl mb-8 mx-auto">
              ◇
            </div>
            <h2 className="mb-2" style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Nothing saved yet
            </h2>
            <p className="mb-8" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-body)', maxWidth: '320px' }}>
              Browse movies and click <strong>+</strong> on any poster to add it here
            </p>
            <Link href="/" className="btn-accent">
              Explore Movies
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5">
            {watchlist.map((m, i) => <MovieCard key={m.id} movie={m} index={i} />)}
          </div>
        )}
      </div>
      <footer className="text-center py-10 border-t" style={{ borderColor: 'var(--glass-border)', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
        © {new Date().getFullYear()} Roy Anlie · CineVerse · Powered by TMDB
      </footer>
    </div>
  );
}