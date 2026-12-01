import type { Article, BlogInfo } from '../types/blogger';
import { mapBloggerBlogInfo, mapBloggerPostToArticle } from '../utils/bloggerMapper';
import type { BloggerBlogResponse, BloggerPostRaw } from '../types/blogger';

/**
 * Isolated Demo Mode dataset used ONLY when explicitly activated for UI preview
 * before Google Blogger API v3 credentials are configured.
 * Never mixed with production Blogger API responses.
 */
const DEMO_BLOG_RAW: BloggerBlogResponse = {
  id: 'demo-blog-inkypinky',
  name: 'InkyPinky Magazine (Demo Preview)',
  description: 'A World of Ideas, Stories and Discoveries — Sample Editorial Preview.',
  url: 'https://inkypinky.vercel.app',
  posts: { totalItems: 8 },
  locale: { language: 'en', country: 'US' },
};

const DEMO_POSTS_RAW: BloggerPostRaw[] = [
  {
    id: '9000000000000000001',
    title: 'Why Slow Reading Still Shapes Deep Thinking in an Accelerated Web',
    published: '2026-11-24T09:00:00Z',
    updated: '2026-11-25T11:30:00Z',
    url: 'https://inkypinky.blogspot.com/2026/11/why-slow-reading-shapes-deep-thinking.html',
    labels: ['Education', "Editor's Picks", 'Lifestyle'],
    author: {
      id: 'demo-author-1',
      displayName: 'Elena Vance',
    },
    content: `
      <p>Every morning, millions of readers skim dozens of headlines before finishing a single paragraph. Yet the ideas that stay with us—the ones that alter how we solve problems or empathize with others—almost always arrive through unhurried, attentive reading.</p>
      <img src="https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80" alt="Fountain pen resting on an open notebook" />
      <h2>The Cognitive Rhythm of Long-Form Stories</h2>
      <p>Neuroscience and education researchers have repeatedly observed that deep reading recruits networks for critical analysis, memory consolidation, and perspective-taking. When we slow down enough to follow an argument from premise to evidence, we build mental models rather than collecting fragments.</p>
      <blockquote>Good editorial writing does not compete with noise; it creates a quiet room where curiosity can breathe.</blockquote>
      <h3>Three Practical Habits for Better Focus</h3>
      <ul>
        <li><strong>Batch your curiosity:</strong> Save thoughtful essays for a dedicated twenty-minute morning or evening window.</li>
        <li><strong>Read with a pen nearby:</strong> Summarizing a key takeaway in two sentences cements understanding far better than highlighting alone.</li>
        <li><strong>Follow topics across disciplines:</strong> Pairing technology with history or science reveals connections single-beat feeds miss.</li>
      </ul>
      <p>At InkyPinky, every story is designed with generous margins, calm typography, and clear structure so the words—and your thoughts—take center stage.</p>
    `,
  },
  {
    id: '9000000000000000002',
    title: 'Inside Edge Computing: How Local-First Software Is Returning Speed to the Browser',
    published: '2026-11-21T14:15:00Z',
    updated: '2026-11-21T14:15:00Z',
    url: 'https://inkypinky.blogspot.com/2026/11/inside-edge-computing-local-first.html',
    labels: ['Technology', "Editor's Picks"],
    author: {
      id: 'demo-author-2',
      displayName: 'Marcus Chen',
    },
    content: `
      <p>For over a decade, web applications traded instant responsiveness for centralized convenience. Click a button, wait for a distant server round-trip, watch a spinner. A new generation of architectures is reversing that trade-off.</p>
      <img src="https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80" alt="Close up of modern circuit architecture" />
      <h2>What Local-First Really Means</h2>
      <p>Local-first apps keep an authoritative working state close to the user, syncing quietly in the background. Combined with edge caching and lightweight static shells, interactions feel immediate even on congested mobile networks.</p>
      <table>
        <thead>
          <tr><th>Architecture</th><th>Perceived Latency</th><th>Offline Resilience</th></tr>
        </thead>
        <tbody>
          <tr><td>Traditional SSR</td><td>150–450 ms</td><td>Limited</td></tr>
          <tr><td>Edge-Cached SPA</td><td>40–120 ms</td><td>Moderate</td></tr>
          <tr><td>Local-First Sync</td><td>&lt; 16 ms</td><td>Full</td></tr>
        </tbody>
      </table>
      <p>The result is software that respects human attention—fast, resilient, and remarkably simple to maintain.</p>
    `,
  },
  {
    id: '9000000000000000003',
    title: 'Bioluminescent Oceans: The Hidden Chemistry Lighting Up Midnight Tides',
    published: '2026-11-18T08:30:00Z',
    updated: '2026-11-18T08:30:00Z',
    url: 'https://inkypinky.blogspot.com/2026/11/bioluminescent-oceans-hidden-chemistry.html',
    labels: ['Science', 'Travel'],
    author: {
      id: 'demo-author-3',
      displayName: 'Dr. Priya Nair',
    },
    content: `
      <p>Along certain quiet coastlines after dusk, a gentle wave breaks in electric sapphire. This phenomenon—marine bioluminescence—is not magic, but one of evolution's most refined biochemical reactions.</p>
      <img src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80" alt="Ocean waves along twilight shore" />
      <h2>Luciferin and Luciferase in Action</h2>
      <p>Microscopic dinoflagellates emit light when mechanical motion triggers an enzyme-catalyzed oxidation of luciferin. Nearly all the energy becomes visible blue light with almost zero wasted heat—a cold glow researchers study for medical imaging.</p>
    `,
  },
  {
    id: '9000000000000000004',
    title: 'The Quiet Economics of Independent Niche Publications',
    published: '2026-11-15T10:00:00Z',
    updated: '2026-11-15T10:00:00Z',
    url: 'https://inkypinky.blogspot.com/2026/11/quiet-economics-independent-publications.html',
    labels: ['Business', "Editor's Picks"],
    author: {
      id: 'demo-author-1',
      displayName: 'Elena Vance',
    },
    content: `
      <p>Chasing massive ad-driven traffic often forces editorial teams into shallow clickbait. By contrast, small focused publications thrive on trust, clear voice, and sustainable operating costs.</p>
      <img src="https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1200&q=80" alt="Editorial desk with coffee and fountain pen" />
      <h2>Low Overhead, High Editorial Focus</h2>
      <p>Pairing a lightweight CMS like Google Blogger with static edge delivery eliminates server maintenance while preserving full creative ownership over design and reader experience.</p>
    `,
  },
  {
    id: '9000000000000000005',
    title: 'Designing a Morning Ritual Around Paper, Coffee, and Unhurried Curiosity',
    published: '2026-11-12T07:45:00Z',
    updated: '2026-11-12T07:45:00Z',
    url: 'https://inkypinky.blogspot.com/2026/11/morning-ritual-paper-coffee.html',
    labels: ['Lifestyle'],
    author: {
      id: 'demo-author-4',
      displayName: 'Sora Takahashi',
    },
    content: `
      <p>Before notifications arrive, the first thirty minutes of the day set the emotional tone for everything that follows. Writing three lines in a physical notebook clarifies priorities faster than any checklist app.</p>
      <img src="https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=1200&q=80" alt="Minimalist desk with journal and coffee cup" />
      <p>Small rituals create continuity across busy weeks, anchoring creativity in calm repetition.</p>
    `,
  },
  {
    id: '9000000000000000006',
    title: 'How Independent Cinema Soundtracks Are Redefining Modern Storytelling',
    published: '2026-11-09T16:20:00Z',
    updated: '2026-11-09T16:20:00Z',
    url: 'https://inkypinky.blogspot.com/2026/11/independent-cinema-soundtracks.html',
    labels: ['Entertainment'],
    author: {
      id: 'demo-author-5',
      displayName: 'Julian Brooks',
    },
    content: `
      <p>Instead of sweeping orchestral swells, today's most memorable films often lean on intimate acoustic textures, tape loops, and deliberate silence to carry emotional weight.</p>
      <img src="https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80" alt="Studio microphone and warm acoustic light" />
      <p>Sound design has moved from background accompaniment to co-narrator.</p>
    `,
  },
  {
    id: '9000000000000000007',
    title: 'Public Libraries Are Becoming Neighborhood Innovation Studios',
    published: '2026-11-05T11:10:00Z',
    updated: '2026-11-05T11:10:00Z',
    url: 'https://inkypinky.blogspot.com/2026/11/public-libraries-innovation-studios.html',
    labels: ['News', 'Education'],
    author: {
      id: 'demo-author-2',
      displayName: 'Marcus Chen',
    },
    content: `
      <p>Across cities large and small, municipal libraries are pairing traditional book collections with community podcast booths, coding workshops, and digital literacy clinics—free to every resident.</p>
      <img src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1200&q=80" alt="Sunlight streaming across library bookshelves" />
      <p>In an era of paywalled spaces, the modern library remains an irreplaceable civic commons.</p>
    `,
  },
  {
    id: '9000000000000000008',
    title: 'Forty-Eight Hours in Kyoto’s Quiet Bookshop Neighborhoods',
    published: '2026-11-01T09:00:00Z',
    updated: '2026-11-01T09:00:00Z',
    url: 'https://inkypinky.blogspot.com/2026/11/kyoto-quiet-bookshop-neighborhoods.html',
    labels: ['Travel', 'Lifestyle'],
    author: {
      id: 'demo-author-4',
      displayName: 'Sora Takahashi',
    },
    content: `
      <p>Step two blocks away from Kyoto's busiest avenues and the pace drops to bicycle bells, cedar rain eaves, and tiny independent bookshops curated by lifelong collectors.</p>
      <img src="https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80" alt="Quiet traditional street in Kyoto" />
      <p>Traveling slowly lets a city reveal its everyday rhythm rather than just its landmarks.</p>
    `,
  },
];

export function getDemoBlogInfo(): BlogInfo {
  return mapBloggerBlogInfo(DEMO_BLOG_RAW);
}

export function getDemoArticles(): Article[] {
  return DEMO_POSTS_RAW.map(mapBloggerPostToArticle);
}
