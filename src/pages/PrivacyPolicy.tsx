import { Breadcrumb } from '../components/Breadcrumb';
import { SeoHead } from '../components/SeoHead';
import { SITE_CONFIG } from '../config/siteConfig';

export function PrivacyPolicy() {
  return (
    <>
      <SeoHead
        title="Privacy Policy"
        description="Read the InkyPinky privacy policy covering content delivery, browser storage, and external links."
        canonicalPath="/privacy-policy"
      />

      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Privacy Policy' }]} />

        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-900">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-zinc-500">Last updated: November 2026</p>

        <div className="inkypinky-prose mt-8">
          <p>
            At <strong>{SITE_CONFIG.name}</strong>, we respect reader privacy and keep data
            collection minimal. This page explains how information is handled when you browse our
            publication.
          </p>

          <h2>1. Content Delivery via Google Blogger API</h2>
          <p>
            Articles published on {SITE_CONFIG.name} are retrieved directly from Google Blogger
            using the official Blogger API v3. When your browser loads articles, standard web
            requests are sent to Google APIs and image hosts to display published content.
          </p>

          <h2>2. Local Browser Storage</h2>
          <p>
            We use temporary in-memory caching to reduce duplicate network requests while you
            navigate between pages. If you choose to toggle Demo Preview Mode during setup, that
            preference is stored temporarily in your browser&rsquo;s <code>sessionStorage</code>.
          </p>

          <h2>3. Contact &amp; Newsletter Forms</h2>
          <p>
            Information submitted through our contact or newsletter forms is only transmitted if a
            third-party form or email service endpoint has been explicitly configured by the site
            owner.
          </p>

          <h2>4. Third-Party Advertising (Adsterra &amp; Monetag)</h2>
          <p>
            When advertising is enabled by the site owner, {SITE_CONFIG.name} may display
            sponsored placements served by third-party advertising providers, including{' '}
            <strong>Adsterra</strong> and <strong>Monetag</strong>. These providers and their
            advertising partners may use cookies, web beacons, local storage, IP addresses, or
            similar technologies to serve, limit, and measure advertisements.
          </p>
          <p>
            Third-party advertising partners process data according to their own privacy policies.
            {SITE_CONFIG.name} does not sell your personal email or contact messages to advertising
            networks.
          </p>

          <h2>5. Cookies &amp; Consent Information</h2>
          <p>
            Cookies are small text files stored in your browser. Advertising cookies may be used to
            remember frequency caps, detect invalid traffic, or personalize ad delivery where
            permitted by applicable law.
          </p>
          <ul>
            <li>
              <strong>Browser Controls:</strong> You can block, restrict, or delete cookies at any
              time using your web browser&rsquo;s privacy settings.
            </li>
            <li>
              <strong>Regional Consent Requirements:</strong> Depending on your audience&rsquo;s
              location (for example, readers in the EEA, UK, Switzerland, or US states with
              privacy regulations) and your ad providers&rsquo; terms, you may be required to obtain
              explicit visitor consent via a Consent Management Platform (CMP) before loading
              non-essential advertising cookies or scripts.
            </li>
          </ul>

          <h2>6. External Links</h2>
          <p>
            Articles and advertisements may include links to external websites. We encourage readers
            to review the privacy practices of any third-party site they visit.
          </p>

          <h2>7. Questions</h2>
          <p>
            If you have any questions about this privacy policy, please contact us at{' '}
            <code>{SITE_CONFIG.contactEmail}</code>.
          </p>
        </div>
      </div>
    </>
  );
}
