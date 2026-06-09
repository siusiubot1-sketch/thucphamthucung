import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ChevronLeft, MapPin, Star } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CancelOrderButton } from "@/components/account/cancel-order-button";
import { ReorderButton } from "@/components/account/reorder-button";
import { ReviewDialog } from "@/components/product/review-dialog";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_COLORS,
  ORDER_FLOW,
  flowIndex,
} from "@/lib/order-status";
import { PAYMENT_LABELS } from "@/lib/payments";
import { formatVND, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { code: string };
}): Promise<Metadata> {
  return { title: `Đơn ${params.code}` };
}

export default async function OrderDetailPage({
  params,
}: {
  params: { code: string };
}) {
  const session = await auth();
  const order = await prisma.order.findFirst({
    where: { code: params.code, userId: session!.user.id },
    include: {
      items: { include: { variant: { select: { productId: true } } } },
      address: true,
      payment: true,
      statusHistory: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!order) notFound();

  const currentIdx = flowIndex(order.status);
  const isCancelled = order.status === "CANCELLED" || order.status === "REFUNDED";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Link
          href="/tai-khoan/don-hang"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="size-4" /> Tất cả đơn
        </Link>
        <Badge className={ORDER_STATUS_COLORS[order.status]}>
          {ORDER_STATUS_LABELS[order.status]}
        </Badge>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-xl font-extrabold">
          Đơn {order.code}
        </h2>
        <span className="text-sm text-muted-foreground">
          Đặt ngày {formatDate(order.createdAt)}
        </span>
      </div>

      {/* Timeline theo dõi */}
      {!isCancelled ? (
        <Card className="border-border/60">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              {ORDER_FLOW.map((step, i) => {
                const done = i <= currentIdx;
                return (
                  <div key={step.status} className="flex flex-1 flex-col items-center">
                    <div className="flex w-full items-center">
                      <div
                        className={cn(
                          "h-1 flex-1 rounded-full",
                          i === 0 ? "opacity-0" : done ? "bg-primary" : "bg-muted",
                        )}
                      />
                      <div
                        className={cn(
                          "grid size-10 shrink-0 place-items-center rounded-full text-lg transition-colors",
                          done
                            ? "bg-primary text-primary-foreground shadow-soft"
                            : "bg-muted text-muted-foreground",
                        )}
                      >
                        {step.emoji}
                      </div>
                      <div
                        className={cn(
                          "h-1 flex-1 rounded-full",
                          i === ORDER_FLOW.length - 1
                            ? "opacity-0"
                            : i < currentIdx
                              ? "bg-primary"
                              : "bg-muted",
                        )}
                      />
                    </div>
                    <span
                      className={cn(
                        "mt-2 text-center text-xs",
                        done ? "font-semibold text-foreground" : "text-muted-foreground",
                      )}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-destructive/30 bg-destructive/5">
          <CardContent className="p-5 text-center text-sm text-destructive">
            Đơn hàng đã {ORDER_STATUS_LABELS[order.status].toLowerCase()}.
          </CardContent>
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        {/* Sản phẩm */}
        <Card className="border-border/60">
          <CardContent className="p-5">
            <h3 className="mb-3 font-display font-bold">Sản phẩm</h3>
            <div className="space-y-4">
              {order.items.map((it) => (
                <div key={it.id} className="flex items-center gap-3">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-muted/40">
                    {it.image && (
                      <Image src={it.image} alt={it.productName} fill sizes="64px" className="object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="line-clamp-1 font-medium">{it.productName}</p>
                    <p className="text-xs text-muted-foreground">
                      {it.variantName} × {it.quantity}
                    </p>
                    {order.status === "COMPLETED" && it.variant?.productId && (
                      <ReviewDialog
                        productId={it.variant.productId}
                        productName={it.productName}
                        trigger={
                          <button className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                            <Star className="size-3" /> Đánh giá
                          </button>
                        }
                      />
                    )}
                  </div>
                  <span className="text-sm font-semibold">
                    {formatVND(it.unitPrice * it.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Thông tin giao + thanh toán */}
        <div className="space-y-5">
          {order.address && (
            <Card className="border-border/60">
              <CardContent className="p-5">
                <h3 className="mb-2 flex items-center gap-2 font-display font-bold">
                  <MapPin className="size-4 text-primary" /> Người nhận
                </h3>
                <p className="text-sm font-semibold">{order.address.fullName}</p>
                <p className="text-sm text-muted-foreground">{order.address.phone}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {order.address.street}, {order.address.ward},{" "}
                  {order.address.district}, {order.address.province}
                </p>
              </CardContent>
            </Card>
          )}

          <Card className="border-border/60">
            <CardContent className="space-y-2 p-5 text-sm">
              <h3 className="mb-1 font-display font-bold">Thanh toán</h3>
              <div className="flex justify-between text-muted-foreground">
                <span>Phương thức</span>
                <span className="font-medium text-foreground">
                  {PAYMENT_LABELS[order.payment?.method ?? "COD"].label}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Tạm tính</span>
                <span>{formatVND(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-success">
                  <span>Giảm giá</span>
                  <span>-{formatVND(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted-foreground">
                <span>Phí giao</span>
                <span>{order.shippingFee === 0 ? "Miễn phí" : formatVND(order.shippingFee)}</span>
              </div>
              <div className="flex justify-between border-t border-border/60 pt-2 font-bold">
                <span>Tổng cộng</span>
                <span className="text-primary">{formatVND(order.total)}</span>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-2">
            {order.status === "PENDING" && <CancelOrderButton code={order.code} />}
            {order.status === "COMPLETED" && <ReorderButton code={order.code} />}
          </div>
        </div>
      </div>

      {order.note && (
        <Card className="border-border/60">
          <CardContent className="p-5 text-sm">
            <span className="font-semibold">Ghi chú: </span>
            <span className="text-muted-foreground">{order.note}</span>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
