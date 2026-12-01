import { ArrowUpRight, Calendar, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SITE_CONFIG } from '../config/siteConfig';
import type { Article } from '../types/blogger';

interface ArticleCardProps {
  article: Article;
  compact?: boolean;
}

export function ArticleCard({ article, compact = false }: ArticleCardProps) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E7E2DA] bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D6CFC4] hover:shadow-md hover:shadow-zinc-900/5">
      <Link
        to={`/article/${article.slug}`}
        className="relative block aspect-[16/10] overflow-hidden bg-[#F3EFE8]"
      >
        <img
          src={article.featuredImage}
          alt={article.title}
          loading="lazy"
          onError={(e) => {
            const img = e.currentTarget;
            if (!img.src.endsWith(SITE_CONFIG.defaultArticleImage)) {
              img.src = SITE_CONFIG.defaultArticleImage;
            }
          }}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            {article.primaryCategory ? (
              <Link
                to={`/category/${article.primaryCategory.slug}`}
                className="inline-flex items-center rounded-full bg-[#FDF2F6] px-2.5 py-1 font-semibold text-[#BE185D] hover:bg-[#FCE7F0] transition-colors"
              >
                {article.primaryCategory.name}
              </Link>
            ) : (
              <span className="inline-flex items-center rounded-full bg-[#F3EFE8] px-2.5 py-1 font-medium text-zinc-600">
                Editorial
              </span>
            )}

            <span className="inline-flex items-center gap-1 text-zinc-500">
              <Clock className="h-3.5 w-3.5 text-zinc-400" />
              {article.readingTimeMinutes} min
            </span>
          </div>

          <h3
            className={`mt-3.5 font-editorial font-semibold leading-snug tracking-tight text-zinc-900 ${
              compact ? 'text-lg' : 'text-xl'
            }`}
          >
            <Link
              to={`/article/${article.slug}`}
              className="hover:text-[#D92B6B] transition-colors line-clamp-2"
            >
              {article.title}
            </Link>
          </h3>

          {!compact && article.excerpt && (
            <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 line-clamp-3">
              {article.excerpt}
            </p>
          )}
        </div>

        <div className="mt-5 pt-4 border-t border-[#F3EFE8] flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 text-zinc-500">
            <Calendar className="h-3.5 w-3.5 text-zinc-400" />
            <time dateTime={article.publishedAt}>{article.formattedDate}</time>
          </span>

          <Link
            to={`/article/${article.slug}`}
            className="inline-flex items-center gap-1 font-semibold text-zinc-900 hover:text-[#D92B6B] transition-colors"
          >
            Read More
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
