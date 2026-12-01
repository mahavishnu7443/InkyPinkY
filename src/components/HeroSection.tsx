import { ArrowRight, Calendar, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SITE_CONFIG } from '../config/siteConfig';
import type { Article } from '../types/blogger';
import { EmptyState } from './EmptyState';

interface HeroSectionProps {
  article: Article | null;
}

export function HeroSection({ article }: HeroSectionProps) {
  if (!article) {
    return (
      <section aria-label="Featured story" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 pb-6">
        <EmptyState
          title="No Featured Story Published Yet"
          description="Publish your first article in Google Blogger with an image and label to showcase it in the InkyPinky editorial spotlight."
          action={
            <Link
              to="/articles"
              className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-[#D92B6B] transition-colors"
            >
              Browse Articles
              <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
      </section>
    );
  }

  return (
    <section aria-label="Featured story" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 pb-10">
      <article className="animate-fade-up group relative overflow-hidden rounded-3xl border border-[#E7E2DA] bg-white shadow-xs transition-shadow duration-300 hover:shadow-lg hover:shadow-zinc-900/5">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Featured Image */}
          <Link
            to={`/article/${article.slug}`}
            className="lg:col-span-7 relative block aspect-[16/10] lg:aspect-auto lg:min-h-[430px] overflow-hidden bg-[#F3EFE8]"
          >
            <img
              src={article.featuredImage}
              alt={article.title}
              onError={(e) => {
                const img = e.currentTarget;
                if (!img.src.endsWith(SITE_CONFIG.defaultArticleImage)) {
                  img.src = SITE_CONFIG.defaultArticleImage;
                }
              }}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </Link>

          {/* Editorial Content */}
          <div className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-8 lg:p-10">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center rounded-full bg-[#FDF2F6] px-3 py-1 text-xs font-semibold tracking-wide text-[#BE185D]">
                  Featured
                </span>
                {article.primaryCategory && (
                  <Link
                    to={`/category/${article.primaryCategory.slug}`}
                    className="inline-flex items-center rounded-full border border-[#E7E2DA] bg-[#FAF8F5] px-3 py-1 text-xs font-medium text-zinc-700 hover:border-[#D92B6B]/40 hover:text-[#D92B6B] transition-colors"
                  >
                    {article.primaryCategory.name}
                  </Link>
                )}
              </div>

              <h1 className="mt-5 font-editorial text-2xl sm:text-3xl lg:text-[2.15rem] font-semibold leading-[1.18] tracking-tight text-zinc-900">
                <Link
                  to={`/article/${article.slug}`}
                  className="hover:text-[#D92B6B] transition-colors"
                >
                  {article.title}
                </Link>
              </h1>

              {article.excerpt && (
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-zinc-600 line-clamp-3">
                  {article.excerpt}
                </p>
              )}
            </div>

            <div className="mt-8 pt-6 border-t border-[#F0ECE4] flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-500">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                  <time dateTime={article.publishedAt}>{article.formattedDate}</time>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-zinc-400" />
                  {article.readingTimeMinutes} min read
                </span>
              </div>

              <Link
                to={`/article/${article.slug}`}
                className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-[#D92B6B] transition-colors"
              >
                Read Article
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
}
