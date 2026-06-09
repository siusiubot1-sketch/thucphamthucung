import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = { title: "Giỏ hàng" };

export default function CartPage() {
  return (
    <div className="container-app py-8">
      <h1 className="mb-6 font-display text-2xl font-extrabold sm:text-3xl">
        Giỏ hàng 🛒
      </h1>
      <CartView />
    </div>
  );
}
