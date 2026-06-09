import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { OrderStatusUpdater } from "@/components/admin/order-status-updater";
import { ORDER_STATUS_LABELS } from "@/lib/order-status";
import { PAYMENT_LABELS } from "@/lib/payments";
import { formatVND, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: { code: string };
}) {
  const order = await prisma.order.findUnique({
    where: { code: params.code },
    include: {
      user: { select: { name: true, email: true, phone: true } },
      items: true,
      address: true,
      payment: true,
      statusHistory: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!order) notFound();

  return (
    <div className="space-y-5">
      <Link
        href="/admin/don-hang"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-4" /> Tất cả đơn
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold">{order.code}</h1>
          <p className="text-sm text-muted-foreground">
            {formatDate(order.createdAt)}
          </p>
        </div>
        <OrderStatusUpdater orderId={order.id} current={order.status} />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <Card className="border-border/60">
            <CardContent className="p-5">
              <h2 className="mb-3 font-display font-bold">Sản phẩm</h2>
              <div className="space-y-3">
                {order.items.map((it) => (
                  <div key={it.id} className="flex items-center gap-3">
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-muted/40">
                      {it.image && (
                        <Image src={it.image} alt="" fill sizes="56px" className="object-cover" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 text-sm">
                      <p className="line-clamp-1 font-medium">{it.productName}</p>
                      <p className="text-xs text-muted-foreground">
                        {it.variantName} × {it.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-semibold">
                      {formatVND(it.unitPrice * it.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-4 space-y-1 border-t border-border/60 pt-3 text-sm">
                <Row label="Tạm tính" value={formatVND(order.subtotal)} />
                {order.discount > 0 && (
                  <Row label="Giảm giá" value={`-${formatVND(order.discount)}`} />
                )}
                <Row
                  label="Phí giao"
                  value={order.shippingFee === 0 ? "Miễn phí" : formatVND(order.shippingFee)}
                />
                <div className="flex justify-between pt-1 font-bold">
                  <span>Tổng cộng</span>
                  <span className="text-primary">{formatVND(order.total)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Lịch sử trạng thái */}
          <Card className="border-border/60">
            <CardContent className="p-5">
              <h2 className="mb-3 font-display font-bold">Lịch sử trạng thái</h2>
              <div className="space-y-3">
                {order.statusHistory.map((h) => (
                  <div key={h.id} className="flex items-center gap-3 text-sm">
                    <span className="size-2 rounded-full bg-primary" />
                    <Badge variant="outline">{ORDER_STATUS_LABELS[h.status]}</Badge>
                    {h.note && <span className="text-muted-foreground">{h.note}</span>}
                    <span className="ml-auto text-xs text-muted-foreground">
                      {formatDate(h.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="border-border/60">
            <CardContent className="space-y-1 p-5 text-sm">
              <h2 className="mb-1 font-display font-bold">Khách hàng</h2>
              <p className="font-semibold">{order.user.name}</p>
              <p className="text-muted-foreground">{order.user.email}</p>
              {order.user.phone && <p className="text-muted-foreground">{order.user.phone}</p>}
            </CardContent>
          </Card>

          {order.address && (
            <Card className="border-border/60">
              <CardContent className="space-y-1 p-5 text-sm">
                <h2 className="mb-1 font-display font-bold">Giao đến</h2>
                <p className="font-semibold">{order.address.fullName}</p>
                <p className="text-muted-foreground">{order.address.phone}</p>
                <p className="text-muted-foreground">
                  {order.address.street}, {order.address.ward}, {order.address.district},{" "}
                  {order.address.province}
                </p>
              </CardContent>
            </Card>
          )}

          <Card className="border-border/60">
            <CardContent className="space-y-1 p-5 text-sm">
              <h2 className="mb-1 font-display font-bold">Thanh toán</h2>
              <p className="text-muted-foreground">
                {PAYMENT_LABELS[order.payment?.method ?? "COD"].label}
              </p>
              <Badge variant={order.payment?.status === "PAID" ? "success" : "outline"}>
                {order.payment?.status === "PAID" ? "Đã thanh toán" : "Chưa thanh toán"}
              </Badge>
            </CardContent>
          </Card>

          {order.note && (
            <Card className="border-border/60">
              <CardContent className="p-5 text-sm">
                <h2 className="mb-1 font-display font-bold">Ghi chú</h2>
                <p className="text-muted-foreground">{order.note}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-muted-foreground">
      <span>{label}</span>
      <span className="text-foreground">{value}</span>
    </div>
  );
}
