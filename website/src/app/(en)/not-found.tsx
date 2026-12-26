import Link from 'next/link';
import { SITE_NAME } from '@/lib/site';

export default function NotFound() {
  return (
    <main className="site-container flex min-h-[70dvh] flex-col items-start justify-center py-20">
      <p className="eyebrow-label">404</p>
      <h1 className="mt-3" style={{ fontSize: 'var(--step-4)' }}>
        Page not found
      </h1>
      <p className="mt-3 text-base" style={{ color: 'var(--ink-2)' }}>
        The requested route does not exist on {SITE_NAME}.
      </p>
      <Link href="/" className="btn-primary mt-6">
        Return to overview
      </Link>
    </main>
  );
}
