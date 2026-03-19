import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Link from 'next/link';

const inter = Inter({ subsets: ['latin'], display: 'swap' });

export const metadata: Metadata = {
  title: 'ONYX Fight Week Protocol',
  description: 'Clinical-grade fight week hydration, nutrition, and post-weigh-in refuel protocol system.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <style>{`
          .nav-link {
            padding: 0.35rem 0.85rem;
            border-radius: 0.5rem;
            font-size: 0.72rem;
            font-weight: 700;
            letter-spacing: 0.06em;
            text-transform: uppercase;
            color: rgba(255,255,255,0.5);
            text-decoration: none;
            transition: all 0.2s;
          }
          .nav-link:hover {
            color: #C9A84C;
            background: rgba(201,168,76,0.08);
          }
        `}</style>
      </head>
      <body className={inter.className} suppressHydrationWarning>
        <nav style={{
          position: 'sticky', top: 0, zIndex: 50,
          background: 'rgba(10,10,10,0.90)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          padding: '0 1.5rem',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          height: '56px',
        }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
            <span style={{ fontSize: '1.1rem', fontWeight: 900, letterSpacing: '0.15em', color: '#C9A84C' }}>ONYX</span>
            <span style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.12em', color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase' }}>Fight Protocol</span>
          </Link>
          <div style={{ display: 'flex', gap: '0.25rem' }}>
            <Link href="/" className="nav-link">Setup</Link>
            <Link href="/fight-week" className="nav-link">Fight Week</Link>
            <Link href="/refuel" className="nav-link">Refuel</Link>
          </div>
        </nav>
        <main style={{ position: 'relative', zIndex: 1 }}>
          {children}
        </main>
      </body>
    </html>
  );
}
