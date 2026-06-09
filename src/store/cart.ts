"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { calculateCartTotals, type CartLine } from "@/lib/cart";
import {
  SHIPPING_FEE,
  FREE_SHIP_THRESHOLD,
  SUBSCRIPTION_DISCOUNT_PERCENT,
} from "@/lib/pricing";

/** Một dòng sản phẩm trong giỏ (lưu đủ thông tin để hiển thị offline). */
export interface CartItem extends CartLine {
  variantId: string;
  productId: string;
  name: string;
  variantLabel: string;
  image: string;
  slug: string;
  /** Tồn kho tại thời điểm thêm — chặn tăng quá số lượng. */
  maxStock: number;
}

interface CartState {
  items: CartItem[];
  couponCode: string | null;
  addItem: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  removeItem: (variantId: string) => void;
  setQuantity: (variantId: string, qty: number) => void;
  setCoupon: (code: string | null) => void;
  clear: () => void;
}

// Re-export để các component đang import từ store vẫn hoạt động
export { SHIPPING_FEE, FREE_SHIP_THRESHOLD, SUBSCRIPTION_DISCOUNT_PERCENT };

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      couponCode: null,

      addItem: (item, qty = 1) =>
        set((state) => {
          const existing = state.items.find(
            (i) => i.variantId === item.variantId,
          );
          if (existing) {
            const nextQty = Math.min(
              existing.quantity + qty,
              existing.maxStock,
            );
            return {
              items: state.items.map((i) =>
                i.variantId === item.variantId
                  ? { ...i, quantity: nextQty }
                  : i,
              ),
            };
          }
          return {
            items: [
              ...state.items,
              { ...item, quantity: Math.min(qty, item.maxStock) },
            ],
          };
        }),

      removeItem: (variantId) =>
        set((state) => ({
          items: state.items.filter((i) => i.variantId !== variantId),
        })),

      setQuantity: (variantId, qty) =>
        set((state) => ({
          items: state.items
            .map((i) =>
              i.variantId === variantId
                ? { ...i, quantity: Math.max(0, Math.min(qty, i.maxStock)) }
                : i,
            )
            .filter((i) => i.quantity > 0),
        })),

      setCoupon: (code) => set({ couponCode: code }),
      clear: () => set({ items: [], couponCode: null }),
    }),
    { name: "pawfood-cart" },
  ),
);

/** Selector tiện ích: tổng số lượng món. */
export function useCartCount() {
  return useCartStore((s) => s.items.reduce((n, i) => n + i.quantity, 0));
}

/** Selector tiện ích: các con số tạm tính của giỏ. */
export function useCartTotals() {
  return useCartStore((s) =>
    calculateCartTotals({
      items: s.items,
      shippingFee: SHIPPING_FEE,
      freeShipThreshold: FREE_SHIP_THRESHOLD,
      subscriptionDiscountPercent: SUBSCRIPTION_DISCOUNT_PERCENT,
    }),
  );
}
