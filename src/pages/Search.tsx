import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArticleGrid } from '../components/ArticleGrid';
import { Breadcrumb } from '../components/Breadcrumb';
import { EmptyState } from '../components/EmptyState';
import { ErrorMessage } from '../components/ErrorMessage';
import { ArticleGridSkeleton } from '../components/LoadingSkeleton';
import { Pagination } from '../components/Pagination';
import { SearchBar } from '../components/SearchBar';
import { SeoHead } from '../components/SeoHead';
import { SITE_CONFIG } from '../config/siteConfig';
import { useDemoMode } from '../context/DemoModeContext';
import { searchPosts } from '../services/bloggerApi';
import type { Article } from '../types/blogger';

export function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { refreshTick, isDemoMode } = useDemoMode();

  const activeQuery = (searchParams.get('q') || '').trim();
  const activePage = Math.max(1, Number(searchParams.get('page')) || 1);

  const [input, setInput] = useState(activeQuery);
  const [articles, setArticles] = useState<Article[]>([]);
  const [totalMatching, setTotalMatching] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    setInput(activeQuery);
  }, [activeQuery]);

  useEffect(() => {
    if (!activeQuery) {
      setArticles([]);
      setTotalMatching(0);
      setHasMore(false);
      setLoading(false);
      setError(null);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    searchPosts(activeQuery, { pageSize: SITE_CONFIG.postsPerPage, page: activePage })
      .then((res) => {
        if (!active) return;
        setArticles(res.articles);
        setTotalMatching(res.totalMatching);
        setHasMore(res.hasMore);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err : new Error('Search request failed.'));
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeQuery, activePage, refreshTick, isDemoMode]);

  const submitQuery = (q: string) => {
    if (!q) {
      setSearchParams({});
      return;
    }
    setSearchParams({ q });
  };

  return (
    <>
      <SeoHead
        title={activeQuery ? `Search: ${activeQuery}` : 'Search Articles'}
        description="Search published InkyPinky stories by headline, topic, or article content."
        canonicalPath="/search"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Search' }]} />

        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D92B6B]">
            Archive Search
          </p>
          <h1 className="mt-2 font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-900">
            Search InkyPinky
          </h1>
          <p className="mt-2 text-sm sm:text-base text-zinc-600">
            Search headlines and full article text directly via Google Blogger.
          </p>

          <SearchBar
            value={input}
            onChange={setInput}
            onSubmit={submitQuery}
            onClear={() => setSearchParams({})}
            autoFocus
            className="mt-6"
          />
        </div>

        <div className="mt-10">
          {!activeQuery && (
            <EmptyState
              title="Enter a keyword to begin"
              description="Try searching for technology, science, reading, Kyoto, or any subject published on InkyPinky."
              action={
                <Link
                  to="/articles"
                  className="inline-flex items-center rounded-full border border-[#E7E2DA] bg-white px-5 py-2.5 text-sm font-medium text-zinc-800 hover:border-zinc-900 transition-colors"
                >
                  Browse Latest Articles
                </Link>
              }
            />
          )}

          {activeQuery && loading && <ArticleGridSkeleton count={6} />}

          {activeQuery && !loading && error && (
            <ErrorMessage error={error} onRetry={() => submitQuery(activeQuery)} />
          )}

          {activeQuery && !loading && !error && articles.length === 0 && (
            <EmptyState
              title={`No results for "${activeQuery}"`}
              description="No published articles matched your search query. Try broader terms or browse our categories."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setInput('');
                    setSearchParams({});
                  }}
                  className="rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-[#D92B6B] transition-colors cursor-pointer"
                >
                  Clear Search
                </button>
              }
            />
          )}

          {activeQuery && !loading && !error && articles.length > 0 && (
            <>
              <p className="mb-6 text-sm text-zinc-600">
                Showing <strong>{articles.length}</strong> of <strong>{totalMatching}</strong>{' '}
                {totalMatching === 1 ? 'result' : 'results'} for{' '}
                <span className="font-medium text-zinc-900">&ldquo;{activeQuery}&rdquo;</span>
              </p>

              <ArticleGrid articles={articles} columns={3} />

              <Pagination
                currentPage={activePage}
                hasPrevious={activePage > 1}
                hasNext={hasMore}
                onPrevious={() => {
                  setSearchParams({ q: activeQuery, page: String(activePage - 1) });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onNext={() => {
                  setSearchParams({ q: activeQuery, page: String(activePage + 1) });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                loading={loading}
              />
            </>
          )}
        </div>
      </div>
    </>
  );
}
