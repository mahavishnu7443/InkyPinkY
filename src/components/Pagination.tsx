import { ArrowLeft, ArrowRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  hasPrevious: boolean;
  hasNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
  loading?: boolean;
}

export function Pagination({
  currentPage,
  hasPrevious,
  hasNext,
  onPrevious,
  onNext,
  loading = false,
}: PaginationProps) {
  if (!hasPrevious && !hasNext) return null;

  return (
    <nav
      aria-label="Pagination"
      className="mt-12 flex items-center justify-between border-t border-[#E7E2DA] pt-8"
    >
      <button
        type="button"
        disabled={!hasPrevious || loading}
        onClick={onPrevious}
        className="inline-flex items-center gap-2 rounded-full border border-[#E7E2DA] bg-white px-5 py-2.5 text-sm font-medium text-zinc-800 hover:border-zinc-900 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Newer Articles
      </button>

      <span className="text-xs font-medium uppercase tracking-[0.14em] text-zinc-500">
        Page {currentPage}
      </span>

      <button
        type="button"
        disabled={!hasNext || loading}
        onClick={onNext}
        className="inline-flex items-center gap-2 rounded-full border border-[#E7E2DA] bg-white px-5 py-2.5 text-sm font-medium text-zinc-800 hover:border-zinc-900 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
      >
        Older Articles
        <ArrowRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
