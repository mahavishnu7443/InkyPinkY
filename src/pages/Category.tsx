import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Calendar, Clock } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ArticleGrid } from '../components/ArticleGrid';
import { Breadcrumb } from '../components/Breadcrumb';
import { EmptyState } from '../components/EmptyState';
import { ErrorMessage } from '../components/ErrorMessage';
import { ArticleGridSkeleton } from '../components/LoadingSkeleton';
import { Pagination } from '../components/Pagination';
import { SearchBar } from '../components/SearchBar';
import { SeoHead } from '../components/SeoHead';
import {
  getCategoryDefinitionBySlug,
  resolveLabelFromSlug,
  SITE_CONFIG,
} from '../config/siteConfig';
import { useDemoMode } from '../context/DemoModeContext';
import { getPostsByLabel } from '../services/bloggerApi';
import type { Article } from '../types/blogger';

export function Category() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { refreshTick, isDemoMode } = useDemoMode();

  const categoryDef = getCategoryDefinitionBySlug(slug);
  const categoryName = categoryDef?.name || resolveLabelFromSlug(slug);
  const categoryDescription =
    categoryDef?.description ||
    `Explore stories, analysis, and essays filed under ${categoryName} on InkyPinky.`;

  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [filterText, setFilterText] = useState('');
  const [page, setPage] = useState(1);
  const [tokenStack, setTokenStack] = useState<Array<string | undefined>>([undefined]);
  const [nextPageToken, setNextPageToken] = useState<string | undefined>(undefined);

  useEffect(() => {
    setPage(1);
    setTokenStack([undefined]);
    setFilterText('');
  }, [slug, isDemoMode, refreshTick]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const tokenForPage = tokenStack[page - 1];
    getPostsByLabel(categoryName, {
      maxResults: SITE_CONFIG.postsPerPage + 1,
      pageToken: tokenForPage,
    })
      .then((res) => {
        if (!active) return;
        setArticles(res.articles);
        setNextPageToken(res.nextPageToken);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err : new Error('Unable to load category articles.'));
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [categoryName, page, tokenStack, isDemoMode, refreshTick]);

  const filteredArticles = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return articles;
    return articles.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.labels.some((l) => l.toLowerCase().includes(q))
    );
  }, [articles, filterText]);

  const featuredArticle = !filterText.trim() && page === 1 ? filteredArticles[0] ?? null : null;
  const remainingArticles = featuredArticle ? filteredArticles.slice(1) : filteredArticles;

  return (
    <>
      <SeoHead
        title={`${categoryName} Stories`}
        description={categoryDescription}
        canonicalPath={`/category/${slug}`}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <Breadcrumb
          items={[
            { label: 'Home', to: '/' },
            { label: 'Articles', to: '/articles' },
            { label: categoryName },
          ]}
        />

        {/* Category Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E7E2DA] pb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D92B6B]">
              Category Spotlight
            </p>
            <h1 className="mt-2 font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-900">
              {categoryName}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-zinc-600">
              {categoryDescription}
            </p>
          </div>

          <SearchBar
            value={filterText}
            onChange={setFilterText}
            onSubmit={(val) => setFilterText(val)}
            onClear={() => setFilterText('')}
            placeholder={`Filter ${categoryName} stories…`}
            className="w-full lg:w-[360px]"
          />
        </div>

        <div className="mt-10 space-y-10">
          {loading && <ArticleGridSkeleton count={6} />}

          {!loading && error && (
            <ErrorMessage error={error} onRetry={() => setPage((p) => p)} />
          )}

          {!loading && !error && filteredArticles.length === 0 && (
            <EmptyState
              title={`No articles in ${categoryName} yet`}
              description={
                filterText
                  ? `No stories matched "${filterText}" in ${categoryName}.`
                  : `Publish a post in Google Blogger with the "${categoryName}" label to populate this section.`
              }
              action={
                filterText ? (
                  <button
                    type="button"
                    onClick={() => setFilterText('')}
                    className="rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-[#D92B6B] transition-colors cursor-pointer"
                  >
                    Clear Filter
                  </button>
                ) : (
                  <Link
                    to="/articles"
                    className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-[#D92B6B] transition-colors"
                  >
                    Browse All Articles
                  </Link>
                )
              }
            />
          )}

          {/* Featured Category Article */}
          {!loading && !error && featuredArticle && (
            <article className="group overflow-hidden rounded-3xl border border-[#E7E2DA] bg-white shadow-xs">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <Link
                  to={`/article/${featuredArticle.slug}`}
                  className="lg:col-span-6 aspect-[16/10] lg:aspect-auto lg:min-h-[340px] overflow-hidden bg-[#F3EFE8]"
                >
                  <img
                    src={featuredArticle.featuredImage}
                    alt={featuredArticle.title}
                    onError={(e) => {
                      e.currentTarget.src = SITE_CONFIG.defaultArticleImage;
                    }}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </Link>
                <div className="lg:col-span-6 flex flex-col justify-between p-6 sm:p-8 lg:p-10">
                  <div>
                    <span className="inline-flex items-center rounded-full bg-[#FDF2F6] px-3 py-1 text-xs font-semibold text-[#BE185D]">
                      Lead in {categoryName}
                    </span>
                    <h2 className="mt-4 font-editorial text-2xl sm:text-3xl font-semibold leading-snug text-zinc-900">
                      <Link
                        to={`/article/${featuredArticle.slug}`}
                        className="hover:text-[#D92B6B] transition-colors"
                      >
                        {featuredArticle.title}
                      </Link>
                    </h2>
                    {featuredArticle.excerpt && (
                      <p className="mt-3 text-sm sm:text-base leading-relaxed text-zinc-600 line-clamp-3">
                        {featuredArticle.excerpt}
                      </p>
                    )}
                  </div>

                  <div className="mt-6 pt-5 border-t border-[#F0ECE4] flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4 text-xs text-zinc-500">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                        {featuredArticle.formattedDate}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-zinc-400" />
                        {featuredArticle.readingTimeMinutes} min read
                      </span>
                    </div>

                    <Link
                      to={`/article/${featuredArticle.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-900 hover:text-[#D92B6B] transition-colors"
                    >
                      Read Story
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          )}

          {/* Remaining Category Grid */}
          {!loading && !error && remainingArticles.length > 0 && (
            <ArticleGrid articles={remainingArticles} columns={3} />
          )}

          {!loading && !error && !filterText.trim() && (
            <Pagination
              currentPage={page}
              hasPrevious={page > 1}
              hasNext={Boolean(nextPageToken)}
              onPrevious={() => {
                setPage((p) => Math.max(1, p - 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onNext={() => {
                if (!nextPageToken) return;
                setTokenStack((prev) => {
                  const copy = [...prev];
                  copy[page] = nextPageToken;
                  return copy;
                });
                setPage((p) => p + 1);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              loading={loading}
            />
          )}
        </div>
      </div>
    </>
  );
}
