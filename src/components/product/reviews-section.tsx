import Image from "next/image";
import { StarRating } from "@/components/product/star-rating";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/format";

interface ReviewItem {
  id: string;
  rating: number;
  content: string | null;
  images: string[];
  verified: boolean;
  userName: string;
  userImage: string | null;
  createdAt: string;
}

/** Khu đánh giá: tổng quan sao + danh sách review. */
export function ReviewsSection({
  rating,
  reviewCount,
  reviews,
}: {
  rating: number;
  reviewCount: number;
  reviews: ReviewItem[];
}) {
  if (reviewCount === 0 && reviews.length === 0) {
    return (
      <EmptyState
        emoji="⭐"
        title="Chưa có đánh giá"
        description="Hãy là người đầu tiên đánh giá sản phẩm này sau khi mua nhé!"
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Tổng quan */}
      <div className="flex items-center gap-6 rounded-3xl bg-muted/30 p-6">
        <div className="text-center">
          <p className="font-display text-4xl font-extrabold text-primary">
            {rating.toFixed(1)}
          </p>
          <StarRating value={rating} size={16} className="mt-1 justify-center" />
          <p className="mt-1 text-xs text-muted-foreground">
            {reviewCount} đánh giá
          </p>
        </div>
      </div>

      {/* Danh sách */}
      {reviews.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Đang tải các đánh giá chi tiết…
        </p>
      ) : (
        <div className="space-y-5">
          {reviews.map((r) => (
            <div key={r.id} className="border-b border-border/60 pb-5 last:border-0">
              <div className="flex items-center gap-3">
                <div className="relative size-10 overflow-hidden rounded-full bg-primary/15">
                  {r.userImage ? (
                    <Image src={r.userImage} alt="" fill className="object-cover" />
                  ) : (
                    <span className="grid size-full place-items-center font-semibold text-primary">
                      {r.userName.charAt(0)}
                    </span>
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold">{r.userName}</p>
                  <div className="flex items-center gap-2">
                    <StarRating value={r.rating} />
                    {r.verified && (
                      <Badge variant="success" className="text-[10px]">
                        Đã mua hàng
                      </Badge>
                    )}
                  </div>
                </div>
                <span className="ml-auto text-xs text-muted-foreground">
                  {formatDate(r.createdAt)}
                </span>
              </div>
              {r.content && (
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  {r.content}
                </p>
              )}
              {r.images.length > 0 && (
                <div className="mt-3 flex gap-2">
                  {r.images.map((img, i) => (
                    <div
                      key={i}
                      className="relative size-16 overflow-hidden rounded-xl"
                    >
                      <Image src={img} alt="" fill className="object-cover" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
