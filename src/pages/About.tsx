import { ArrowRight, BookOpenCheck, Compass, Feather, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumb } from '../components/Breadcrumb';
import { SeoHead } from '../components/SeoHead';
import { EDITORIAL_CATEGORIES, SITE_CONFIG } from '../config/siteConfig';

const PILLARS = [
  {
    icon: Feather,
    title: 'Crafted Storytelling',
    description:
      'Every piece is edited for clarity, nuance, and readability—avoiding clickbait headlines in favor of lasting insight.',
  },
  {
    icon: Compass,
    title: 'Cross-Disciplinary Curiosity',
    description:
      'From edge computing and climate research to travel notebooks and cultural essays, we connect ideas across fields.',
  },
  {
    icon: BookOpenCheck,
    title: 'Accessible Knowledge',
    description:
      'Complex topics deserve plain-English explanations that respect the intelligence and time of everyday readers.',
  },
  {
    icon: ShieldCheck,
    title: 'Editorial Independence',
    description:
      'Published openly through Google Blogger and delivered cleanly on the web with minimal distractions.',
  },
];

export function About() {
  return (
    <>
      <SeoHead
        title="About Us"
        description="Learn about InkyPinky, an independent digital magazine sharing ideas, knowledge, stories, and discoveries across technology, science, culture, and everyday life."
        canonicalPath="/about"
      />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'About Us' }]} />

        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D92B6B]">
            Our Publication
          </p>
          <h1 className="mt-2 font-editorial text-3xl sm:text-5xl font-semibold tracking-tight text-zinc-900 leading-[1.12]">
            {SITE_CONFIG.tagline}
          </h1>
          <p className="mt-6 text-base sm:text-lg leading-relaxed text-zinc-600">
            <strong>{SITE_CONFIG.name}</strong> is a modern digital publication and multi-category
            online magazine built for curious readers. We publish thoughtful articles, practical
            explainers, and stories across technology, education, science, lifestyle, business,
            entertainment, news, and travel.
          </p>
          <p className="mt-4 text-base leading-relaxed text-zinc-600">
            Inspired by the precision of a fountain pen nib on clean paper, InkyPinky pairs calm,
            unhurried editorial design with an approachable publishing workflow powered by Google
            Blogger. Writers focus on ideas and research; readers enjoy a fast, distraction-free
            reading experience on any device.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-[#E7E2DA] bg-white p-6 sm:p-7"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#FDF2F6] text-[#D92B6B]">
                  <Icon className="h-5 w-5" />
                </span>
                <h2 className="mt-4 font-editorial text-xl font-semibold text-zinc-900">
                  {pillar.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">{pillar.description}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-14 rounded-3xl border border-[#E7E2DA] bg-white p-7 sm:p-10">
          <h2 className="font-editorial text-2xl font-semibold text-zinc-900">
            Subjects We Cover
          </h2>
          <p className="mt-2 text-sm text-zinc-600">
            Explore our core editorial sections directly:
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {EDITORIAL_CATEGORIES.map((category) => (
              <Link
                key={category.slug}
                to={`/category/${category.slug}`}
                className="rounded-full border border-[#E7E2DA] bg-[#FAF8F5] px-4 py-2 text-sm font-medium text-zinc-800 hover:border-[#D92B6B] hover:text-[#D92B6B] transition-colors"
              >
                {category.name}
              </Link>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-[#F0ECE4] flex flex-wrap items-center gap-4">
            <Link
              to="/articles"
              className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-6 py-3 text-sm font-semibold text-white hover:bg-[#D92B6B] transition-colors"
            >
              Start Reading
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-[#E7E2DA] bg-white px-6 py-3 text-sm font-semibold text-zinc-800 hover:border-zinc-900 transition-colors"
            >
              Contact Editorial Desk
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
