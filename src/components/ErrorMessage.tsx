import { AlertCircle, Eye, KeyRound, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDemoMode } from '../context/DemoModeContext';
import { BloggerApiError } from '../services/bloggerApi';

interface ErrorMessageProps {
  error: Error;
  onRetry?: () => void;
}

export function ErrorMessage({ error, onRetry }: ErrorMessageProps) {
  const { enableDemoMode } = useDemoMode();
  const isBloggerErr = error instanceof BloggerApiError;
  const isMissingConfig =
    isBloggerErr &&
    (error.code === 'MISSING_API_KEY' || error.code === 'MISSING_BLOG_ID');

  return (
    <div
      role="alert"
      className="rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8 shadow-xs"
    >
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FDF2F6] text-[#D92B6B]">
          {isMissingConfig ? <KeyRound className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
        </div>

        <div className="flex-1 space-y-2">
          <h3 className="font-editorial text-xl font-semibold text-zinc-900">
            {isMissingConfig
              ? 'Connect Your Google Blogger Blog'
              : 'Unable to Load Articles'}
          </h3>
          <p className="text-sm leading-relaxed text-zinc-600">{error.message}</p>

          {isMissingConfig && (
            <div className="mt-3 rounded-xl bg-[#FAF8F5] border border-[#E7E2DA] p-4 text-xs text-zinc-700 space-y-1.5">
              <p className="font-semibold text-zinc-900">Quick setup checklist:</p>
              <ol className="list-decimal pl-4 space-y-1">
                <li>
                  Create <code className="rounded bg-white px-1.5 py-0.5 border border-[#E7E2DA]">.env.local</code> in your project root (or set variables in Vercel).
                </li>
                <li>
                  Add <code className="rounded bg-white px-1.5 py-0.5 border border-[#E7E2DA]">VITE_BLOGGER_API_KEY</code> and{' '}
                  <code className="rounded bg-white px-1.5 py-0.5 border border-[#E7E2DA]">VITE_BLOGGER_BLOG_ID</code>.
                </li>
                <li>Restart the dev server or redeploy so Vite loads the new configuration.</li>
              </ol>
            </div>
          )}

          <div className="pt-3 flex flex-wrap items-center gap-3">
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Try Again
              </button>
            )}

            {isMissingConfig && (
              <button
                type="button"
                onClick={enableDemoMode}
                className="inline-flex items-center gap-2 rounded-full border border-[#D92B6B]/30 bg-[#FDF2F6] px-4 py-2 text-xs sm:text-sm font-medium text-[#BE185D] hover:bg-[#FCE7F0] transition-colors cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5" />
                Preview UI in Demo Mode
              </button>
            )}

            <Link
              to="/"
              className="text-xs sm:text-sm font-medium text-zinc-600 hover:text-zinc-900 underline underline-offset-4"
            >
              Go Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
