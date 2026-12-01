import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, Search, X } from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { EDITORIAL_CATEGORIES } from '../config/siteConfig';
import { useDemoMode } from '../context/DemoModeContext';
import { BrandLogo } from './BrandLogo';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');

  const { isDemoMode, disableDemoMode } = useDemoMode();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Close menus on route changes
  useEffect(() => {
    setMobileOpen(false);
    setCategoriesOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  // Close categories dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setCategoriesOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchInput.trim();
    if (!q) return;
    navigate(`/search?q=${encodeURIComponent(q)}`);
    setSearchOpen(false);
    setMobileOpen(false);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors py-1 ${
      isActive
        ? 'text-[#D92B6B]'
        : 'text-zinc-700 hover:text-zinc-950'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E7E2DA] bg-[#FAF8F5]/95 backdrop-blur-md">
      {isDemoMode && (
        <div className="bg-zinc-900 text-zinc-100 text-xs py-1.5 px-4">
          <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-[#F472B6]" />
              <span>
                <strong>Demo Preview Mode:</strong> Showing sample editorial articles. Add Google Blogger API credentials to load live posts.
              </span>
            </p>
            <button
              type="button"
              onClick={disableDemoMode}
              className="underline text-[#F472B6] hover:text-white transition-colors cursor-pointer"
            >
              Exit Demo Mode
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-18 items-center justify-between gap-4">
          <BrandLogo variant="light" size="md" />

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/articles" className={navLinkClass}>
              Latest Articles
            </NavLink>

            {/* Categories Dropdown */}
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                aria-expanded={categoriesOpen}
                aria-haspopup="menu"
                onClick={() => setCategoriesOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 text-sm font-medium text-zinc-700 hover:text-zinc-950 transition-colors py-1 cursor-pointer"
              >
                Categories
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    categoriesOpen ? 'rotate-180 text-[#D92B6B]' : ''
                  }`}
                />
              </button>

              {categoriesOpen && (
                <div
                  role="menu"
                  className="absolute left-0 mt-3 w-72 rounded-2xl border border-[#E7E2DA] bg-white p-2 shadow-xl shadow-zinc-900/5"
                >
                  <div className="grid grid-cols-1 gap-0.5">
                    {EDITORIAL_CATEGORIES.map((category) => (
                      <Link
                        key={category.slug}
                        role="menuitem"
                        to={`/category/${category.slug}`}
                        className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm text-zinc-700 hover:bg-[#FAF8F5] hover:text-[#D92B6B] transition-colors"
                      >
                        <span className="font-medium">{category.name}</span>
                        <span className="text-xs text-zinc-400">Explore</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <NavLink to="/about" className={navLinkClass}>
              About Us
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact Us
            </NavLink>
          </nav>

          {/* Search & Mobile Controls */}
          <div className="flex items-center gap-2">
            {searchOpen ? (
              <form onSubmit={handleSearchSubmit} className="hidden sm:flex items-center gap-1.5">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search stories…"
                    aria-label="Search articles"
                    className="w-56 rounded-full border border-[#E7E2DA] bg-white pl-9 pr-3 py-1.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#D92B6B] focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="rounded-full p-2 text-zinc-500 hover:bg-zinc-200/60 hover:text-zinc-900 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Open search"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E7E2DA] bg-white text-zinc-700 hover:border-[#D92B6B]/40 hover:text-[#D92B6B] transition-colors cursor-pointer"
              >
                <Search className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-full border border-[#E7E2DA] bg-white text-zinc-800 hover:bg-zinc-100 transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E7E2DA] bg-[#FAF8F5] px-4 py-5 space-y-5">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search articles, topics, ideas…"
              aria-label="Search articles"
              className="w-full rounded-full border border-[#E7E2DA] bg-white pl-10 pr-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#D92B6B] focus:outline-none"
            />
          </form>

          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
            <NavLink to="/" end className="rounded-xl px-3 py-2.5 text-base font-medium text-zinc-800 hover:bg-white">
              Home
            </NavLink>
            <NavLink to="/articles" className="rounded-xl px-3 py-2.5 text-base font-medium text-zinc-800 hover:bg-white">
              Latest Articles
            </NavLink>
            <NavLink to="/about" className="rounded-xl px-3 py-2.5 text-base font-medium text-zinc-800 hover:bg-white">
              About Us
            </NavLink>
            <NavLink to="/contact" className="rounded-xl px-3 py-2.5 text-base font-medium text-zinc-800 hover:bg-white">
              Contact Us
            </NavLink>
          </nav>

          <div className="pt-2 border-t border-[#E7E2DA]">
            <p className="px-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Categories
            </p>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {EDITORIAL_CATEGORIES.map((category) => (
                <Link
                  key={category.slug}
                  to={`/category/${category.slug}`}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-white hover:text-[#D92B6B]"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
