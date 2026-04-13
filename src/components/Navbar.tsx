'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useTheme } from '@/context/ThemeContext';
import { useWatchlist } from '@/context/WatchlistContext';

interface NavbarProps {
  search?: string;
  onSearch?: (q: string) => void;
  showSearch?: boolean;
}

export default function Navbar({ search = '', onSearch, showSearch = true }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const { watchlist } = useWatchlist();

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', h);
    return () => window.removeEventListener('scroll', h);
  }, []);

  useEffect(() => {
    const h = () => { if (window.innerWidth >= 768) setMobileOpen(false); };
    window.addEventListener('resize', h);
    return () => window.removeEventListener('resize', h);
  }, []);

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
      style={{
        padding: scrolled ? '10px 0' : '14px 0',
        background: scrolled || mobileOpen ? 'var(--glass-bg)' : 'transparent',
        borderBottom: scrolled || mobileOpen ? '1px solid var(--glass-border)' : '1px solid transparent',
        backdropFilter: scrolled || mobileOpen ? 'blur(24px) saturate(180%)' : 'none',
        WebkitBackdropFilter: scrolled || mobileOpen ? 'blur(24px) saturate(180%)' : 'none',
      }}
    >
      <div className="max-w-screen-xl mx-auto px-5 md:px-10 flex items-center justify-between">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group flex-shrink-0" onClick={() => setMobileOpen(false)}>
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-black text-base"
            style={{
              background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
              boxShadow: '0 4px 14px var(--accent-glow)',
            }}
          >
            C
          </div>
          <span
            className="text-xl font-black tracking-tight"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}
          >
            Cine<span className="text-gradient">Verse</span>
          </span>
        </Link>

        {/* Desktop Nav links */}
        <div className="hidden md:flex items-center gap-0.5">
          {[{ label: 'Home', href: '/' }, { label: 'Watchlist', href: '/watchlist' }].map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              className="px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center gap-2"
              style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-body)' }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)';
                (e.currentTarget as HTMLElement).style.background = 'var(--glass-bg)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)';
                (e.currentTarget as HTMLElement).style.background = 'transparent';
              }}
            >
              {label}
              {label === 'Watchlist' && watchlist.length > 0 && (
                <span
                  className="w-5 h-5 rounded-full text-white flex items-center justify-center font-black"
                  style={{ background: 'var(--accent)', fontSize: '10px' }}
                >
                  {watchlist.length > 9 ? '9+' : watchlist.length}
                </span>
              )}
            </Link>
          ))}
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-2">

          {/* Search desktop */}
          {showSearch && onSearch && (
            <div className="hidden md:flex items-center gap-2">
              {searchOpen && (
                <input
                  autoFocus
                  type="text"
                  value={search}
                  onChange={e => onSearch(e.target.value)}
                  placeholder="Search movies..."
                  className="glass rounded-xl px-4 py-2 text-sm outline-none w-52 animate-slide-right"
                  style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-body)' }}
                  onBlur={() => { if (!search) setSearchOpen(false); }}
                />
              )}
              <button
                onClick={() => {
                  if (searchOpen && search) { onSearch(''); setSearchOpen(false); }
                  else setSearchOpen(s => !s);
                }}
                className="glass w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-105 text-lg"
                style={{ color: 'var(--text-secondary)' }}
              >
                {searchOpen && search ? '✕' : '⌕'}
              </button>
            </div>
          )}

          {/* Theme toggle */}
          <button
            onClick={toggle}
            className="glass w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-105"
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            style={{ color: 'var(--text-secondary)', fontSize: '15px' }}
          >
            {theme === 'dark' ? '○' : '●'}
          </button>

          {/* Hamburger mobile */}
          <button
            className="md:hidden glass w-9 h-9 rounded-xl flex flex-col items-center justify-center gap-1.5 transition-all"
            onClick={() => setMobileOpen(o => !o)}
            aria-label="Menu"
          >
            <span className="block w-4 h-0.5 rounded-full transition-all duration-300" style={{ background: 'var(--text-secondary)', transform: mobileOpen ? 'translateY(6px) rotate(45deg)' : 'none' }} />
            <span className="block w-4 h-0.5 rounded-full transition-all duration-300" style={{ background: 'var(--text-secondary)', opacity: mobileOpen ? 0 : 1 }} />
            <span className="block w-4 h-0.5 rounded-full transition-all duration-300" style={{ background: 'var(--text-secondary)', transform: mobileOpen ? 'translateY(-6px) rotate(-45deg)' : 'none' }} />
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className="md:hidden overflow-hidden transition-all duration-300"
        style={{ maxHeight: mobileOpen ? '400px' : '0px' }}
      >
        <div className="px-5 pb-5 pt-3 flex flex-col gap-2">

          {showSearch && onSearch && (
            <input
              type="text"
              value={search}
              onChange={e => onSearch(e.target.value)}
              placeholder="Search movies..."
              className="glass rounded-xl px-4 py-3 text-sm outline-none w-full"
              style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-body)' }}
            />
          )}

          {[{ label: 'Home', href: '/' }, { label: 'Watchlist', href: '/watchlist' }].map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200"
              style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-body)', background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}
            >
              <span>{label}</span>
              {label === 'Watchlist' && watchlist.length > 0 && (
                <span className="w-5 h-5 rounded-full text-white flex items-center justify-center font-black" style={{ background: 'var(--accent)', fontSize: '10px' }}>
                  {watchlist.length > 9 ? '9+' : watchlist.length}
                </span>
              )}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}