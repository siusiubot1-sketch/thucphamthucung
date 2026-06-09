import { prisma } from "@/lib/prisma";
import { BlogManager } from "@/components/admin/blog-manager";

export const dynamic = "force-dynamic";

export default async function AdminBlogPage() {
  const posts = await prisma.blogPost.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <BlogManager
      posts={posts.map((p) => ({
        id: p.id,
        title: p.title,
        slug: p.slug,
        excerpt: p.excerpt,
        content: p.content,
        cover: p.cover,
        tags: p.tags,
        published: p.published,
        createdAt: p.createdAt.toISOString(),
      }))}
    />
  );
}
