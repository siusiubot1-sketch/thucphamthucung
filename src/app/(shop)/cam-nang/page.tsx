import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Cẩm nang chăm sóc thú cưng",
  description: "Kiến thức, mẹo chăm sóc & dinh dưỡng cho chó mèo và thú cưng.",
};

export default async function BlogListPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="container-app py-10">
      <div className="mb-8 text-center">
        <h1 className="font-display text-3xl font-extrabold sm:text-4xl">
          Cẩm nang thú cưng 📖
        </h1>
        <p className="mt-2 text-muted-foreground">
          Kiến thức & mẹo chăm sóc bé cưng khỏe mạnh, hạnh phúc.
        </p>
      </div>

      {posts.length === 0 ? (
        <EmptyState emoji="📝" title="Chưa có bài viết" />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <Link key={p.id} href={`/cam-nang/${p.slug}`} className="group">
              <Card className="h-full overflow-hidden border-border/60 transition-all hover:-translate-y-1 hover:shadow-soft-lg">
                <div className="relative aspect-[16/10] overflow-hidden bg-muted/40">
                  {p.cover && (
                    <Image
                      src={p.cover}
                      alt={p.title}
                      fill
                      sizes="(max-width:768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                </div>
                <CardContent className="p-5">
                  <div className="flex flex-wrap gap-1.5">
                    {p.tags.slice(0, 2).map((t) => (
                      <Badge key={t} variant="secondary" className="text-[10px]">
                        {t}
                      </Badge>
                    ))}
                  </div>
                  <h2 className="mt-2 line-clamp-2 font-display font-bold leading-snug transition-colors group-hover:text-primary">
                    {p.title}
                  </h2>
                  {p.excerpt && (
                    <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
                      {p.excerpt}
                    </p>
                  )}
                  <p className="mt-3 text-xs text-muted-foreground">
                    {formatDate(p.createdAt)}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
