const BLOGGER_API_ROOT = "https://www.googleapis.com/blogger/v3";

export const DEFAULT_MAX_RESULTS = 12;

const MAX_RESULTS_PER_PAGE = 100;
const MAX_PAGES = 100;

export interface BloggerImage {
  url: string;
}

export interface BloggerAuthor {
  id?: string;
  displayName: string;
  url?: string;
  image?: BloggerImage;
}

export interface BloggerLocation {
  name?: string;
  lat?: number;
  lng?: number;
  span?: string;
}

export interface BloggerPost {
  id: string;
  published: string;
  updated: string;
  url: string;
  selfLink?: string;
  title: string;
  content: string;
  author: BloggerAuthor;
  replies?: { totalItems?: string; selfLink?: string };
  labels?: string[];
  images?: BloggerImage[];
  location?: BloggerLocation;
  etag?: string;
}

export interface BloggerBlog {
  id: string;
  name: string;
  description?: string;
  url: string;
  published?: string;
  updated?: string;
  posts?: { totalItems?: number };
  locale?: { language?: string; country?: string; variant?: string };
}

export interface BloggerPostsPage {
  items: BloggerPost[];
  nextPageToken?: string;
}

interface BloggerPostsResponse {
  items?: BloggerPost[];
  nextPageToken?: string;
  etag?: string;
}

export interface GetPostsOptions {
  pageToken?: string;
  maxResults?: number;
  label?: string;
}

function getCredentials() {
  return {
    apiKey: process.env.BLOGGER_API_KEY?.trim(),
    blogId: process.env.BLOGGER_BLOG_ID?.trim(),
  };
}

export function isBloggerConfigured(): boolean {
  const { apiKey, blogId } = getCredentials();
  return Boolean(apiKey && blogId);
}

async function requestBlogger(path: string): Promise<Response> {
  const url = `${BLOGGER_API_ROOT}${path}`;
  try {
    if (process.env.NODE_ENV === "development") {
      return await fetch(url, {
        headers: { Accept: "application/json" },
        cache: "no-store",
      });
    }

    return await fetch(url, {
      headers: { Accept: "application/json" },
      next: { revalidate: false },
    });
  } catch {
    throw new Error("Could not reach the Blogger API");
  }
}

function assertOk(response: Response): void {
  if (!response.ok) {
    throw new Error(`Blogger API request failed with status ${response.status}`);
  }
}

export async function getPosts(
  options: GetPostsOptions = {},
): Promise<BloggerPostsPage> {
  const { apiKey, blogId } = getCredentials();
  if (!apiKey || !blogId) {
    return { items: [] };
  }

  const params = new URLSearchParams({
    key: apiKey,
    fetchBodies: "true",
    fetchImages: "true",
    maxResults: String(options.maxResults ?? DEFAULT_MAX_RESULTS),
  });

  if (options.pageToken) params.set("pageToken", options.pageToken);
  if (options.label) params.set("labels", options.label);

  const response = await requestBlogger(
    `/blogs/${encodeURIComponent(blogId)}/posts?${params.toString()}`,
  );
  assertOk(response);

  const data = (await response.json()) as BloggerPostsResponse;
  return {
    items: data.items ?? [],
    ...(data.nextPageToken ? { nextPageToken: data.nextPageToken } : {}),
  };
}

export async function getAllPosts(): Promise<BloggerPostsPage> {
  const firstPage = await getPosts({ maxResults: MAX_RESULTS_PER_PAGE });
  if (!firstPage.nextPageToken) return firstPage;

  const items = [...firstPage.items];
  let pageToken: string | undefined = firstPage.nextPageToken;

  for (let page = 1; page < MAX_PAGES && pageToken; page += 1) {
    const nextPage = await getPosts({
      maxResults: MAX_RESULTS_PER_PAGE,
      pageToken,
    });
    items.push(...nextPage.items);
    pageToken = nextPage.nextPageToken;
  }

  return { items };
}

export async function getPostById(postId: string): Promise<BloggerPost | null> {
  if (!/^\d+$/.test(postId)) return null;

  const { apiKey, blogId } = getCredentials();
  if (!apiKey || !blogId) return null;

  const response = await requestBlogger(
    `/blogs/${encodeURIComponent(blogId)}/posts/${encodeURIComponent(postId)}?key=${encodeURIComponent(apiKey)}`,
  );

  if (response.status === 404) return null;
  assertOk(response);

  return (await response.json()) as BloggerPost;
}

export async function getBlogInfo(): Promise<BloggerBlog | null> {
  const { apiKey, blogId } = getCredentials();
  if (!apiKey || !blogId) return null;

  const response = await requestBlogger(
    `/blogs/${encodeURIComponent(blogId)}?key=${encodeURIComponent(apiKey)}`,
  );

  if (response.status === 404) return null;
  assertOk(response);

  return (await response.json()) as BloggerBlog;
}
