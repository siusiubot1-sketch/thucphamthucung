import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const post = await prisma.blogPost.findUnique({ where: { slug: params.slug } });
  if (!post) return { title: "Không tìm thấy bài viết" };
  return {
    title: post.title,
    description: post.excerpt ?? post.content.slice(0, 160),
    openGraph: post.cover ? { images: [post.cover] } : undefined,
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: { slug: string };
}) {
  const post = await prisma.blogPost.findUnique({ where: { slug: params.slug } });
  if (!post || !post.published) notFound();

  return (
    <article className="container-app max-w-3xl py-10">
      <Link
        href="/cam-nang"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-4" /> Cẩm nang
      </Link>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {post.tags.map((t) => (
          <Badge key={t} variant="secondary">
            {t}
          </Badge>
        ))}
      </div>
      <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
        {post.title}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {formatDate(post.createdAt)}
      </p>

      {post.cover && (
        <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-3xl bg-muted/40 shadow-soft">
          <Image src={post.cover} alt={post.title} fill className="object-cover" priority />
        </div>
      )}

      <div className="prose-pawfood mt-8 whitespace-pre-line text-base leading-relaxed text-foreground/90">
        {post.content}
      </div>
    </article>
  );
}
