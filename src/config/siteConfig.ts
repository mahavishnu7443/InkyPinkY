import type { CategoryDefinition } from '../types/blogger';
import { slugify } from '../utils/slug';

export const SITE_CONFIG = {
  name: 'InkyPinky',
  tagline: 'A World of Ideas, Stories and Discoveries.',
  description:
    'InkyPinky is an independent digital magazine and multi-category editorial publication celebrating thoughtful writing, curiosity, and real-world discoveries.',
  siteUrl: (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/+$/, '') || '',
  editorsPicksLabel:
    (import.meta.env.VITE_EDITORS_PICKS_LABEL as string | undefined)?.trim() || "Editor's Picks",
  featuredLabel: 'Featured',
  defaultArticleImage: '/images/default-article.svg',
  contactEmail: 'editorial@inkypinky.example',
  social: {
    twitter: 'https://x.com',
    instagram: 'https://instagram.com',
    linkedin: 'https://linkedin.com',
    github: 'https://github.com',
  },
  postsPerPage: 9,
} as const;

export const EDITORIAL_CATEGORIES: CategoryDefinition[] = [
  {
    name: 'Technology',
    slug: 'technology',
    bloggerLabel: 'Technology',
    description:
      'Software craftsmanship, emerging tools, artificial intelligence, and the digital systems shaping everyday life.',
    accentBg: 'bg-sky-50',
    accentText: 'text-sky-700',
    accentBorder: 'border-sky-200',
    iconName: 'Cpu',
  },
  {
    name: 'Education',
    slug: 'education',
    bloggerLabel: 'Education',
    description:
      'Practical learning frameworks, study habits, teaching insights, and lifelong intellectual curiosity.',
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-700',
    accentBorder: 'border-amber-200',
    iconName: 'GraduationCap',
  },
  {
    name: 'Science',
    slug: 'science',
    bloggerLabel: 'Science',
    description:
      'Clear explanations of physics, biology, climate research, and the frontiers of human discovery.',
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-700',
    accentBorder: 'border-emerald-200',
    iconName: 'Atom',
  },
  {
    name: 'Lifestyle',
    slug: 'lifestyle',
    bloggerLabel: 'Lifestyle',
    description:
      'Mindful routines, creative living, personal productivity, design, and balanced modern habits.',
    accentBg: 'bg-rose-50',
    accentText: 'text-rose-700',
    accentBorder: 'border-rose-200',
    iconName: 'Sparkles',
  },
  {
    name: 'Entertainment',
    slug: 'entertainment',
    bloggerLabel: 'Entertainment',
    description:
      'Thoughtful perspectives on cinema, music, literature, gaming, and cultural storytelling.',
    accentBg: 'bg-purple-50',
    accentText: 'text-purple-700',
    accentBorder: 'border-purple-200',
    iconName: 'Clapperboard',
  },
  {
    name: 'News',
    slug: 'news',
    bloggerLabel: 'News',
    description:
      'Concise analysis, verified updates, and context behind major global and industry developments.',
    accentBg: 'bg-slate-100',
    accentText: 'text-slate-700',
    accentBorder: 'border-slate-200',
    iconName: 'Newspaper',
  },
  {
    name: 'Business',
    slug: 'business',
    bloggerLabel: 'Business',
    description:
      'Entrepreneurship, strategy, creator economics, and lessons from resilient organizations.',
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-700',
    accentBorder: 'border-indigo-200',
    iconName: 'Briefcase',
  },
  {
    name: 'Travel',
    slug: 'travel',
    bloggerLabel: 'Travel',
    description:
      'Slow journeys, neighborhood field notes, cultural architecture, and memorable places near and far.',
    accentBg: 'bg-teal-50',
    accentText: 'text-teal-700',
    accentBorder: 'border-teal-200',
    iconName: 'Compass',
  },
];

export function getCategoryDefinitionBySlug(slug: string): CategoryDefinition | undefined {
  const normalized = slugify(slug);
  return EDITORIAL_CATEGORIES.find((cat) => cat.slug === normalized);
}

export function resolveLabelFromSlug(slug: string, knownLabels: string[] = []): string {
  const knownMatch = knownLabels.find((label) => slugify(label) === slugify(slug));
  if (knownMatch) return knownMatch;

  const predefined = getCategoryDefinitionBySlug(slug);
  if (predefined) return predefined.bloggerLabel;

  return slug
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
