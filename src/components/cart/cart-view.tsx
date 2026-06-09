"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Minus,
  Plus,
  Trash2,
  Tag,
  Truck,
  RefreshCw,
  ArrowRight,
  Loader2,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import { useCartStore } from "@/store/cart";
import { calculateCartTotals } from "@/lib/cart";
import {
  SHIPPING_FEE,
  FREE_SHIP_THRESHOLD,
  SUBSCRIPTION_DISCOUNT_PERCENT,
} from "@/lib/pricing";
import { validateCoupon, type ValidatedCoupon } from "@/lib/actions/coupon";
import { formatVND } from "@/lib/format";

export function CartView() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const couponCode = useCartStore((s) => s.couponCode);
  const setCoupon = useCartStore((s) => s.setCoupon);

  const [coupon, setValidCoupon] = React.useState<ValidatedCoupon | null>(null);
  const [codeInput, setCodeInput] = React.useState(couponCode ?? "");
  const [applying, setApplying] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);

  const totals = calculateCartTotals({
    items,
    coupon,
    shippingFee: SHIPPING_FEE,
    freeShipThreshold: FREE_SHIP_THRESHOLD,
    subscriptionDiscountPercent: SUBSCRIPTION_DISCOUNT_PERCENT,
  });

  async function applyCoupon() {
    if (!codeInput.trim()) return;
    setApplying(true);
    const res = await validateCoupon(codeInput, subtotal);
    setApplying(false);
    if (!res.ok) {
      toast.error(res.error);
      setValidCoupon(null);
      setCoupon(null);
      return;
    }
    setValidCoupon(res.coupon);
    setCoupon(res.coupon.code);
    toast.success(`Đã áp mã ${res.coupon.code} 🎉`);
  }

  function removeCoupon() {
    setValidCoupon(null);
    setCoupon(null);
    setCodeInput("");
  }

  if (!mounted) return null;

  if (items.length === 0) {
    return (
      <EmptyState
        emoji="🛒"
        title="Giỏ hàng đang trống"
        description="Hãy chọn vài món ngon cho bé cưng của bạn nhé!"
        action={
          <Button asChild size="lg">
            <Link href="/san-pham">Bắt đầu mua sắm</Link>
          </Button>
        }
      />
    );
  }

  const remainForFreeShip = FREE_SHIP_THRESHOLD - totals.subtotal;
  const freeShipPercent = Math.min(100, (totals.subtotal / FREE_SHIP_THRESHOLD) * 100);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      {/* Danh sách sản phẩm */}
      <div className="space-y-4">
        {/* Thanh tiến trình freeship */}
        <Card className="border-border/60">
          <CardContent className="flex items-center gap-3 p-4">
            <Truck className="size-5 shrink-0 text-primary" />
            <div className="flex-1">
              {remainForFreeShip > 0 ? (
                <p className="text-sm">
                  Mua thêm{" "}
                  <strong className="text-primary">
                    {formatVND(remainForFreeShip)}
                  </strong>{" "}
                  để được <strong>miễn phí giao hàng</strong>
                </p>
              ) : (
                <p className="text-sm font-medium text-success">
                  🎉 Bạn được miễn phí giao hàng!
                </p>
              )}
              <Progress value={freeShipPercent} className="mt-2" />
            </div>
          </CardContent>
        </Card>

        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.div
              key={item.variantId}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Card className="border-border/60">
                <CardContent className="flex gap-4 p-4">
                  <Link
                    href={`/san-pham/${item.slug}`}
                    className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-muted/40"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/san-pham/${item.slug}`}
                        className="line-clamp-2 text-sm font-semibold hover:text-primary"
                      >
                        {item.name}
                      </Link>
                      <button
                        onClick={() => removeItem(item.variantId)}
                        className="shrink-0 text-muted-foreground hover:text-destructive"
                        aria-label="Xoá"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {item.variantLabel}
                      </span>
                      {item.isSubscription && (
                        <Badge variant="default" className="text-[10px]">
                          <RefreshCw className="size-2.5" /> Định kỳ -10%
                        </Badge>
                      )}
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="inline-flex items-center rounded-full border-2 border-border">
                        <button
                          onClick={() =>
                            setQuantity(item.variantId, item.quantity - 1)
                          }
                          className="grid size-8 place-items-center rounded-full text-muted-foreground hover:text-foreground"
                          aria-label="Giảm"
                        >
                          <Minus className="size-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            setQuantity(item.variantId, item.quantity + 1)
                          }
                          disabled={item.quantity >= item.maxStock}
                          className="grid size-8 place-items-center rounded-full text-muted-foreground hover:text-foreground disabled:opacity-40"
                          aria-label="Tăng"
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </div>
                      <span className="font-display font-bold text-primary">
                        {formatVND(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Tóm tắt đơn */}
      <div className="lg:sticky lg:top-32 lg:self-start">
        <Card className="border-border/60">
          <CardContent className="space-y-4 p-5">
            <h2 className="font-display text-lg font-bold">Tóm tắt đơn hàng</h2>

            {/* Mã giảm giá */}
            <div>
              {coupon ? (
                <div className="flex items-center justify-between rounded-2xl bg-success/10 px-4 py-2.5">
                  <span className="flex items-center gap-2 text-sm font-semibold text-success">
                    <Tag className="size-4" /> {coupon.code}
                  </span>
                  <button
                    onClick={removeCoupon}
                    className="text-xs text-muted-foreground hover:text-destructive"
                  >
                    Bỏ
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Input
                    placeholder="Mã giảm giá"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                    className="h-10"
                  />
                  <Button
                    variant="outline"
                    onClick={applyCoupon}
                    disabled={applying}
                    className="h-10 shrink-0"
                  >
                    {applying ? <Loader2 className="size-4 animate-spin" /> : "Áp dụng"}
                  </Button>
                </div>
              )}
              <p className="mt-1.5 text-xs text-muted-foreground">
                Thử mã: PAWFOOD10, FREESHIP, WELCOME50
              </p>
            </div>

            <div className="space-y-2 border-t border-border/60 pt-4 text-sm">
              <Row label="Tạm tính" value={formatVND(totals.subtotal)} />
              {totals.subscriptionDiscount > 0 && (
                <Row
                  label={`Ưu đãi định kỳ (${SUBSCRIPTION_DISCOUNT_PERCENT}%)`}
                  value={`-${formatVND(totals.subscriptionDiscount)}`}
                  highlight
                />
              )}
              {totals.couponDiscount > 0 && (
                <Row
                  label="Giảm giá mã"
                  value={`-${formatVND(totals.couponDiscount)}`}
                  highlight
                />
              )}
              <Row
                label="Phí giao hàng"
                value={
                  totals.shipping === 0 ? "Miễn phí" : formatVND(totals.shipping)
                }
              />
            </div>

            <div className="flex items-center justify-between border-t border-border/60 pt-4">
              <span className="font-semibold">Tổng cộng</span>
              <span className="font-display text-xl font-extrabold text-primary">
                {formatVND(totals.total)}
              </span>
            </div>

            <Button
              size="lg"
              variant="gradient"
              className="w-full"
              onClick={() => {
                if (coupon) setCoupon(coupon.code);
                router.push("/thanh-toan");
              }}
            >
              <ShoppingBag className="size-4" /> Tiến hành đặt hàng
              <ArrowRight className="size-4" />
            </Button>
            <Button asChild variant="ghost" className="w-full">
              <Link href="/san-pham">Tiếp tục mua sắm</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={highlight ? "font-semibold text-success" : "font-medium"}>
        {value}
      </span>
    </div>
  );
}
