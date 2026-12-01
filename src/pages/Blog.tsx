import { useEffect, useState } from 'react';
import { FilterX } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { ArticleGrid } from '../components/ArticleGrid';
import { Breadcrumb } from '../components/Breadcrumb';
import { EmptyState } from '../components/EmptyState';
import { ErrorMessage } from '../components/ErrorMessage';
import { ArticleGridSkeleton } from '../components/LoadingSkeleton';
import { Pagination } from '../components/Pagination';
import { SearchBar } from '../components/SearchBar';
import { SeoHead } from '../components/SeoHead';
import { EDITORIAL_CATEGORIES, resolveLabelFromSlug, SITE_CONFIG } from '../config/siteConfig';
import { useDemoMode } from '../context/DemoModeContext';
import { getPosts, searchPosts } from '../services/bloggerApi';
import type { Article } from '../types/blogger';

export function Blog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { refreshTick, isDemoMode } = useDemoMode();

  const activeCategorySlug = searchParams.get('category') || '';
  const activeQuery = searchParams.get('q') || '';
  const activePage = Math.max(1, Number(searchParams.get('page')) || 1);

  const [queryInput, setQueryInput] = useState(activeQuery);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [nextPageToken, setNextPageToken] = useState<string | undefined>(undefined);
  const [hasNextPage, setHasNextPage] = useState(false);

  // Maintain pageToken history per filter combination so pagination works cleanly forward & back
  const [tokenStack, setTokenStack] = useState<Array<string | undefined>>([undefined]);

  useEffect(() => {
    setQueryInput(activeQuery);
  }, [activeQuery]);

  // Reset pagination token stack when filter criteria change
  useEffect(() => {
    setTokenStack([undefined]);
  }, [activeCategorySlug, activeQuery, isDemoMode, refreshTick]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const run = async () => {
      if (activeQuery.trim()) {
        const result = await searchPosts(activeQuery, {
          pageSize: SITE_CONFIG.postsPerPage,
          page: activePage,
        });
        const filtered = activeCategorySlug
          ? result.articles.filter((article) =>
              article.categories.some((c) => c.slug === activeCategorySlug)
            )
          : result.articles;

        if (!active) return;
        setArticles(filtered);
        setNextPageToken(undefined);
        setHasNextPage(result.hasMore);
        setLoading(false);
        return;
      }

      const tokenForPage = tokenStack[activePage - 1];
      const label = activeCategorySlug ? resolveLabelFromSlug(activeCategorySlug) : undefined;
      const result = await getPosts({
        maxResults: SITE_CONFIG.postsPerPage,
        pageToken: tokenForPage,
        label,
        orderBy: 'published',
      });

      if (!active) return;
      setArticles(result.articles);
      setNextPageToken(result.nextPageToken);
      setHasNextPage(Boolean(result.nextPageToken));
      setLoading(false);
    };

    run().catch((err: unknown) => {
      if (!active) return;
      setError(err instanceof Error ? err : new Error('Unable to load articles.'));
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [activeCategorySlug, activeQuery, activePage, tokenStack, isDemoMode, refreshTick]);

  const updateFilters = (updates: { category?: string; q?: string; page?: number }) => {
    const next = new URLSearchParams(searchParams);

    if (updates.category !== undefined) {
      if (updates.category) next.set('category', updates.category);
      else next.delete('category');
    }
    if (updates.q !== undefined) {
      if (updates.q) next.set('q', updates.q);
      else next.delete('q');
    }
    if (updates.page && updates.page > 1) {
      next.set('page', String(updates.page));
    } else {
      next.delete('page');
    }

    setSearchParams(next);
  };

  const handleNextPage = () => {
    if (!activeQuery && nextPageToken) {
      setTokenStack((prev) => {
        const copy = [...prev];
        copy[activePage] = nextPageToken;
        return copy;
      });
    }
    updateFilters({ page: activePage + 1 });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePreviousPage = () => {
    if (activePage <= 1) return;
    updateFilters({ page: activePage - 1 });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearAllFilters = () => {
    setQueryInput('');
    setSearchParams({});
  };

  const activeCategoryName = activeCategorySlug
    ? resolveLabelFromSlug(activeCategorySlug)
    : 'All Stories';

  return (
    <>
      <SeoHead
        title="Latest Articles"
        description="Browse published essays, explainers, and stories from InkyPinky across technology, science, education, lifestyle, business, and travel."
        canonicalPath="/articles"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Latest Articles' }]} />

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E7E2DA] pb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D92B6B]">
              Editorial Archive
            </p>
            <h1 className="mt-2 font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-900">
              {activeCategorySlug ? `${activeCategoryName} Articles` : 'Latest Articles'}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-zinc-600">
              Newest-first dispatches retrieved directly from our Google Blogger publication.
            </p>
          </div>

          <SearchBar
            value={queryInput}
            onChange={setQueryInput}
            onSubmit={(q) => updateFilters({ q, page: 1 })}
            onClear={() => updateFilters({ q: '', page: 1 })}
            className="w-full lg:w-[400px]"
          />
        </div>

        {/* Category Filter Pills */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => updateFilters({ category: '', page: 1 })}
            className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              !activeCategorySlug
                ? 'bg-zinc-900 text-white'
                : 'border border-[#E7E2DA] bg-white text-zinc-700 hover:border-zinc-400'
            }`}
          >
            All Categories
          </button>

          {EDITORIAL_CATEGORIES.map((category) => {
            const isSelected = activeCategorySlug === category.slug;
            return (
              <button
                key={category.slug}
                type="button"
                onClick={() =>
                  updateFilters({ category: isSelected ? '' : category.slug, page: 1 })
                }
                className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#D92B6B] text-white'
                    : 'border border-[#E7E2DA] bg-white text-zinc-700 hover:border-[#D92B6B]/40 hover:text-[#D92B6B]'
                }`}
              >
                {category.name}
              </button>
            );
          })}

          {(activeCategorySlug || activeQuery) && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#BE185D] hover:bg-[#FDF2F6] transition-colors cursor-pointer"
            >
              <FilterX className="h-3.5 w-3.5" />
              Clear filters
            </button>
          )}
        </div>

        {/* Listing Area */}
        <div className="mt-10">
          {loading && <ArticleGridSkeleton count={6} />}

          {!loading && error && (
            <ErrorMessage error={error} onRetry={() => updateFilters({ page: activePage })} />
          )}

          {!loading && !error && articles.length === 0 && (
            <EmptyState
              title="No matching articles found"
              description={
                activeQuery || activeCategorySlug
                  ? 'Try adjusting your search keywords or clearing the active category filter.'
                  : 'No articles have been published in Google Blogger yet.'
              }
              action={
                (activeCategorySlug || activeQuery) && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-[#D92B6B] transition-colors cursor-pointer"
                  >
                    Reset Filters
                  </button>
                )
              }
            />
          )}

          {!loading && !error && articles.length > 0 && (
            <>
              <ArticleGrid articles={articles} columns={3} />
              <Pagination
                currentPage={activePage}
                hasPrevious={activePage > 1}
                hasNext={hasNextPage}
                onPrevious={handlePreviousPage}
                onNext={handleNextPage}
                loading={loading}
              />
            </>
          )}
        </div>
      </div>
    </>
  );
}
