import { Link } from 'react-router-dom';
import { SITE_CONFIG } from '../config/siteConfig';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
  asLink?: boolean;
}

/**
 * InkyPinky primary brand mark: minimalist fountain pen nib combined with wordmark.
 * Supports light and dark backgrounds consistently across the platform.
 */
export function BrandLogo({
  variant = 'light',
  showTagline = false,
  size = 'md',
  asLink = true,
}: BrandLogoProps) {
  const isDark = variant === 'dark';

  const iconDimension =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const wordmarkSize =
    size === 'sm' ? 'text-xl' : size === 'lg' ? 'text-2xl sm:text-[1.75rem]' : 'text-[1.35rem]';

  const content = (
    <span className="inline-flex items-center gap-2.5 group select-none">
      {/* Fountain Pen Nib Mark */}
      <svg
        viewBox="0 0 44 44"
        fill="none"
        aria-hidden="true"
        className={`${iconDimension} shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5`}
      >
        <rect
          width="44"
          height="44"
          rx="12"
          fill={isDark ? '#27272A' : '#18181B'}
          stroke={isDark ? '#3F3F46' : '#18181B'}
          strokeWidth="1"
        />
        {/* Sculpted Pen Nib */}
        <path
          d="M22 7L32.5 23.5L28 32.5H16L11.5 23.5L22 7Z"
          fill="#FAF8F5"
        />
        {/* Nib Collar */}
        <rect x="15" y="34.25" width="14" height="3.25" rx="1.625" fill="#E11D64" />
        {/* Nib Center Ink Slit */}
        <path
          d="M22 7V20.5"
          stroke={isDark ? '#27272A' : '#18181B'}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Breather Hole */}
        <circle cx="22" cy="23.2" r="2.3" fill="#E11D64" />
        {/* Fine Ink Tip */}
        <circle cx="22" cy="7.5" r="1.2" fill="#E11D64" />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`font-editorial font-semibold tracking-tight ${wordmarkSize} ${
            isDark ? 'text-[#FAF8F5]' : 'text-[#18181B]'
          }`}
        >
          Inky
          <span className={isDark ? 'text-[#F472B6]' : 'text-[#D92B6B]'}>Pinky</span>
        </span>
        {showTagline && (
          <span
            className={`mt-1 text-[11px] font-medium tracking-wide ${
              isDark ? 'text-zinc-400' : 'text-zinc-500'
            }`}
          >
            {SITE_CONFIG.tagline}
          </span>
        )}
      </span>
    </span>
  );

  if (!asLink) {
    return content;
  }

  return (
    <Link
      to="/"
      aria-label={`${SITE_CONFIG.name} — Home`}
      className="inline-flex items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4"
    >
      {content}
    </Link>
  );
}
