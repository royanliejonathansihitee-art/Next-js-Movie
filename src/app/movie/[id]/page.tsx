'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { MovieDetail, CastMember, Video, Movie } from '@/types/movie';
import { useWatchlist } from '@/context/WatchlistContext';
import { useToast } from '@/context/ToastContext';
import MovieCard from '@/components/MovieCard';       
import Navbar from '@/components/Navbar'; 

const API = process.env.NEXT_PUBLIC_TMDB_API_KEY;
const IMG = 'https://image.tmdb.org/t/p';

const fmt$ = (n: number) => !n ? 'N/A' : `$${(n / 1_000_000).toFixed(1)}M`;
const fmtT = (m: number) => !m ? 'N/A' : `${Math.floor(m / 60)}h ${m % 60}m`;

function RatingBar({ score }: { score: number }) {
  const [w, setW] = useState(0);
  const pct = (score / 10) * 100;
  const color = score >= 7.5 ? '#4ade80' : score >= 6 ? '#facc15' : '#f87171';
  useEffect(() => { const t = setTimeout(() => setW(pct), 400); return () => clearTimeout(t); }, [pct]);
  return (
    <div className="mb-8">
      <div className="flex items-end justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-body)' }}>Audience Score</span>
        <span className="font-black text-3xl" style={{ color, fontFamily: 'var(--font-display)' }}>
          {score.toFixed(1)}<span className="text-base font-normal" style={{ color: 'var(--text-muted)' }}>/10</span>
        </span>
      </div>
      <div className="rating-bar-track">
        <div className="rating-bar-fill" style={{ width: `${w}%`, background: `linear-gradient(to right, ${color}88, ${color})` }} />
      </div>
    </div>
  );
}

export default function DetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [movie, setMovie] = useState<MovieDetail | null>(null);
  const [cast, setCast] = useState<CastMember[]>([]);
  const [trailer, setTrailer] = useState<Video | null>(null);
  const [showTrailer, setShowTrailer] = useState(false);
  const [similar, setSimilar] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const { isInWatchlist, toggle } = useWatchlist();
  const { toast } = useToast();

  useEffect(() => {
    if (!id) return;
    window.scrollTo(0, 0);
    setLoading(true);
    const base = `https://api.themoviedb.org/3/movie/${id}`;
    Promise.all([
      fetch(`${base}?api_key=${API}&language=en-US`).then(r => r.json()),
      fetch(`${base}/credits?api_key=${API}`).then(r => r.json()),
      fetch(`${base}/videos?api_key=${API}`).then(r => r.json()),
      fetch(`${base}/similar?api_key=${API}&language=en-US`).then(r => r.json()),
    ]).then(([detail, credits, videos, sim]) => {
      setMovie(detail);
      setCast(credits.cast?.slice(0, 14) ?? []);
      const t = videos.results?.find((v: Video) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser') && v.official) ?? videos.results?.[0] ?? null;
      setTrailer(t);
      setSimilar(sim.results?.slice(0, 10) ?? []);
      setLoading(false);
    });
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin mx-auto mb-4" style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }} />
        <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-body)', fontSize: '0.875rem' }}>Loading...</p>
      </div>
    </div>
  );
  if (!movie) return null;

  const inList = isInWatchlist(movie.id);
  const handleBookmark = () => {
    toggle(movie as unknown as Movie);
    toast(movie.title, inList ? 'remove' : 'add');
  };

  return (
    <div className="min-h-screen">
      <Navbar showSearch={false} />

      {/* ── Backdrop ── */}
      <div className="relative h-[70vh] overflow-hidden">
        <img
          src={`${IMG}/original${movie.backdrop_path || movie.poster_path}`}
          alt={movie.title}
          className="w-full h-full object-cover object-top"
          style={{ opacity: 0.45 }}
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, var(--bg-base) 0%, var(--bg-base)/60 50%, transparent 100%)' }} />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, var(--bg-base) 0%, transparent 50%)' }} />

        {/* Hero content */}
        <div className="absolute bottom-10 left-6 md:left-16 max-w-2xl animate-fade-up">
          {movie.tagline && (
            <p className="mb-3 italic text-sm" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-body)' }}>"{movie.tagline}"</p>
          )}
          <h1 className="mb-4 leading-none tracking-tighter" style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 4rem)', fontWeight: 800, color: 'var(--text-primary)' }}>
            {movie.title}
          </h1>
          <div className="flex flex-wrap gap-2 mb-6">
            {movie.genres?.map(g => <span key={g.id} className="pill">{g.name}</span>)}
          </div>
          <div className="flex flex-wrap gap-3">
            {trailer && (
              <button onClick={() => setShowTrailer(true)} className="btn-accent flex items-center gap-2">
                ▶ Watch Trailer
              </button>
            )}
            <button
              onClick={handleBookmark}
              className="btn-glass flex items-center gap-2"
              style={{ borderColor: inList ? 'var(--accent)' : undefined }}
            >
              <span>{inList ? '✦' : '+'}</span>
              {inList ? 'Saved' : 'Watchlist'}
            </button>
            <button onClick={() => router.back()} className="btn-glass flex items-center gap-2">
              ← Back
            </button>
          </div>
        </div>
      </div>

      {/* ── Detail content ── */}
      <div className="px-6 md:px-16 pb-16 max-w-5xl">
        <RatingBar score={movie.vote_average} />

        {/* Overview */}
        <div className="glass-card rounded-2xl p-6 mb-6">
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-body)' }}>Synopsis</p>
          <p className="leading-relaxed" style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-body)', lineHeight: 1.8 }}>{movie.overview}</p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Year', value: movie.release_date?.slice(0, 4) ?? 'N/A' },
            { label: 'Runtime', value: fmtT(movie.runtime) },
            { label: 'Budget', value: fmt$(movie.budget) },
            { label: 'Revenue', value: fmt$(movie.revenue) },
          ].map(({ label, value }) => (
            <div key={label} className="glass-card rounded-2xl p-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-body)' }}>{label}</p>
              <p className="font-black text-xl" style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>{value}</p>
            </div>
          ))}
        </div>

        {/* Cast */}
        {cast.length > 0 && (
          <div className="mb-10">
            <p className="text-xs font-semibold uppercase tracking-widest mb-5" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-body)' }}>Cast</p>
            <div className="flex gap-4 overflow-x-auto pb-2">
              {cast.map(c => (
                <div key={c.id} className="flex-shrink-0 w-20 text-center group">
                  <div className="w-16 h-16 mx-auto rounded-2xl overflow-hidden mb-2 glass-card" style={{ padding: 0 }}>
                    {c.profile_path
                      ? <img src={`${IMG}/w185${c.profile_path}`} alt={c.name} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-xl" style={{ color: 'var(--text-muted)' }}>?</div>
                    }
                  </div>
                  <p className="text-xs font-semibold line-clamp-1" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>{c.name}</p>
                  <p className="text-xs line-clamp-1 mt-0.5" style={{ color: 'var(--text-muted)' }}>{c.character}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Similar */}
        {similar.length > 0 && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest mb-5" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-body)' }}>More Like This</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {similar.map((m, i) => <MovieCard key={m.id} movie={m} index={i} />)}
            </div>
          </div>
        )}
      </div>

      <footer className="text-center py-10 border-t" style={{ borderColor: 'var(--glass-border)', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
        © {new Date().getFullYear()} Roy Anlie · CineVerse · Powered by TMDB
      </footer>

      {/* ── Trailer Modal ── */}
      {showTrailer && trailer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in" style={{ background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(12px)' }} onClick={() => setShowTrailer(false)}>
          <div className="relative w-full max-w-4xl" onClick={e => e.stopPropagation()}>
            <button onClick={() => setShowTrailer(false)} className="glass btn-glass absolute -top-12 right-0 text-sm px-4 py-2">
              ✕ Close
            </button>
            <div className="aspect-video rounded-2xl overflow-hidden" style={{ border: '1px solid var(--glass-border)', boxShadow: '0 40px 80px rgba(0,0,0,0.6)' }}>
              <iframe
                src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1&rel=0`}
                title={trailer.name}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope"
                allowFullScreen
                className="w-full h-full"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}