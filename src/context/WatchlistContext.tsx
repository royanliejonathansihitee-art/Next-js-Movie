'use client';
import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Movie } from '@/types/movie';

interface WatchlistCtx {
  watchlist: Movie[];
  isInWatchlist: (id: number) => boolean;
  toggle: (movie: Movie) => void;
}
const Ctx = createContext<WatchlistCtx>({ watchlist: [], isInWatchlist: () => false, toggle: () => {} });

export function WatchlistProvider({ children }: { children: ReactNode }) {
  const [watchlist, setWatchlist] = useState<Movie[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try { const s = localStorage.getItem('cineverse-watchlist'); if (s) setWatchlist(JSON.parse(s)); } catch {}
    setMounted(true);
  }, []);
  useEffect(() => { if (mounted) localStorage.setItem('cineverse-watchlist', JSON.stringify(watchlist)); }, [watchlist, mounted]);

  const isInWatchlist = useCallback((id: number) => watchlist.some(m => m.id === id), [watchlist]);
  const toggle = useCallback((movie: Movie) => {
    setWatchlist(p => p.some(m => m.id === movie.id) ? p.filter(m => m.id !== movie.id) : [movie, ...p]);
  }, []);

  return <Ctx.Provider value={{ watchlist, isInWatchlist, toggle }}>{children}</Ctx.Provider>;
}
export const useWatchlist = () => useContext(Ctx);