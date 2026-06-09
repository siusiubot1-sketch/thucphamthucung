"use client";

import * as React from "react";
import { ShoppingBag, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button, type ButtonProps } from "@/components/ui/button";
import { useCartStore, type CartItem } from "@/store/cart";
import { cn } from "@/lib/utils";

interface AddToCartButtonProps extends ButtonProps {
  item: Omit<CartItem, "quantity">;
  quantity?: number;
  label?: string;
  iconOnly?: boolean;
}

/** Nút thêm vào giỏ với micro-interaction (đổi sang dấu tick + toast). */
export function AddToCartButton({
  item,
  quantity = 1,
  label = "Thêm vào giỏ",
  iconOnly = false,
  className,
  ...props
}: AddToCartButtonProps) {
  const addItem = useCartStore((s) => s.addItem);
  const [added, setAdded] = React.useState(false);

  function handleAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (item.maxStock <= 0) {
      toast.error("Sản phẩm tạm hết hàng");
      return;
    }
    addItem(item, quantity);
    setAdded(true);
    toast.success(`Đã thêm "${item.name}" vào giỏ 🛒`);
    setTimeout(() => setAdded(false), 1500);
  }

  const disabled = item.maxStock <= 0;

  return (
    <Button
      onClick={handleAdd}
      disabled={disabled}
      className={cn(className)}
      aria-label={label}
      {...props}
    >
      {added ? (
        <Check className="size-4" />
      ) : (
        <ShoppingBag className="size-4" />
      )}
      {!iconOnly && (added ? "Đã thêm!" : disabled ? "Hết hàng" : label)}
    </Button>
  );
}
