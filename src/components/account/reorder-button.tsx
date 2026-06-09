"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { RotateCcw, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cart";
import { getReorderItems } from "@/lib/actions/orders";

/** Nút "Đặt lại" — nạp lại sản phẩm của đơn cũ vào giỏ. */
export function ReorderButton({ code }: { code: string }) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const [loading, setLoading] = React.useState(false);

  async function onReorder() {
    setLoading(true);
    const items = await getReorderItems(code);
    setLoading(false);

    if (!items.length) {
      toast.error("Sản phẩm trong đơn này hiện không còn hàng");
      return;
    }
    for (const it of items) {
      if (!it) continue;
      const { quantity, ...rest } = it;
      addItem(rest, quantity);
    }
    toast.success("Đã thêm lại sản phẩm vào giỏ 🛒");
    router.push("/gio-hang");
  }

  return (
    <Button variant="soft" size="sm" onClick={onReorder} disabled={loading}>
      {loading ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <RotateCcw className="size-4" />
      )}
      Đặt lại
    </Button>
  );
}
