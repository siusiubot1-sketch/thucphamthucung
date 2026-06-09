"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, Zap, RefreshCw, Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { useCartStore } from "@/store/cart";
import { formatVND, discountPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface VariantData {
  id: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  flavor: string | null;
}

interface PurchasePanelProps {
  productId: string;
  productName: string;
  slug: string;
  image: string;
  variants: VariantData[];
}

/** Khu chọn biến thể + số lượng + thêm giỏ / mua ngay. */
export function PurchasePanel({
  productId,
  productName,
  slug,
  image,
  variants,
}: PurchasePanelProps) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const [variantId, setVariantId] = React.useState(
    variants.find((v) => v.stock > 0)?.id ?? variants[0]?.id,
  );
  const [qty, setQty] = React.useState(1);

  const variant = variants.find((v) => v.id === variantId) ?? variants[0];
  const discount = variant?.compareAtPrice
    ? discountPercent(variant.compareAtPrice, variant.price)
    : 0;
  const outOfStock = !variant || variant.stock <= 0;

  function cartItem(isSubscription = false) {
    return {
      variantId: variant.id,
      productId,
      name: productName,
      variantLabel: variant.name,
      image,
      slug,
      unitPrice: variant.price,
      maxStock: variant.stock,
      isSubscription,
    };
  }

  function buyNow() {
    if (outOfStock) return;
    addItem(cartItem(), qty);
    router.push("/gio-hang");
  }

  return (
    <div className="space-y-5">
      {/* Giá */}
      <div className="flex flex-wrap items-end gap-3">
        <span className="font-display text-3xl font-extrabold text-primary">
          {formatVND(variant?.price ?? 0)}
        </span>
        {discount > 0 && variant?.compareAtPrice && (
          <>
            <span className="text-lg text-muted-foreground line-through">
              {formatVND(variant.compareAtPrice)}
            </span>
            <Badge variant="destructive">-{discount}%</Badge>
          </>
        )}
      </div>

      {/* Chọn biến thể */}
      <div>
        <p className="mb-2 text-sm font-semibold">
          Phân loại: <span className="text-muted-foreground">{variant?.name}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {variants.map((v) => (
            <button
              key={v.id}
              onClick={() => setVariantId(v.id)}
              disabled={v.stock <= 0}
              className={cn(
                "relative rounded-2xl border-2 px-4 py-2.5 text-sm font-medium transition-all",
                v.id === variantId
                  ? "border-primary bg-primary/8 text-primary"
                  : "border-border hover:border-primary/40",
                v.stock <= 0 && "cursor-not-allowed opacity-40",
              )}
            >
              {v.id === variantId && (
                <Check className="absolute -right-1.5 -top-1.5 size-4 rounded-full bg-primary p-0.5 text-primary-foreground" />
              )}
              {v.name}
            </button>
          ))}
        </div>
      </div>

      {/* Số lượng + tồn kho */}
      <div className="flex items-center gap-4">
        <div className="inline-flex items-center rounded-full border-2 border-border">
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="grid size-10 place-items-center rounded-full text-muted-foreground hover:text-foreground"
            aria-label="Giảm"
          >
            <Minus className="size-4" />
          </button>
          <span className="w-10 text-center font-semibold">{qty}</span>
          <button
            onClick={() => setQty((q) => Math.min(variant?.stock ?? 1, q + 1))}
            className="grid size-10 place-items-center rounded-full text-muted-foreground hover:text-foreground"
            aria-label="Tăng"
          >
            <Plus className="size-4" />
          </button>
        </div>
        <span className="text-sm text-muted-foreground">
          {outOfStock ? (
            <span className="text-destructive">Tạm hết hàng</span>
          ) : variant.stock <= 10 ? (
            <span className="text-secondary-foreground">
              Chỉ còn {variant.stock} sản phẩm
            </span>
          ) : (
            `Còn ${variant.stock} sản phẩm`
          )}
        </span>
      </div>

      {/* Nút hành động */}
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <AddToCartButton
          variant="soft"
          size="lg"
          className="flex-1"
          item={cartItem()}
          quantity={qty}
          label="Thêm vào giỏ"
        />
        <Button
          size="lg"
          variant="gradient"
          className="flex-1"
          onClick={buyNow}
          disabled={outOfStock}
        >
          <Zap className="size-4" /> Mua ngay
        </Button>
      </div>

      {/* Gợi ý subscription */}
      <button
        onClick={() => {
          if (outOfStock) return;
          addItem(cartItem(true), qty);
          toast.success("Đã thêm vào giỏ dưới dạng giao định kỳ 🔄 (-10%)");
        }}
        disabled={outOfStock}
        className="flex w-full items-center gap-3 rounded-2xl border border-dashed border-primary/40 bg-primary/5 p-3.5 text-left transition-colors hover:bg-primary/10 disabled:opacity-50"
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary">
          <RefreshCw className="size-5" />
        </span>
        <span className="text-sm">
          <span className="font-semibold">Đăng ký giao định kỳ — tiết kiệm 10%</span>
          <br />
          <span className="text-muted-foreground">
            Tự động giao đều đặn, không lo hết thức ăn giữa tháng.
          </span>
        </span>
      </button>
    </div>
  );
}
