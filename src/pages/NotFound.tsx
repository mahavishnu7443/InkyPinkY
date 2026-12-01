import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';

export function NotFound() {
  return (
    <>
      <SeoHead
        title="Page Not Found"
        description="The page you requested could not be found on InkyPinky."
        canonicalPath="/404"
      />

      <div className="mx-auto max-w-2xl px-4 sm:px-6 py-24 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D92B6B]">404</p>
        <h1 className="mt-3 font-editorial text-4xl sm:text-5xl font-semibold text-zinc-900">
          Page not found
        </h1>
        <p className="mt-4 text-base text-zinc-600">
          The page or story you are looking for may have moved, or the address might contain a typo.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-6 py-3 text-sm font-semibold text-white hover:bg-[#D92B6B] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Return Home
          </Link>
          <Link
            to="/articles"
            className="inline-flex items-center rounded-full border border-[#E7E2DA] bg-white px-6 py-3 text-sm font-semibold text-zinc-800 hover:border-zinc-900 transition-colors"
          >
            Browse Articles
          </Link>
        </div>
      </div>
    </>
  );
}
