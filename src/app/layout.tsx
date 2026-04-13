import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/context/ThemeContext';
import { WatchlistProvider } from '@/context/WatchlistContext';
import { ToastProvider } from '@/context/ToastContext';

export const metadata: Metadata = {
  title: 'CineVerse — Your Personal Movie Universe',
  description: 'Discover, explore and save your favourite movies. Powered by TMDB.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <WatchlistProvider>
            <ToastProvider>
              <div className="bg-mesh" />
              <div className="relative z-10">
                {children}
              </div>
            </ToastProvider>
          </WatchlistProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}