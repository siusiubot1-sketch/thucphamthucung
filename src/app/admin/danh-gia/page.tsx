import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/product/star-rating";
import { ReviewDeleteButton } from "@/components/admin/review-delete-button";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true } },
      product: { select: { name: true, slug: true } },
    },
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Đánh giá</h1>
        <p className="text-sm text-muted-foreground">{reviews.length} đánh giá</p>
      </div>

      {reviews.length === 0 ? (
        <EmptyState emoji="⭐" title="Chưa có đánh giá" />
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <Card key={r.id} className="border-border/60">
              <CardContent className="flex items-start gap-4 p-5">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{r.user.name}</span>
                    <StarRating value={r.rating} />
                    {r.verified && (
                      <Badge variant="success" className="text-[10px]">
                        Đã mua
                      </Badge>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {formatDate(r.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Sản phẩm: <span className="font-medium text-foreground">{r.product.name}</span>
                  </p>
                  {r.content && (
                    <p className="mt-1.5 text-sm">{r.content}</p>
                  )}
                </div>
                <ReviewDeleteButton id={r.id} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
