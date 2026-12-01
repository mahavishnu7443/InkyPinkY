import { useState } from 'react';
import { AlertCircle, CheckCircle2, Info, Mail, Send } from 'lucide-react';
import { Breadcrumb } from '../components/Breadcrumb';
import { SeoHead } from '../components/SeoHead';
import { SITE_CONFIG } from '../config/siteConfig';

type FormStatus = 'idle' | 'submitting' | 'success' | 'error' | 'unconfigured';

export function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<FormStatus>('idle');
  const [feedback, setFeedback] = useState('');

  const contactEndpoint = (import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined)?.trim();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setStatus('error');
      setFeedback('Please complete all fields before submitting your message.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus('error');
      setFeedback('Please enter a valid email address.');
      return;
    }

    if (!contactEndpoint) {
      setStatus('unconfigured');
      setFeedback(
        `No backend form endpoint (VITE_CONTACT_ENDPOINT) is configured yet, so this message was not transmitted. To reach the editorial desk directly, email ${SITE_CONFIG.contactEmail} or connect a form service such as Formspree, Web3Forms, or a Vercel API route.`
      );
      return;
    }

    setStatus('submitting');
    setFeedback('');

    try {
      const response = await fetch(contactEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      setStatus('success');
      setFeedback('Your message has been delivered to the InkyPinky editorial desk.');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setStatus('error');
      setFeedback('We could not send your message right now. Please try again later.');
    }
  };

  return (
    <>
      <SeoHead
        title="Contact Us"
        description="Get in touch with the InkyPinky editorial team for story pitches, feedback, corrections, or collaboration inquiries."
        canonicalPath="/contact"
      />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Contact Us' }]} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D92B6B]">
              Get in Touch
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-900">
              Contact the Editorial Desk
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-zinc-600">
              Whether you have a story tip, thoughtful reader feedback, or a partnership inquiry,
              we would love to hear from you.
            </p>

            <div className="rounded-2xl border border-[#E7E2DA] bg-white p-6 space-y-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDF2F6] text-[#D92B6B]">
                  <Mail className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Direct Email
                  </p>
                  <p className="text-sm font-semibold text-zinc-900">{SITE_CONFIG.contactEmail}</p>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-zinc-500">
                Typical editorial response window: 2–3 business days.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8 shadow-xs space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#D92B6B] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#D92B6B] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Story pitch, feedback, or general inquiry"
                  className="w-full rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#D92B6B] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message here…"
                  className="w-full rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#D92B6B] focus:bg-white focus:outline-none"
                />
              </div>

              {status === 'success' && (
                <p
                  role="status"
                  className="flex items-start gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-800"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{feedback}</span>
                </p>
              )}

              {status === 'error' && (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs text-rose-800"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{feedback}</span>
                </p>
              )}

              {status === 'unconfigured' && (
                <p
                  role="status"
                  className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs leading-relaxed text-amber-900"
                >
                  <Info className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{feedback}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={status === 'submitting'}
                className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-6 py-3 text-sm font-semibold text-white hover:bg-[#D92B6B] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Send className="h-4 w-4" />
                {status === 'submitting' ? 'Sending…' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
