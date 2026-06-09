"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Star, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { createReview } from "@/lib/actions/reviews";
import { cn } from "@/lib/utils";

/** Dialog viết đánh giá sản phẩm sau khi mua. */
export function ReviewDialog({
  productId,
  productName,
  trigger,
}: {
  productId: string;
  productName: string;
  trigger: React.ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [rating, setRating] = React.useState(5);
  const [hover, setHover] = React.useState(0);
  const [content, setContent] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  async function submit() {
    setLoading(true);
    const res = await createReview({ productId, rating, content });
    setLoading(false);
    if (res.ok) {
      toast.success("Cảm ơn đánh giá của bạn! ⭐");
      setOpen(false);
      router.refresh();
    } else {
      toast.error(res.error);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Đánh giá sản phẩm</DialogTitle>
        </DialogHeader>
        <p className="line-clamp-1 text-sm text-muted-foreground">{productName}</p>

        <div className="flex justify-center gap-1.5 py-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              onMouseEnter={() => setHover(n)}
              onMouseLeave={() => setHover(0)}
              onClick={() => setRating(n)}
              aria-label={`${n} sao`}
            >
              <Star
                className={cn(
                  "size-9 transition-colors",
                  (hover || rating) >= n
                    ? "fill-secondary text-secondary"
                    : "fill-muted text-muted",
                )}
              />
            </button>
          ))}
        </div>

        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Chia sẻ cảm nhận của bạn về sản phẩm…"
        />

        <DialogFooter>
          <Button onClick={submit} disabled={loading} className="w-full sm:w-auto">
            {loading && <Loader2 className="size-4 animate-spin" />}
            Gửi đánh giá
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
