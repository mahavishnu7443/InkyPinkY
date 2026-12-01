import {
  ArrowRight,
  Atom,
  Briefcase,
  Clapperboard,
  Compass,
  Cpu,
  GraduationCap,
  Newspaper,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CategoryDefinition } from '../types/blogger';

const CATEGORY_ICONS = {
  Cpu,
  GraduationCap,
  Atom,
  Sparkles,
  Clapperboard,
  Newspaper,
  Briefcase,
  Compass,
} as const;

interface CategoryCardProps {
  category: CategoryDefinition;
  articleCount?: number;
}

export function CategoryCard({ category, articleCount }: CategoryCardProps) {
  const Icon = CATEGORY_ICONS[category.iconName];

  return (
    <Link
      to={`/category/${category.slug}`}
      className="group flex flex-col justify-between rounded-2xl border border-[#E7E2DA] bg-white p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D92B6B]/40 hover:shadow-md hover:shadow-zinc-900/5"
    >
      <div>
        <div className="flex items-center justify-between">
          <span
            className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${category.accentBg} ${category.accentText} ${category.accentBorder}`}
          >
            <Icon className="h-5 w-5" />
          </span>
          {typeof articleCount === 'number' && (
            <span className="rounded-full bg-[#FAF8F5] border border-[#E7E2DA] px-2.5 py-0.5 text-xs font-medium text-zinc-600">
              {articleCount} {articleCount === 1 ? 'story' : 'stories'}
            </span>
          )}
        </div>

        <h3 className="mt-4 font-editorial text-xl font-semibold text-zinc-900 group-hover:text-[#D92B6B] transition-colors">
          {category.name}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 line-clamp-2">
          {category.description}
        </p>
      </div>

      <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-zinc-700 group-hover:text-[#D92B6B] transition-colors">
        Explore {category.name}
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
      </div>
    </Link>
  );
}
