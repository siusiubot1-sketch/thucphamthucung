import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { OrderStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_COLORS,
} from "@/lib/order-status";
import { formatVND, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const FILTERS: { value: string; label: string }[] = [
  { value: "", label: "Tất cả" },
  { value: "PENDING", label: "Chờ xác nhận" },
  { value: "CONFIRMED", label: "Đã xác nhận" },
  { value: "PACKING", label: "Đóng gói" },
  { value: "SHIPPING", label: "Đang giao" },
  { value: "COMPLETED", label: "Hoàn tất" },
  { value: "CANCELLED", label: "Đã huỷ" },
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  const status = searchParams.status as OrderStatus | undefined;
  const where: Prisma.OrderWhereInput = status ? { status } : {};

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true, email: true } },
      _count: { select: { items: true } },
    },
  });

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-extrabold">Đơn hàng</h1>

      {/* Bộ lọc trạng thái */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link
            key={f.value}
            href={f.value ? `/admin/don-hang?status=${f.value}` : "/admin/don-hang"}
            className={cn(
              "chip border text-sm",
              (searchParams.status ?? "") === f.value
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-card text-muted-foreground hover:border-primary/40",
            )}
          >
            {f.label}
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <EmptyState emoji="📦" title="Không có đơn hàng" />
      ) : (
        <Card className="overflow-hidden border-border/60">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border/60 bg-muted/30 text-left text-xs text-muted-foreground">
                  <tr>
                    <th className="p-4 font-medium">Mã đơn</th>
                    <th className="p-4 font-medium">Khách hàng</th>
                    <th className="p-4 font-medium">SP</th>
                    <th className="p-4 font-medium">Tổng</th>
                    <th className="p-4 font-medium">Trạng thái</th>
                    <th className="p-4 font-medium">Ngày</th>
                    <th className="p-4"></th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} className="border-b border-border/40 last:border-0 hover:bg-muted/20">
                      <td className="p-4 font-semibold">{o.code}</td>
                      <td className="p-4">
                        <p className="font-medium">{o.user.name}</p>
                        <p className="text-xs text-muted-foreground">{o.user.email}</p>
                      </td>
                      <td className="p-4 text-muted-foreground">{o._count.items}</td>
                      <td className="p-4 font-semibold">{formatVND(o.total)}</td>
                      <td className="p-4">
                        <Badge className={ORDER_STATUS_COLORS[o.status]}>
                          {ORDER_STATUS_LABELS[o.status]}
                        </Badge>
                      </td>
                      <td className="p-4 text-xs text-muted-foreground">
                        {formatDate(o.createdAt)}
                      </td>
                      <td className="p-4 text-right">
                        <Link
                          href={`/admin/don-hang/${o.code}`}
                          className="inline-flex items-center gap-1 text-sm font-medium text-primary"
                        >
                          Chi tiết <ChevronRight className="size-4" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
