"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { toggleWishlist } from "@/lib/actions/wishlist";
import { cn } from "@/lib/utils";

/** Nút trái tim yêu thích — optimistic, gọi server action. */
export function WishlistButton({
  productId,
  initialWished = false,
  className,
}: {
  productId: string;
  initialWished?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [wished, setWished] = React.useState(initialWished);
  const [pending, startTransition] = React.useTransition();

  function handleToggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const next = !wished;
    setWished(next); // optimistic
    startTransition(async () => {
      const res = await toggleWishlist(productId);
      if (!res.ok) {
        setWished(!next);
        if (res.error === "UNAUTHENTICATED") {
          toast.error("Vui lòng đăng nhập để lưu yêu thích");
          router.push("/dang-nhap?callbackUrl=/yeu-thich");
        }
        return;
      }
      toast.success(res.wished ? "Đã thêm vào yêu thích ❤️" : "Đã bỏ yêu thích");
    });
  }

  return (
    <button
      onClick={handleToggle}
      disabled={pending}
      aria-label="Yêu thích"
      aria-pressed={wished}
      className={cn(
        "grid size-9 place-items-center rounded-full bg-card/90 text-muted-foreground shadow-soft backdrop-blur transition-colors hover:text-destructive",
        wished && "text-destructive",
        className,
      )}
    >
      <motion.span
        key={String(wished)}
        initial={{ scale: 0.6 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 400, damping: 15 }}
      >
        <Heart className={cn("size-[18px]", wished && "fill-current")} />
      </motion.span>
    </button>
  );
}
