import { Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EDITORIAL_CATEGORIES, SITE_CONFIG } from '../config/siteConfig';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-zinc-800 bg-[#18181B] text-zinc-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <BrandLogo variant="dark" showTagline size="md" />
            <p className="text-sm leading-relaxed text-zinc-400 max-w-sm">
              An independent online magazine and multi-category editorial publication devoted to
              thoughtful journalism, deep explainers, and everyday curiosity.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={SITE_CONFIG.social.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:border-[#F472B6] hover:text-white transition-colors"
              >
                X / Twitter
              </a>
              <a
                href={SITE_CONFIG.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:border-[#F472B6] hover:text-white transition-colors"
              >
                Instagram
              </a>
              <a
                href={SITE_CONFIG.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:border-[#F472B6] hover:text-white transition-colors"
              >
                LinkedIn
              </a>
            </div>
          </div>

          {/* Publication Links */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
              Publication
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-[#F472B6] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/articles" className="hover:text-[#F472B6] transition-colors">
                  Latest Articles
                </Link>
              </li>
              <li>
                <Link to="/search" className="hover:text-[#F472B6] transition-colors">
                  Search Archive
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#F472B6] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#F472B6] transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-[#F472B6] transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Category Links */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
              Categories
            </h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              {EDITORIAL_CATEGORIES.map((category) => (
                <li key={category.slug}>
                  <Link
                    to={`/category/${category.slug}`}
                    className="hover:text-[#F472B6] transition-colors"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
              Editorial Desk
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Have a story tip, pitch, or feedback for the InkyPinky editorial team?
            </p>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#F472B6] hover:text-white transition-colors"
            >
              <Mail className="h-4 w-4" />
              {SITE_CONFIG.contactEmail}
            </Link>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>
            &copy; {year} {SITE_CONFIG.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link to="/privacy-policy" className="hover:text-zinc-300 transition-colors">
              Privacy Policy
            </Link>
            <Link to="/contact" className="hover:text-zinc-300 transition-colors">
              Contact
            </Link>
            <span>Powered by Google Blogger</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
