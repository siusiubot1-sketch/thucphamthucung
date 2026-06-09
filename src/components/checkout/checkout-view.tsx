"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { MapPin, Check, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { AddressFormDialog } from "@/components/account/address-form-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { useCartStore } from "@/store/cart";
import { calculateCartTotals } from "@/lib/cart";
import {
  SHIPPING_FEE,
  FREE_SHIP_THRESHOLD,
  SUBSCRIPTION_DISCOUNT_PERCENT,
} from "@/lib/pricing";
import { validateCoupon, type ValidatedCoupon } from "@/lib/actions/coupon";
import { createOrder } from "@/lib/actions/orders";
import { PAYMENT_LABELS } from "@/lib/payments";
import { PAYMENT_METHODS } from "@/lib/validations/checkout";
import { formatVND } from "@/lib/format";
import { cn } from "@/lib/utils";

interface Address {
  id: string;
  fullName: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  street: string;
  note: string | null;
  isDefault: boolean;
}

export function CheckoutView({ addresses }: { addresses: Address[] }) {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const couponCode = useCartStore((s) => s.couponCode);
  const clear = useCartStore((s) => s.clear);

  const [addressId, setAddressId] = React.useState(
    addresses.find((a) => a.isDefault)?.id ?? addresses[0]?.id ?? "",
  );
  const [method, setMethod] =
    React.useState<(typeof PAYMENT_METHODS)[number]>("COD");
  const [note, setNote] = React.useState("");
  const [coupon, setCoupon] = React.useState<ValidatedCoupon | null>(null);
  const [placing, setPlacing] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);

  // Khôi phục coupon từ store để hiển thị giảm giá
  React.useEffect(() => {
    if (couponCode && subtotal > 0) {
      validateCoupon(couponCode, subtotal).then((res) => {
        if (res.ok) setCoupon(res.coupon);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [couponCode, mounted]);

  const totals = calculateCartTotals({
    items,
    coupon,
    shippingFee: SHIPPING_FEE,
    freeShipThreshold: FREE_SHIP_THRESHOLD,
    subscriptionDiscountPercent: SUBSCRIPTION_DISCOUNT_PERCENT,
  });

  async function placeOrder() {
    if (!addressId) {
      toast.error("Vui lòng chọn địa chỉ giao hàng");
      return;
    }
    setPlacing(true);
    const res = await createOrder({
      items: items.map((i) => ({
        variantId: i.variantId,
        quantity: i.quantity,
        isSubscription: i.isSubscription,
      })),
      addressId,
      paymentMethod: method,
      couponCode: couponCode,
      note,
    });
    setPlacing(false);

    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    clear();
    toast.success("Đặt hàng thành công! 🎉");
    router.push(`/dat-hang-thanh-cong/${res.code}`);
  }

  if (!mounted) return null;

  if (items.length === 0) {
    return (
      <EmptyState
        emoji="🛒"
        title="Giỏ hàng trống"
        description="Thêm sản phẩm vào giỏ trước khi thanh toán nhé."
        action={
          <Button asChild>
            <Link href="/san-pham">Mua sắm ngay</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-5">
        {/* Địa chỉ giao hàng */}
        <Card className="border-border/60">
          <CardContent className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display font-bold">
                <MapPin className="size-4 text-primary" /> Địa chỉ giao hàng
              </h2>
              <AddressFormDialog
                trigger={
                  <Button variant="ghost" size="sm">
                    + Thêm
                  </Button>
                }
              />
            </div>

            {addresses.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Chưa có địa chỉ. Hãy thêm địa chỉ giao hàng.
              </p>
            ) : (
              <div className="space-y-2">
                {addresses.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => setAddressId(a.id)}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-2xl border-2 p-3.5 text-left transition-colors",
                      addressId === a.id
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/40",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2",
                        addressId === a.id
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-muted-foreground/40",
                      )}
                    >
                      {addressId === a.id && <Check className="size-3" />}
                    </span>
                    <div className="min-w-0 flex-1 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{a.fullName}</span>
                        <span className="text-muted-foreground">{a.phone}</span>
                        {a.isDefault && (
                          <Badge variant="secondary" className="text-[10px]">
                            Mặc định
                          </Badge>
                        )}
                      </div>
                      <p className="text-muted-foreground">
                        {a.street}, {a.ward}, {a.district}, {a.province}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sản phẩm */}
        <Card className="border-border/60">
          <CardContent className="p-5">
            <h2 className="mb-3 font-display font-bold">
              Sản phẩm ({items.length})
            </h2>
            <div className="space-y-3">
              {items.map((i) => (
                <div key={i.variantId} className="flex gap-3">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-muted/40">
                    <Image src={i.image} alt={i.name} fill sizes="64px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="line-clamp-1 font-medium">{i.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {i.variantLabel} × {i.quantity}
                      {i.isSubscription && " • Định kỳ"}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">
                    {formatVND(i.unitPrice * i.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Phương thức thanh toán */}
        <Card className="border-border/60">
          <CardContent className="p-5">
            <h2 className="mb-3 font-display font-bold">Phương thức thanh toán</h2>
            <div className="space-y-2">
              {PAYMENT_METHODS.map((m) => {
                const info = PAYMENT_LABELS[m];
                return (
                  <button
                    key={m}
                    onClick={() => setMethod(m)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition-colors",
                      method === m
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/40",
                    )}
                  >
                    <span className="text-2xl">{info.emoji}</span>
                    <div className="flex-1">
                      <p className="text-sm font-semibold">{info.label}</p>
                      <p className="text-xs text-muted-foreground">{info.desc}</p>
                    </div>
                    {method === m && (
                      <Check className="size-5 text-primary" />
                    )}
                  </button>
                );
              })}
            </div>
            {method !== "COD" && (
              <p className="mt-3 rounded-xl bg-accent/20 px-3 py-2 text-xs text-muted-foreground">
                Cổng {PAYMENT_LABELS[method].label} ở chế độ thử nghiệm — đơn sẽ
                được tạo ở trạng thái chờ thanh toán. Điền API key trong .env để
                kích hoạt thật.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Ghi chú */}
        <Card className="border-border/60">
          <CardContent className="p-5">
            <h2 className="mb-3 font-display font-bold">Ghi chú đơn hàng</h2>
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="VD: Gọi trước khi giao, để hàng ở bảo vệ…"
            />
          </CardContent>
        </Card>
      </div>

      {/* Tóm tắt + đặt hàng */}
      <div className="lg:sticky lg:top-32 lg:self-start">
        <Card className="border-border/60">
          <CardContent className="space-y-3 p-5">
            <h2 className="font-display text-lg font-bold">Thanh toán</h2>
            <div className="space-y-2 text-sm">
              <Row label="Tạm tính" value={formatVND(totals.subtotal)} />
              {totals.subscriptionDiscount > 0 && (
                <Row
                  label="Ưu đãi định kỳ"
                  value={`-${formatVND(totals.subscriptionDiscount)}`}
                  highlight
                />
              )}
              {totals.couponDiscount > 0 && (
                <Row
                  label={`Mã ${coupon?.code ?? ""}`}
                  value={`-${formatVND(totals.couponDiscount)}`}
                  highlight
                />
              )}
              <Row
                label="Phí giao hàng"
                value={totals.shipping === 0 ? "Miễn phí" : formatVND(totals.shipping)}
              />
            </div>
            <div className="flex items-center justify-between border-t border-border/60 pt-3">
              <span className="font-semibold">Tổng cộng</span>
              <span className="font-display text-xl font-extrabold text-primary">
                {formatVND(totals.total)}
              </span>
            </div>

            <Button
              size="lg"
              variant="gradient"
              className="w-full"
              onClick={placeOrder}
              disabled={placing || !addressId}
            >
              {placing && <Loader2 className="size-4 animate-spin" />}
              Đặt hàng • {formatVND(totals.total)}
            </Button>
            <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="size-3.5" /> Thông tin của bạn được bảo mật
            </p>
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
