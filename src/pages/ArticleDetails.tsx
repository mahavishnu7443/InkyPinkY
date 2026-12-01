import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Link2,
  Share2,
  User,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ArticleGrid } from '../components/ArticleGrid';
import { useAdvertisingConfig } from '../components/ads/AdManager';
import { AdSlot } from '../components/ads/AdSlot';
import { Breadcrumb } from '../components/Breadcrumb';
import { ErrorMessage } from '../components/ErrorMessage';
import { ArticleDetailSkeleton } from '../components/LoadingSkeleton';
import { SeoHead } from '../components/SeoHead';
import { isPlacementActive } from '../config/adConfig';
import { SITE_CONFIG } from '../config/siteConfig';
import { useBloggerQuery } from '../hooks/useBlogger';
import { getPostBySlug, getPostsByLabel, getLatestPosts } from '../services/bloggerApi';
import type { Article } from '../types/blogger';
import { splitArticleHtmlForMidAd } from '../utils/articleAdSplit';
import { buildArticleJsonLd, buildBreadcrumbJsonLd, toAbsoluteUrl } from '../utils/seo';

interface ArticleDetailsPayload {
  article: Article;
  relatedArticles: Article[];
}

export function ArticleDetails() {
  const { slug = '' } = useParams<{ slug: string }>();
  const [copied, setCopied] = useState(false);
  const adConfig = useAdvertisingConfig();
  const hasDesktopSidebarAd = isPlacementActive('sidebar_desktop', adConfig);
  const hasMidArticleAd = isPlacementActive('article_mid', adConfig);

  const { data, loading, error, refetch } = useBloggerQuery<ArticleDetailsPayload>(
    async () => {
      const article = await getPostBySlug(slug);

      let related: Article[] = [];
      if (article.primaryCategory) {
        const res = await getPostsByLabel(article.primaryCategory.name, { maxResults: 4 }).catch(
          () => ({ articles: [] })
        );
        related = res.articles.filter((a) => a.id !== article.id).slice(0, 3);
      }

      if (related.length === 0) {
        const fallback = await getLatestPosts(4).catch(() => [] as Article[]);
        related = fallback.filter((a) => a.id !== article.id).slice(0, 3);
      }

      return { article, relatedArticles: related };
    },
    [slug]
  );

  const articleHtml = data?.article.contentHtml || '';
  const { beforeAdHtml, afterAdHtml, canInsertMidAd } = useMemo(
    () => splitArticleHtmlForMidAd(articleHtml),
    [articleHtml]
  );

  const shareUrl = toAbsoluteUrl(`/article/${data?.article.slug || slug}`);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleNativeShare = async () => {
    if (!data?.article || typeof navigator.share !== 'function') return;
    try {
      await navigator.share({
        title: data.article.title,
        text: data.article.excerpt,
        url: shareUrl,
      });
    } catch {
      // User canceled native share
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
        <ArticleDetailSkeleton />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-14">
        <SeoHead title="Article Unavailable" canonicalPath={`/article/${slug}`} />
        <ErrorMessage
          error={error || new Error('We could not locate this article.')}
          onRetry={refetch}
        />
      </div>
    );
  }

  const { article, relatedArticles } = data;
  const renderMidArticleAd = hasMidArticleAd && canInsertMidAd;

  const breadcrumbItems = [
    { label: 'Home', to: '/' },
    ...(article.primaryCategory
      ? [
          {
            label: article.primaryCategory.name,
            to: `/category/${article.primaryCategory.slug}`,
          },
        ]
      : [{ label: 'Articles', to: '/articles' }]),
    { label: article.title },
  ];

  const jsonLd = [
    buildArticleJsonLd({
      title: article.title,
      description: article.excerpt || SITE_CONFIG.description,
      url: shareUrl,
      image: article.featuredImage,
      publishedAt: article.publishedAt,
      updatedAt: article.updatedAt,
      authorName: article.author.displayName,
      section: article.primaryCategory?.name,
    }),
    buildBreadcrumbJsonLd(
      breadcrumbItems.map((item) => ({
        name: item.label,
        path: item.to || `/article/${article.slug}`,
      }))
    ),
  ];

  return (
    <>
      <SeoHead
        title={article.title}
        description={article.excerpt || SITE_CONFIG.description}
        canonicalPath={`/article/${article.slug}`}
        image={article.featuredImage}
        type="article"
        publishedAt={article.publishedAt}
        updatedAt={article.updatedAt}
        authorName={article.author.displayName}
        section={article.primaryCategory?.name}
        tags={article.labels}
        structuredData={jsonLd}
      />

      <div
        className={`mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 ${
          hasDesktopSidebarAd ? 'max-w-7xl xl:grid xl:grid-cols-12 xl:gap-12' : 'max-w-4xl'
        }`}
      >
        <article className={hasDesktopSidebarAd ? 'xl:col-span-8 max-w-4xl mx-auto xl:mx-0 w-full' : ''}>
          <Breadcrumb items={breadcrumbItems} />

          {/* Category Tags */}
          {article.categories.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {article.categories.map((category) => (
                <Link
                  key={category.slug}
                  to={`/category/${category.slug}`}
                  className="inline-flex items-center rounded-full bg-[#FDF2F6] px-3 py-1 text-xs font-semibold text-[#BE185D] hover:bg-[#FCE7F0] transition-colors"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          )}

          {/* Headline */}
          <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[2.8rem] font-semibold leading-[1.15] tracking-tight text-zinc-900">
            {article.title}
          </h1>

          {/* Byline & Publication Meta */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-[#E7E2DA] py-4">
            <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-600">
              <div className="flex items-center gap-2.5">
                {article.author.imageUrl ? (
                  <img
                    src={article.author.imageUrl}
                    alt={article.author.displayName}
                    className="h-8 w-8 rounded-full object-cover border border-[#E7E2DA]"
                  />
                ) : (
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F3EFE8] text-zinc-700">
                    <User className="h-4 w-4" />
                  </span>
                )}
                <span className="font-semibold text-zinc-900">{article.author.displayName}</span>
              </div>

              <span className="text-zinc-300" aria-hidden="true">
                &bull;
              </span>

              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-zinc-400" />
                <time dateTime={article.publishedAt}>{article.formattedDate}</time>
              </span>

              <span className="text-zinc-300" aria-hidden="true">
                &bull;
              </span>

              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-zinc-400" />
                {article.readingTimeMinutes} min read
              </span>
            </div>

            {/* Share Controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E7E2DA] bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-700 hover:border-zinc-900 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5" />
                    Copy link
                  </>
                )}
              </button>

              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Share on X"
                className="inline-flex items-center rounded-full border border-[#E7E2DA] bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-700 hover:border-zinc-900 transition-colors"
              >
                Post on X
              </a>

              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Share on LinkedIn"
                className="hidden sm:inline-flex items-center rounded-full border border-[#E7E2DA] bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-700 hover:border-zinc-900 transition-colors"
              >
                LinkedIn
              </a>

              {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
                <button
                  type="button"
                  onClick={handleNativeShare}
                  aria-label="Share story"
                  className="inline-flex items-center justify-center rounded-full border border-[#E7E2DA] bg-white p-1.5 text-zinc-700 hover:border-zinc-900 transition-colors cursor-pointer"
                >
                  <Share2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Featured Image */}
          {article.hasCustomImage && (
            <figure className="mt-8 overflow-hidden rounded-3xl border border-[#E7E2DA] bg-[#F3EFE8]">
              <img
                src={article.featuredImage}
                alt={article.title}
                onError={(e) => {
                  e.currentTarget.src = SITE_CONFIG.defaultArticleImage;
                }}
                className="w-full max-h-[520px] object-cover"
              />
            </figure>
          )}

          {/* Sanitized Blogger Article Body (with optional single mid-article ad break) */}
          {renderMidArticleAd ? (
            <div className="mt-10">
              <div
                className="inkypinky-prose"
                dangerouslySetInnerHTML={{ __html: beforeAdHtml }}
              />
              <AdSlot placement="article_mid" className="my-8" />
              <div
                className="inkypinky-prose"
                dangerouslySetInnerHTML={{ __html: afterAdHtml }}
              />
            </div>
          ) : (
            <div
              className="inkypinky-prose mt-10"
              dangerouslySetInnerHTML={{ __html: article.contentHtml }}
            />
          )}

          {/* Optional Advertisement Placement After Full Article */}
          <AdSlot placement="article_bottom" className="mt-10" />

          {/* Bottom Navigation */}
          <div className="mt-14 pt-8 border-t border-[#E7E2DA] flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/articles"
              className="inline-flex items-center gap-2 rounded-full border border-[#E7E2DA] bg-white px-5 py-2.5 text-sm font-medium text-zinc-800 hover:border-zinc-900 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Articles
            </Link>

            {article.primaryCategory && (
              <Link
                to={`/category/${article.primaryCategory.slug}`}
                className="text-sm font-semibold text-[#D92B6B] hover:text-[#BE185D] transition-colors"
              >
                More in {article.primaryCategory.name} &rarr;
              </Link>
            )}
          </div>
        </article>

        {/* Optional Desktop-Only Sidebar Advertisement (hidden on smaller viewports) */}
        {hasDesktopSidebarAd && (
          <aside
            aria-label="Article sidebar"
            className="hidden xl:block xl:col-span-4"
          >
            <div className="sticky top-24">
              <AdSlot placement="sidebar_desktop" className="my-0" />
            </div>
          </aside>
        )}
      </div>

      {/* Related Stories */}
      {relatedArticles.length > 0 && (
        <section
          aria-labelledby="related-articles-heading"
          className="border-t border-[#E7E2DA] bg-[#F5F1EA]/70 py-14"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2
              id="related-articles-heading"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-zinc-900 mb-8"
            >
              Related Reading
            </h2>
            <ArticleGrid articles={relatedArticles} columns={3} />
          </div>
        </section>
      )}
    </>
  );
}
