import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { blogPosts } from "@/data/blog";
import { BloggerPostView } from "../_components/blogger-post-view";
import { LegacyBlogPost } from "../_components/legacy-blog-post";
import { getAllPosts, getBlogInfo, getPostById } from "../_lib/blogger";
import {
  decodeHtmlEntities,
  getExcerpt,
  getPostImageUrl,
} from "../_lib/post-utils";

export const dynamicParams = false;

export async function generateStaticParams() {
  const legacyParams = blogPosts.map((post) => ({ id: post.slug }));
  const { items } = await getAllPosts();
  const bloggerParams = items.map((post) => ({ id: post.id }));

  return [...legacyParams, ...bloggerParams];
}

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const legacy = blogPosts.find((post) => post.slug === params.id);
  if (legacy) return {};

  const post = await getPostById(params.id);
  if (!post) {
    return { title: "Post not found" };
  }

  const blog = await getBlogInfo();
  const siteName = blog?.name?.trim() || "My Blog";
  const title = decodeHtmlEntities(post.title?.trim() ?? "") || "Untitled";
  const description = getExcerpt(post.content ?? "", 160) || undefined;
  const image = getPostImageUrl(post);
  const authors = post.author?.displayName ? [post.author.displayName] : [];

  return {
    title: `${title} | ${siteName}`,
    description,
    alternates: { canonical: `/blog/${post.id}` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/blog/${post.id}`,
      publishedTime: post.published,
      modifiedTime: post.updated,
      authors,
      tags: post.labels,
      ...(image ? { images: [{ url: image, alt: title }] } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: { id: string };
}) {
  const legacy = blogPosts.find((post) => post.slug === params.id);
  if (legacy) return <LegacyBlogPost post={legacy} />;

  const post = await getPostById(params.id);
  if (!post) notFound();

  return <BloggerPostView post={post} />;
}
