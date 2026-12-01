import { useState } from 'react';
import { CheckCircle2, Info, Mail, AlertCircle } from 'lucide-react';

type NewsletterStatus = 'idle' | 'submitting' | 'success' | 'error' | 'unconfigured';

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<NewsletterStatus>('idle');
  const [feedback, setFeedback] = useState('');

  const newsletterEndpoint = (import.meta.env.VITE_NEWSLETTER_ENDPOINT as string | undefined)?.trim();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();

    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus('error');
      setFeedback('Please enter a valid email address.');
      return;
    }

    if (!newsletterEndpoint) {
      setStatus('unconfigured');
      setFeedback(
        'Newsletter delivery is not connected yet. Configure VITE_NEWSLETTER_ENDPOINT (for example Formspree, Buttondown, or a custom API) to accept live subscriptions.'
      );
      return;
    }

    setStatus('submitting');
    setFeedback('');

    try {
      const response = await fetch(newsletterEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ email: trimmed }),
      });

      if (!response.ok) {
        throw new Error(`Subscription service returned HTTP ${response.status}`);
      }

      setStatus('success');
      setFeedback('Thank you for subscribing to the InkyPinky editorial digest.');
      setEmail('');
    } catch {
      setStatus('error');
      setFeedback('Unable to complete subscription right now. Please try again shortly.');
    }
  };

  return (
    <section
      aria-labelledby="newsletter-heading"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16"
    >
      <div className="relative overflow-hidden rounded-3xl border border-[#E7E2DA] bg-white px-6 py-10 sm:px-12 sm:py-14 shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FDF2F6] px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#BE185D]">
              <Mail className="h-3.5 w-3.5" />
              Editorial Dispatch
            </span>
            <h2
              id="newsletter-heading"
              className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900"
            >
              Thoughtful stories, delivered thoughtfully.
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-zinc-600 max-w-xl">
              Join our reader list for curated essays, explainers, and weekend reading picks across
              science, technology, and culture. Zero noise, easy opt-out.
            </p>
          </div>

          <div className="lg:col-span-5">
            <form onSubmit={handleSubmit} noValidate className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status !== 'idle') setStatus('idle');
                  }}
                  placeholder="you@example.com"
                  required
                  className="flex-1 rounded-full border border-[#E7E2DA] bg-[#FAF8F5] px-5 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#D92B6B] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="shrink-0 rounded-full bg-zinc-900 px-6 py-3 text-sm font-semibold text-white hover:bg-[#D92B6B] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {status === 'submitting' ? 'Subscribing…' : 'Subscribe'}
                </button>
              </div>

              {status === 'success' && (
                <p
                  role="status"
                  className="flex items-start gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs text-emerald-800"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{feedback}</span>
                </p>
              )}

              {status === 'error' && (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-800"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{feedback}</span>
                </p>
              )}

              {status === 'unconfigured' && (
                <p
                  role="status"
                  className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900"
                >
                  <Info className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{feedback}</span>
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
