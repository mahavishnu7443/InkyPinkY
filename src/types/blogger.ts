export interface BloggerImageRaw {
  url: string;
}

export interface BloggerAuthorRaw {
  id?: string;
  displayName?: string;
  url?: string;
  image?: {
    url?: string;
  };
}

export interface BloggerPostRaw {
  kind?: string;
  id: string;
  blog?: {
    id: string;
  };
  published: string;
  updated?: string;
  url: string;
  selfLink?: string;
  title: string;
  content?: string;
  author?: BloggerAuthorRaw;
  labels?: string[];
  images?: BloggerImageRaw[];
  replies?: {
    totalItems?: string;
  };
}

export interface BloggerPostsListResponse {
  kind?: string;
  nextPageToken?: string;
  items?: BloggerPostRaw[];
}

export interface BloggerBlogResponse {
  kind?: string;
  id: string;
  name: string;
  description?: string;
  published?: string;
  updated?: string;
  url: string;
  posts?: {
    totalItems?: number;
  };
  locale?: {
    language?: string;
    country?: string;
  };
}

export interface ArticleCategory {
  name: string;
  slug: string;
}

export interface ArticleAuthor {
  id?: string;
  displayName: string;
  imageUrl?: string;
  profileUrl?: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  contentHtml: string;
  publishedAt: string;
  updatedAt: string;
  formattedDate: string;
  readingTimeMinutes: number;
  featuredImage: string;
  hasCustomImage: boolean;
  labels: string[];
  categories: ArticleCategory[];
  primaryCategory: ArticleCategory | null;
  author: ArticleAuthor;
  bloggerUrl: string;
}

export interface BlogInfo {
  id: string;
  name: string;
  description: string;
  url: string;
  totalPosts?: number;
  language?: string;
}

export interface PaginatedArticles {
  articles: Article[];
  nextPageToken?: string;
}

export type BloggerErrorCode =
  | 'MISSING_API_KEY'
  | 'MISSING_BLOG_ID'
  | 'INVALID_API_KEY'
  | 'BLOG_NOT_FOUND'
  | 'POST_NOT_FOUND'
  | 'QUOTA_EXCEEDED'
  | 'NETWORK_ERROR'
  | 'HTTP_ERROR';

export interface CategoryDefinition {
  name: string;
  slug: string;
  bloggerLabel: string;
  description: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  iconName:
    | 'Cpu'
    | 'GraduationCap'
    | 'Atom'
    | 'Sparkles'
    | 'Clapperboard'
    | 'Newspaper'
    | 'Briefcase'
    | 'Compass';
}
