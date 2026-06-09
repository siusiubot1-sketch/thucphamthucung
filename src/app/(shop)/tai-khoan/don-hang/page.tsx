import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ReorderButton } from "@/components/account/reorder-button";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_COLORS,
} from "@/lib/order-status";
import { formatVND, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Đơn hàng của tôi" };

export default async function OrdersPage() {
  const session = await auth();
  const orders = await prisma.order.findMany({
    where: { userId: session!.user.id },
    orderBy: { createdAt: "desc" },
    include: { items: true, payment: true },
  });

  return (
    <div className="space-y-5">
      <h2 className="font-display text-xl font-extrabold">Đơn hàng của tôi</h2>

      {orders.length === 0 ? (
        <EmptyState
          emoji="📦"
          title="Chưa có đơn hàng nào"
          description="Hãy chọn vài món ngon cho bé cưng nhé!"
          action={
            <Button asChild>
              <Link href="/san-pham">Mua sắm ngay</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order.id} className="border-border/60">
              <CardContent className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3">
                  <div className="flex items-center gap-3">
                    <span className="font-display font-bold">{order.code}</span>
                    <Badge className={ORDER_STATUS_COLORS[order.status]}>
                      {ORDER_STATUS_LABELS[order.status]}
                    </Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(order.createdAt)}
                  </span>
                </div>

                <div className="space-y-3 py-3">
                  {order.items.slice(0, 3).map((it) => (
                    <div key={it.id} className="flex items-center gap-3">
                      <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-muted/40">
                        {it.image && (
                          <Image
                            src={it.image}
                            alt={it.productName}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1 text-sm">
                        <p className="line-clamp-1 font-medium">{it.productName}</p>
                        <p className="text-xs text-muted-foreground">
                          {it.variantName} × {it.quantity}
                        </p>
                      </div>
                      <span className="text-sm">{formatVND(it.unitPrice * it.quantity)}</span>
                    </div>
                  ))}
                  {order.items.length > 3 && (
                    <p className="text-xs text-muted-foreground">
                      và {order.items.length - 3} sản phẩm khác…
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
                  <span className="text-sm">
                    Tổng:{" "}
                    <strong className="font-display text-base text-primary">
                      {formatVND(order.total)}
                    </strong>
                  </span>
                  <div className="flex gap-2">
                    {order.status === "COMPLETED" && (
                      <ReorderButton code={order.code} />
                    )}
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/tai-khoan/don-hang/${order.code}`}>
                        Chi tiết <ChevronRight className="size-4" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
