import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ArticleGrid } from '../components/ArticleGrid';
import { AdSlot } from '../components/ads/AdSlot';
import { CategoryCard } from '../components/CategoryCard';
import { EmptyState } from '../components/EmptyState';
import { ErrorMessage } from '../components/ErrorMessage';
import { HeroSection } from '../components/HeroSection';
import { ArticleGridSkeleton, HeroSkeleton } from '../components/LoadingSkeleton';
import { Newsletter } from '../components/Newsletter';
import { SeoHead } from '../components/SeoHead';
import { EDITORIAL_CATEGORIES, SITE_CONFIG } from '../config/siteConfig';
import { useBloggerQuery } from '../hooks/useBlogger';
import {
  getFeaturedPosts,
  getLatestPosts,
  getPublishedLabelsSummary,
} from '../services/bloggerApi';
import type { Article } from '../types/blogger';

interface HomeData {
  heroArticle: Article | null;
  latestArticles: Article[];
  editorsPicks: Article[];
  categoryCounts: Record<string, number>;
}

export function Home() {
  const { data, loading, error, refetch } = useBloggerQuery<HomeData>(async () => {
    const [latestBatch, featuredLabeled, editorsPicksBatch, labelsSummary] = await Promise.all([
      getLatestPosts(10),
      getFeaturedPosts(SITE_CONFIG.featuredLabel, 1).catch(() => [] as Article[]),
      getFeaturedPosts(SITE_CONFIG.editorsPicksLabel, 4).catch(() => [] as Article[]),
      getPublishedLabelsSummary(2).catch(() => new Map()),
    ]);

    const heroArticle = featuredLabeled[0] ?? latestBatch[0] ?? null;
    const latestArticles = latestBatch
      .filter((article) => article.id !== heroArticle?.id)
      .slice(0, 6);

    const categoryCounts: Record<string, number> = {};
    for (const cat of EDITORIAL_CATEGORIES) {
      const info = labelsSummary.get(cat.slug);
      if (info && info.count > 0) {
        categoryCounts[cat.slug] = info.count;
      }
    }

    return {
      heroArticle,
      latestArticles,
      editorsPicks: editorsPicksBatch,
      categoryCounts,
    };
  }, []);

  const activeCategories = EDITORIAL_CATEGORIES.filter(
    (category) => (data?.categoryCounts[category.slug] ?? 0) > 0
  );

  return (
    <>
      <SeoHead
        title={`${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`}
        description={SITE_CONFIG.description}
        canonicalPath="/"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: SITE_CONFIG.name,
          description: SITE_CONFIG.description,
          url: SITE_CONFIG.siteUrl || undefined,
          potentialAction: {
            '@type': 'SearchAction',
            target: `${SITE_CONFIG.siteUrl || ''}/search?q={search_term_string}`,
            'query-input': 'required name=search_term_string',
          },
        }}
      />

      {loading && (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-12">
          <HeroSkeleton />
          <ArticleGridSkeleton count={6} />
        </div>
      )}

      {!loading && error && (
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-14">
          <ErrorMessage error={error} onRetry={refetch} />
        </div>
      )}

      {!loading && !error && data && (
        <>
          {/* Hero Spotlight */}
          <HeroSection article={data.heroArticle} />

          {/* Latest Articles */}
          <section
            aria-labelledby="latest-articles-heading"
            className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E7E2DA] pb-5 mb-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D92B6B]">
                  Fresh From the Desk
                </p>
                <h2
                  id="latest-articles-heading"
                  className="mt-1 font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900"
                >
                  Latest Articles
                </h2>
              </div>
              <Link
                to="/articles"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-800 hover:text-[#D92B6B] transition-colors"
              >
                View All Articles
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {data.latestArticles.length > 0 ? (
              <ArticleGrid articles={data.latestArticles} columns={3} />
            ) : data.heroArticle ? (
              <EmptyState
                title="More Stories Coming Soon"
                description="Your featured article is live! Publish additional posts in Google Blogger to populate the Latest Articles grid."
              />
            ) : (
              <EmptyState
                title="No Published Articles Yet"
                description="Publish your first story in Google Blogger and it will appear here automatically."
              />
            )}
          </section>

          {/* Responsive Ad Placement Between Article Sections */}
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <AdSlot placement="home_mid" />
          </div>

          {/* Explore Categories (only populated categories displayed) */}
          {activeCategories.length > 0 && (
            <section
              aria-labelledby="explore-categories-heading"
              className="border-y border-[#E7E2DA] bg-[#F5F1EA]/70 py-14 sm:py-16"
            >
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D92B6B]">
                      Curated Subjects
                    </p>
                    <h2
                      id="explore-categories-heading"
                      className="mt-1 font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900"
                    >
                      Explore Categories
                    </h2>
                  </div>
                  <p className="text-sm text-zinc-600 max-w-md">
                    Browse reporting and essays organized by Blogger topic labels.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {activeCategories.map((category) => (
                    <CategoryCard
                      key={category.slug}
                      category={category}
                      articleCount={data.categoryCounts[category.slug]}
                    />
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Editor's Picks (hidden cleanly if no articles carry the Editor's Picks label) */}
          {data.editorsPicks.length > 0 && (
            <section
              aria-labelledby="editors-picks-heading"
              className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E7E2DA] pb-5 mb-8">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#D92B6B]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Selected Reading
                  </p>
                  <h2
                    id="editors-picks-heading"
                    className="mt-1 font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900"
                  >
                    Editor&rsquo;s Picks
                  </h2>
                </div>
                <Link
                  to={`/category/${encodeURIComponent(
                    SITE_CONFIG.editorsPicksLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-')
                  )}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-800 hover:text-[#D92B6B] transition-colors"
                >
                  All Selected Stories
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <ArticleGrid
                articles={data.editorsPicks}
                columns={data.editorsPicks.length === 4 ? 4 : 3}
                compact
              />
            </section>
          )}

          {/* Optional Banner Placement Near Bottom of Homepage */}
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <AdSlot placement="home_bottom" />
          </div>

          {/* Newsletter */}
          <Newsletter />
        </>
      )}
    </>
  );
}
