# InkyPinky — A World of Ideas, Stories and Discoveries

**InkyPinky** is a modern, responsive, multi-category online magazine and blogging platform powered by **Google Blogger** as its Content Management System (CMS) and **React + Vite + Tailwind CSS** on the frontend.

Publish, edit, categorize, and manage every article directly inside your Google Blogger dashboard — InkyPinky retrieves and renders your stories dynamically via the **Google Blogger API v3**.

---

## Key Features

- **Google Blogger API v3 CMS Integration**: Dynamically retrieves blog info, published posts, individual articles, label-filtered categories, and full-text search results.
- **Editorial Magazine Design**: Warm paper palette (`#FAF8F5`), deep charcoal typography (`#18181B`), tasteful InkyPinky pink accents (`#D92B6B`), custom fountain pen nib logo & favicon, and responsive layouts across desktop, tablet, and mobile.
- **Collision-Free Clean Article URLs**: Routes like `/article/article-title--b...` deterministically map back to the exact Blogger Post ID, guaranteeing zero collisions even if two posts share the same title, and seamless cold-load refreshes.
- **Safe Rich-Text Rendering**: Sanitizes Blogger HTML with DOMPurify while preserving headings, paragraphs, bold/italic text, lists, links, images, blockquotes, and responsive tables.
- **Category Pages & Search**: Dedicated `/category/:slug` pages mapped to Blogger labels (`Technology`, `Education`, `Science`, `Lifestyle`, `Entertainment`, `News`, `Business`, `Travel`, plus custom labels) and live `/search` powered by Blogger's search endpoint.
- **Vercel-Ready SEO Strategy**: Client-side dynamic metadata + JSON-LD (`Article` & `BreadcrumbList`), dynamic `/sitemap.xml` (`/api/sitemap`), crawler meta injection (`/api/seo`), and optional build-time static prerendering when Blogger credentials are provided during build.
- **Isolated Demo Preview Mode**: If you haven't connected Google Blogger credentials yet, you can click **Preview UI in Demo Mode** from the setup card to inspect the layout with sample articles without mixing fake data into production API calls.

---

## Project Structure

```text
inkypinky/
├── api/
│   ├── seo.js                  # Vercel crawler metadata & Open Graph / JSON-LD injector
│   └── sitemap.js              # Dynamic /sitemap.xml endpoint backed by Blogger API v3
├── public/
│   ├── favicon.svg             # Fountain pen nib favicon
│   ├── robots.txt
│   └── images/
│       └── default-article.svg # Editorial fallback cover image
├── scripts/
│   └── generate-seo-assets.mjs # Post-build sitemap & optional static article prerenderer
├── src/
│   ├── components/             # Reusable UI (Navbar, Footer, BrandLogo, HeroSection, etc.)
│   ├── config/siteConfig.ts    # Branding, categories, and configurable labels
│   ├── context/                # DemoModeContext
│   ├── data/demoPosts.ts       # Isolated demo preview dataset
│   ├── hooks/useBlogger.ts     # Reusable async query hook
│   ├── pages/                  # Home, Blog, ArticleDetails, Category, Search, About, Contact, PrivacyPolicy
│   ├── services/bloggerApi.ts  # Official Google Blogger API v3 client + caching + error handling
│   ├── styles/index.css        # Tailwind CSS v4 + editorial prose styling
│   ├── tests/inkypinky.test.ts # Unit & API integration tests
│   ├── types/blogger.ts        # TypeScript interfaces
│   └── utils/                  # Slug encoding, HTML sanitization, SEO & Blogger mappers
├── .env.example
├── .gitignore
├── package.json
├── vercel.json                 # SPA routing fallback + crawler SEO rewrites
└── vite.config.ts
```

---

## Step-by-Step Setup Guide (Beginner-Friendly)

### 1. Create Your Google Blogger Blog

1. Visit [https://www.blogger.com](https://www.blogger.com) and sign in with your Google account.
2. Click **Create New Blog** (or select your existing blog).
3. Choose a blog title (for example, *InkyPinky*) and address (`yourblog.blogspot.com`).
4. Write and **Publish** at least one post, add an image inside the post, and add a **Label** (such as `Technology`, `Science`, or `Editor's Picks`) in the right-hand post settings panel.

### 2. Find Your Blogger Blog ID

1. Open your Blogger dashboard at [https://www.blogger.com](https://www.blogger.com).
2. Look at the browser address bar. It will look like:
   `https://www.blogger.com/blog/posts/1234567890123456789`
3. That long number at the end (`1234567890123456789`) is your **Blogger Blog ID**.

### 3. Enable Google Blogger API v3 & Create an API Key

1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project (e.g., `InkyPinky Blog`) or select an existing project.
3. In the left menu, go to **APIs & Services → Library**.
4. Search for **Blogger API v3**, select it, and click **Enable**.
5. Go to **APIs & Services → Credentials**, click **+ Create Credentials → API Key**.
6. Copy the generated API key.

### 4. Restrict Your API Key (Important Security Step)

Because Vite bundles `VITE_*` variables into browser code, your Blogger API key is a **public browser key** (read-only access to public blog posts). Never place OAuth client secrets or private credentials in Vite environment variables.

Lock down your API key in Google Cloud Console:
1. Click **Edit API key** next to your newly created key.
2. Under **Application restrictions**, select **Websites (HTTP referrers)** and add:
   - `http://localhost:5173/*` (for local Vite dev)
   - `https://your-domain.vercel.app/*` (and any custom domain)
3. Under **API restrictions**, select **Restrict key** and choose **Blogger API v3** only.
4. Click **Save**.

> **Note on Authenticated Operations:** Reading published posts requires only a restricted public API key. Operations like creating, editing, or viewing private drafts require OAuth 2.0 and must be handled by a secure backend server — never expose OAuth secrets in the frontend.

### 5. Configure Environment Variables Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
3. Edit `.env.local` with your real credentials:
   ```env
   VITE_BLOGGER_API_KEY=AIzaSyYourRealApiKeyHere
   VITE_BLOGGER_BLOG_ID=1234567890123456789
   VITE_SITE_URL=https://your-site.vercel.app
   VITE_EDITORS_PICKS_LABEL=Editor's Picks
   ```
   *(Do not commit `.env.local` to GitHub — it is already ignored in `.gitignore`.)*
4. Start the development server:
   ```bash
   npm run dev
   ```

### 6. Deploy to GitHub & Vercel

1. Push your project to a GitHub repository (verify `.env.local` is not tracked).
2. Log in to [Vercel](https://vercel.com) and click **Add New → Project**.
3. Import your GitHub repository. Vercel automatically detects Vite and `vercel.json`.
4. Open **Settings → Environment Variables** in Vercel and add:
   - `VITE_BLOGGER_API_KEY` = your Google Blogger API key
   - `VITE_BLOGGER_BLOG_ID` = your 19-digit Blogger Blog ID
   - `VITE_SITE_URL` = your production Vercel URL (e.g. `https://inkypinky.vercel.app`)
   - *(Optional, for Vercel serverless SEO routes `/api/seo` and `/api/sitemap`)*: If your API key uses strict HTTP referrer restrictions, browser requests from your site will succeed, while server-to-Google requests from `/api/seo` and `/api/sitemap` do not send a browser `Referer` header. Either create a second server-only key restricted to **Blogger API v3** (without HTTP referrer restriction) stored as `BLOGGER_API_KEY` in Vercel (never prefixed with `VITE_`), or keep `VITE_BLOGGER_API_KEY` unrestricted by referrer if appropriate.
5. Click **Deploy**.
6. Refreshing any deep link such as `/article/your-post--b...` or `/category/technology` works without 404 errors thanks to the SPA rewrite rules in `vercel.json`.

---

## Optional Integrations (Newsletter & Contact Form)

Both the Newsletter component and Contact Us form are ready for real service integration without misleading visitors:
- Add `VITE_NEWSLETTER_ENDPOINT` (e.g., Formspree or Buttondown endpoint) to enable live newsletter signups.
- Add `VITE_CONTACT_ENDPOINT` (e.g., Formspree or Web3Forms endpoint) to enable live contact message delivery.

---

## Running Tests & Production Build

```bash
# Run unit & API service tests
npm test

# Typecheck + production build + SEO asset generation
npm run build
```

---

## How to Enable Adsterra and Monetag on InkyPinky

InkyPinky includes a modular, opt-in advertising architecture ([AdManager.tsx](src/components/ads/AdManager.tsx), [AdSlot.tsx](src/components/ads/AdSlot.tsx), [AdsterraAd.tsx](src/components/ads/AdsterraAd.tsx), [MonetagAd.tsx](src/components/ads/MonetagAd.tsx), and [adConfig.ts](src/config/adConfig.ts)). **Both networks are disabled by default**, and no fake ads or scripts load until you supply official publisher codes.

> **Important Security & Privacy Note:** Variables prefixed with `VITE_` are bundled into public browser code by Vite. Only place public browser-side ad script URLs, banner keys, and zone IDs in `VITE_*` variables—never place account passwords, private login tokens, or secret API keys in them. Depending on your audience and network policies, you may also need a Consent Management Platform (CMP) / cookie banner before loading non-essential ad scripts.

### 1. Register as a Publisher with Adsterra
1. Visit the official Adsterra website and sign up for a **Publisher** account.
2. Confirm your email address and complete your publisher profile in the dashboard.

### 2. Add and Verify Your Website on Adsterra
1. In your Adsterra dashboard, open **Websites → Add Website**.
2. Enter your deployed InkyPinky domain (for example, `https://your-site.vercel.app`) and select the website category that best matches your blog.
3. Follow any verification or review steps shown inside your Adsterra dashboard (approval criteria and review times are determined by Adsterra).

### 3. Obtain Official Adsterra Ad Codes
1. Once your website is approved in Adsterra, click **Add Unit** on your website entry.
2. Choose non-intrusive editorial formats compatible with InkyPinky, such as **Banner** (for example `728x90` or `300x250`) or **Native Banner**.
3. Copy the official snippet details generated by Adsterra:
   - For **Banner (`atOptions`)**: note the `key`, `width`, `height`, and the `<script src="...">` URL (`invoke.js`).
   - For **Native Banner**: note the `<div id="...">` container ID and the `<script src="...">` URL.

### 4. Register with Monetag
1. Visit the official Monetag website and create a **Publisher** account.
2. Verify your account email and sign in to the Monetag publisher dashboard.

### 5. Verify Your Website and Obtain Official Monetag Codes
1. In Monetag, go to **Sites → Add Site** and enter your InkyPinky website URL.
2. Complete site ownership verification using one of Monetag's official methods:
   - **Meta tag method**: Copy the `content` token from `<meta name="monetag" content="...">` and set `VITE_MONETAG_META_TOKEN=<your_token>` (InkyPinky's `AdManager` injects it automatically into `<head>`).
   - **Verification file method**: Place the HTML verification file downloaded from Monetag inside the `public/` folder of this repository and deploy.
3. Create an ad zone using formats compatible with your editorial layout (for example, in-page / banner / vignette zones; InkyPinky does **not** automatically enable Popunder or OnClick formats).
4. Copy the official script `src` URL (and `data-zone` ID if included in the tag) from your Monetag zone instructions.

### 6. Where to Paste Each Official Code in the Project
All six placements are configured via environment variables (listed in `.env.example`) and read centrally by `src/config/adConfig.ts`:
- `HOME_MID` — Homepage between Latest Articles and Explore Categories
- `HOME_BOTTOM` — Homepage near the bottom (above Newsletter)
- `ARTICLE_MID` — Mid-article break between top-level sections on `/article/:slug`
- `ARTICLE_BOTTOM` — After the full article on `/article/:slug`
- `SIDEBAR_DESKTOP` — Sticky desktop-only sidebar on `/article/:slug` (hidden on mobile/tablet)
- `FOOTER_TOP` — Above the site footer

For **Adsterra**, set the corresponding variables in `.env.local` (for local testing) or Vercel (for production):
```env
VITE_ADSTERRA_HOME_MID_SRC=https://your-official-adsterra-script-url
VITE_ADSTERRA_HOME_MID_KEY=your_official_adsterra_banner_key
VITE_ADSTERRA_HOME_MID_WIDTH=728
VITE_ADSTERRA_HOME_MID_HEIGHT=90
```
*(For Native Banner units without a `key`, set `VITE_ADSTERRA_<SLOT>_SRC` and `VITE_ADSTERRA_<SLOT>_CONTAINER_ID` instead.)*

For **Monetag**, set the corresponding variables for each placement you want Monetag to fill:
```env
VITE_MONETAG_META_TOKEN=your_verification_token_if_used
VITE_MONETAG_ARTICLE_BOTTOM_SRC=https://your-official-monetag-script-url
VITE_MONETAG_ARTICLE_BOTTOM_ZONE_ID=your_official_zone_id
```

### 7. How to Enable or Disable Each Network (and Placements)
- Enable or disable **Adsterra** globally: `VITE_ADSTERRA_ENABLED=true` or `false`.
- Enable or disable **Monetag** globally: `VITE_MONETAG_ENABLED=true` or `false`.
- Disable a single placement without removing its code: `VITE_AD_PLACEMENT_SIDEBAR_DESKTOP=false`.
- Choose which network fills a placement when both have codes configured: `VITE_AD_NETWORK_HOME_MID=monetag` (or `adsterra`).

> **Local Layout Testing Without Live Ads:** In local development (`npm run dev`), set `VITE_ENABLE_AD_PLACEHOLDERS=true` in `.env.local` to preview placement spacing with safe wireframe boxes. This setting is strictly ignored in production builds (`npm run build`).

### 8. How to Configure Vercel
1. Open your project in the **Vercel Dashboard → Settings → Environment Variables**.
2. Add your chosen `VITE_ADSTERRA_*`, `VITE_MONETAG_*`, and `VITE_AD_*` variables for **Production** (and Preview if desired).
3. **Redeploy** the project whenever you add or change environment variables—Vite bakes `VITE_*` variables into the client bundle at build time, so changes will not take effect until a new deployment completes.

### 9. How to Test Advertisements After Deployment
1. Open your deployed Vercel URL on both desktop and mobile (or incognito mode with any browser ad blocker temporarily paused).
2. Confirm that Blogger articles, search, category filters, and navigation load normally.
3. Inspect the homepage (`HOME_MID`, `HOME_BOTTOM`), a long article (`ARTICLE_MID`, `ARTICLE_BOTTOM`, and `SIDEBAR_DESKTOP` on wide desktop screens), and the area above the footer (`FOOTER_TOP`).
4. Open browser **DevTools → Network** and verify your official Adsterra/Monetag script URLs load once per placement with `200` status and zero JavaScript console errors.

### 10. Troubleshooting Ads That Do Not Appear
- **Forgot to redeploy on Vercel**: Environment variable updates require triggering a fresh Vercel deployment.
- **Master switch still `false`**: Ensure `VITE_ADSTERRA_ENABLED=true` and/or `VITE_MONETAG_ENABLED=true` is set.
- **Browser ad blocker / privacy shield**: Extensions such as uBlock Origin or Brave Shields block ad network scripts during testing.
- **Site or zone pending approval**: Newly added sites or ad zones may return empty responses until approved inside your Adsterra or Monetag dashboard.
- **Short articles (`ARTICLE_MID`)**: Mid-article ads intentionally require at least 4 content blocks so short posts are never awkwardly split.
- **Smaller viewports (`SIDEBAR_DESKTOP`)**: The desktop sidebar ad is intentionally hidden below `xl` (`1280px`) breakpoints to protect reading width.
