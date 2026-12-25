import type { Metadata } from "next";
import BlogPostPage from "../../components/blog/BlogPostPage";
import "../../components/blog/blog-post.css";

export const metadata: Metadata = { title: "PAPAYA Journal", description: "Stories, recipes and inspiration from PAPAYA." };

export default async function BlogArticleRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <BlogPostPage slug={slug} />;
}
