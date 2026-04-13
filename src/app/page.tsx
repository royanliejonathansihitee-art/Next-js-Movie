'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { Movie } from '@/types/movie';
import MovieCard from '@/components/MovieCard';
import Navbar from '@/components/Navbar';

const API = process.env.NEXT_PUBLIC_TMDB_API_KEY;
const IMG = 'https://image.tmdb.org/t/p';

const GENRE_MAP: Record<number, string> = {
  28:'Action', 12:'Adventure', 16:'Animation', 35:'Comedy', 80:'Crime',
  18:'Drama', 14:'Fantasy', 27:'Horror', 10749:'Romance', 878:'Sci-Fi', 53:'Thriller',
};

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function CardSkeleton() {
  return (
    <div className="flex-shrink-0 w-[120px] md:w-[150px]">
      <div className="aspect-[2/3] rounded-2xl skeleton mb-3" />
      <div className="h-3 skeleton rounded-lg w-3/4 mb-2" />
      <div className="h-3 skeleton rounded-lg w-1/2" />
    </div>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
function Hero({ movies }: { movies: Movie[] }) {
  const [idx, setIdx] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!movies.length) return;
    const t = setInterval(() => {
      setVisible(false);
      setTimeout(() => { setIdx(i => (i + 1) % Math.min(movies.length, 6)); setVisible(true); }, 500);
    }, 8000);
    return () => clearInterval(t);
  }, [movies]);

  const hero = movies[idx];
  if (!hero) return <div className="h-[70vh] md:h-[90vh]" />;

  return (
    <section className="relative h-[70vh] md:h-[90vh] overflow-hidden w-full">
      {/* Backdrop */}
      <div className="absolute inset-0">
        <img
          src={`${IMG}/original${hero.backdrop_path || hero.poster_path}`}
          alt={hero.title}
          className="w-full h-full object-cover object-center transition-opacity duration-700"
          style={{ opacity: visible ? 0.55 : 0 }}
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, var(--bg-base) 0%, rgba(8,12,20,0.5) 60%, transparent 100%)' }} />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, var(--bg-base) 0%, transparent 50%)' }} />
      </div>

      {/* Content */}
      <div
        className="relative h-full flex flex-col justify-end pb-16 md:pb-24 px-5 md:px-16 max-w-xl transition-all duration-500"
        style={{ opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(12px)' }}
      >
        <div className="flex gap-2 flex-wrap mb-4">
          {(hero.genre_ids ?? []).slice(0, 3).map(id => GENRE_MAP[id] && (
            <span key={id} className="pill">{GENRE_MAP[id]}</span>
          ))}
        </div>

        <h1 className="mb-3 leading-none tracking-tighter" style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(2rem, 8vw, 5rem)',
          fontWeight: 800,
          color: 'var(--text-primary)',
        }}>
          {hero.title}
        </h1>

        <div className="flex items-center gap-3 mb-3 text-sm" style={{ color: 'var(--text-secondary)' }}>
          <span className="font-bold" style={{ color: '#facc15' }}>★ {hero.vote_average.toFixed(1)}</span>
          <span style={{ color: 'var(--text-muted)' }}>·</span>
          <span>{hero.release_date?.slice(0, 4)}</span>
        </div>

        <p className="hidden sm:block mb-6 leading-relaxed line-clamp-2 max-w-lg" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          {hero.overview}
        </p>

        <div className="flex gap-2 flex-wrap mt-2">
          <Link href={`/movie/${hero.id}`} className="btn-accent flex items-center gap-2 text-sm">
            <span>▶</span> Watch Now
          </Link>
          <Link href={`/movie/${hero.id}`} className="btn-glass flex items-center gap-2 text-sm">
            <span style={{ opacity: 0.6 }}>ⓘ</span> Details
          </Link>
        </div>
      </div>

      {/* Dots */}
      <div className="absolute bottom-5 md:bottom-8 left-5 md:left-16 flex gap-2">
        {movies.slice(0, 6).map((_, i) => (
          <button
            key={i}
            onClick={() => { setVisible(false); setTimeout(() => { setIdx(i); setVisible(true); }, 300); }}
            className="h-0.5 rounded-full transition-all duration-300"
            style={{ width: i === idx ? '28px' : '10px', background: i === idx ? 'var(--accent)' : 'var(--glass-border)' }}
          />
        ))}
      </div>
    </section>
  );
}

// ─── Movie Row ────────────────────────────────────────────────────────────────
function MovieRow({ title, endpoint, icon }: { title: string; endpoint: string; icon: string }) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const rowRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const fetchPage = useCallback(async (p: number) => {
    const r = await fetch(`https://api.themoviedb.org/3/movie/${endpoint}?api_key=${API}&language=en-US&page=${p}`);
    const d = await r.json();
    return { results: d.results as Movie[], total: d.total_pages as number };
  }, [endpoint]);

  useEffect(() => {
    fetchPage(1).then(({ results, total }) => {
      setMovies(results);
      setHasMore(total > 1);
      setLoading(false);
    });
  }, [fetchPage]);

  useEffect(() => {
    if (!sentinelRef.current || !hasMore || loadingMore) return;
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        setLoadingMore(true);
        const next = page + 1;
        fetchPage(next).then(({ results, total }) => {
          setMovies(p => [...p, ...results]);
          setPage(next);
          setHasMore(next < total && next < 8);
          setLoadingMore(false);
        });
      }
    }, { root: rowRef.current, rootMargin: '0px 300px 0px 0px' });
    obs.observe(sentinelRef.current);
    return () => obs.disconnect();
  }, [fetchPage, hasMore, loadingMore, page]);

  const scroll = (dir: 'l' | 'r') => rowRef.current?.scrollBy({ left: dir === 'r' ? 480 : -480, behavior: 'smooth' });

  return (
    <section className="mb-10 w-full">
      <div className="flex items-center justify-between mb-4 px-5 md:px-12">
        <h2 className="flex items-center gap-2" style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          <span>{icon}</span> {title}
        </h2>
        <div className="flex gap-1.5">
          {['‹', '›'].map((ch, i) => (
            <button
              key={ch}
              onClick={() => scroll(i === 0 ? 'l' : 'r')}
              className="glass w-7 h-7 rounded-lg flex items-center justify-center text-sm transition-all hover:scale-105"
              style={{ color: 'var(--text-secondary)' }}
            >
              {ch}
            </button>
          ))}
        </div>
      </div>

      {/* Row scroll — padding kiri-kanan sama dengan header agar card tidak terpotong */}
      <div
        ref={rowRef}
        className="flex gap-3 overflow-x-auto pb-3"
        style={{ paddingLeft: '20px', paddingRight: '20px', scrollbarWidth: 'none' }}
      >
        {loading
          ? Array.from({ length: 10 }).map((_, i) => <CardSkeleton key={i} />)
          : movies.map((m, i) => (
              <div key={m.id} className="flex-shrink-0 w-[120px] md:w-[150px]">
                <MovieCard movie={m} index={i % 20} />
              </div>
            ))
        }
        {!loading && hasMore && <div ref={sentinelRef} className="flex-shrink-0 w-2" />}
        {loadingMore && Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={`lm${i}`} />)}
      </div>
    </section>
  );
}

// ─── Search Results ───────────────────────────────────────────────────────────
function SearchResults({ query }: { query: string }) {
  const [results, setResults] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query) return;
    setLoading(true);
    fetch(`https://api.themoviedb.org/3/search/movie?api_key=${API}&query=${encodeURIComponent(query)}&language=en-US`)
      .then(r => r.json()).then(d => { setResults(d.results ?? []); setLoading(false); });
  }, [query]);

  return (
    <div className="px-5 md:px-12 pt-24 pb-16">
      <h2 className="mb-6" style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-primary)' }}>
        Results for <span className="text-gradient">"{query}"</span>
        <span className="ml-2 text-sm font-normal" style={{ color: 'var(--text-muted)' }}>{results.length} found</span>
      </h2>
      {loading ? (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3 md:gap-5">
          {Array.from({ length: 14 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : results.length === 0 ? (
        <div className="text-center py-32" style={{ color: 'var(--text-muted)' }}>
          <p className="text-5xl mb-4">◇</p>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem' }}>Nothing found</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3 md:gap-5">
          {results.map((m, i) => <MovieCard key={m.id} movie={m} index={i} />)}
        </div>
      )}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function Home() {
  const [search, setSearch] = useState('');
  const [heroMovies, setHeroMovies] = useState<Movie[]>([]);

  useEffect(() => {
    fetch(`https://api.themoviedb.org/3/movie/popular?api_key=${API}&language=en-US&page=1`)
      .then(r => r.json()).then(d => setHeroMovies(d.results ?? []));
  }, []);

  return (
    <main className="min-h-screen w-full overflow-x-hidden">
      <Navbar search={search} onSearch={setSearch} />
      {search ? (
        <SearchResults query={search} />
      ) : (
        <>
          <Hero movies={heroMovies} />
          <div className="pt-4 w-full">
            <MovieRow title="Popular Now"   endpoint="popular"     icon="✦" />
            <MovieRow title="Top Rated"     endpoint="top_rated"   icon="◆" />
            <MovieRow title="Now Playing"   endpoint="now_playing" icon="▶" />
            <MovieRow title="Coming Soon"   endpoint="upcoming"    icon="◇" />
          </div>
        </>
      )}
      <footer className="text-center py-10 border-t" style={{ borderColor: 'var(--glass-border)', color: 'var(--text-muted)', fontFamily: 'var(--font-body)', fontSize: '0.8rem' }}>
        © {new Date().getFullYear()} Roy Anlie · CineVerse · Powered by TMDB
      </footer>
    </main>
  );
}