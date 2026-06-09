import Link from "next/link";
import {
  DollarSign,
  ShoppingCart,
  Users,
  RefreshCw,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RevenueChart, OrderStatusChart } from "@/components/admin/charts";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_COLORS,
} from "@/lib/order-status";
import { formatVND, formatNumber, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const now = new Date();
  const last7 = new Date();
  last7.setDate(last7.getDate() - 6);
  last7.setHours(0, 0, 0, 0);

  const [
    revenueAgg,
    orderCount,
    customerCount,
    activeSubs,
    recentOrders,
    weekOrders,
    statusGroups,
    bestSellers,
    lowStock,
  ] = await Promise.all([
    prisma.order.aggregate({
      where: { status: { notIn: ["CANCELLED", "REFUNDED"] } },
      _sum: { total: true },
    }),
    prisma.order.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.subscription.count({ where: { status: "ACTIVE" } }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { user: { select: { name: true } } },
    }),
    prisma.order.findMany({
      where: {
        createdAt: { gte: last7 },
        status: { notIn: ["CANCELLED", "REFUNDED"] },
      },
      select: { total: true, createdAt: true },
    }),
    prisma.order.groupBy({ by: ["status"], _count: true }),
    prisma.product.findMany({
      orderBy: { soldCount: "desc" },
      take: 5,
      select: { id: true, name: true, soldCount: true, rating: true, images: true },
    }),
    prisma.productVariant.findMany({
      where: { stock: { lte: 10 } },
      orderBy: { stock: "asc" },
      take: 6,
      include: { product: { select: { name: true, slug: true } } },
    }),
  ]);

  // Doanh thu theo ngày (7 ngày)
  const days: { label: string; revenue: number }[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(last7);
    d.setDate(last7.getDate() + i);
    const label = `${d.getDate()}/${d.getMonth() + 1}`;
    const revenue = weekOrders
      .filter(
        (o) =>
          o.createdAt.getDate() === d.getDate() &&
          o.createdAt.getMonth() === d.getMonth(),
      )
      .reduce((s, o) => s + o.total, 0);
    days.push({ label, revenue });
  }

  const statusData = statusGroups.map((g) => ({
    label: ORDER_STATUS_LABELS[g.status],
    value: g._count,
  }));

  const stats = [
    {
      icon: DollarSign,
      label: "Tổng doanh thu",
      value: formatVND(revenueAgg._sum.total ?? 0),
      tint: "bg-primary/12 text-primary",
    },
    {
      icon: ShoppingCart,
      label: "Tổng đơn hàng",
      value: formatNumber(orderCount),
      tint: "bg-secondary/20 text-secondary-foreground",
    },
    {
      icon: Users,
      label: "Khách hàng",
      value: formatNumber(customerCount),
      tint: "bg-accent/40 text-accent-foreground",
    },
    {
      icon: RefreshCw,
      label: "Gói định kỳ đang chạy",
      value: formatNumber(activeSubs),
      tint: "bg-success/15 text-success",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Tổng quan 📊</h1>
        <p className="text-sm text-muted-foreground">
          Cập nhật {formatDate(now)}
        </p>
      </div>

      {/* Thẻ thống kê */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="border-border/60">
            <CardContent className="flex items-center gap-4 p-5">
              <span className={`grid size-12 place-items-center rounded-2xl ${s.tint}`}>
                <s.icon className="size-6" />
              </span>
              <div>
                <p className="font-display text-xl font-extrabold">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Biểu đồ */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-border/60">
          <CardContent className="p-5">
            <h2 className="mb-4 flex items-center gap-2 font-display font-bold">
              <TrendingUp className="size-4 text-primary" /> Doanh thu 7 ngày
            </h2>
            <RevenueChart data={days} />
          </CardContent>
        </Card>
        <Card className="border-border/60">
          <CardContent className="p-5">
            <h2 className="mb-4 font-display font-bold">Đơn theo trạng thái</h2>
            {statusData.length ? (
              <OrderStatusChart data={statusData} />
            ) : (
              <p className="py-20 text-center text-sm text-muted-foreground">
                Chưa có đơn hàng
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Đơn gần đây */}
        <Card className="border-border/60">
          <CardContent className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display font-bold">Đơn hàng gần đây</h2>
              <Link
                href="/admin/don-hang"
                className="flex items-center gap-1 text-sm font-medium text-primary"
              >
                Tất cả <ArrowRight className="size-3.5" />
              </Link>
            </div>
            <div className="space-y-2">
              {recentOrders.map((o) => (
                <Link
                  key={o.id}
                  href={`/admin/don-hang/${o.code}`}
                  className="flex items-center justify-between rounded-xl px-3 py-2 text-sm hover:bg-muted"
                >
                  <div>
                    <p className="font-semibold">{o.code}</p>
                    <p className="text-xs text-muted-foreground">{o.user.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{formatVND(o.total)}</p>
                    <Badge className={`${ORDER_STATUS_COLORS[o.status]} text-[10px]`}>
                      {ORDER_STATUS_LABELS[o.status]}
                    </Badge>
                  </div>
                </Link>
              ))}
              {recentOrders.length === 0 && (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  Chưa có đơn hàng
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Cảnh báo tồn kho */}
        <Card className="border-border/60">
          <CardContent className="p-5">
            <h2 className="mb-3 flex items-center gap-2 font-display font-bold">
              <AlertTriangle className="size-4 text-secondary-foreground" /> Sắp hết hàng
            </h2>
            <div className="space-y-2">
              {lowStock.map((v) => (
                <div
                  key={v.id}
                  className="flex items-center justify-between rounded-xl px-3 py-2 text-sm"
                >
                  <div className="min-w-0">
                    <p className="line-clamp-1 font-medium">{v.product.name}</p>
                    <p className="text-xs text-muted-foreground">{v.name}</p>
                  </div>
                  <Badge
                    variant={v.stock === 0 ? "destructive" : "accent"}
                    className="shrink-0"
                  >
                    {v.stock === 0 ? "Hết hàng" : `Còn ${v.stock}`}
                  </Badge>
                </div>
              ))}
              {lowStock.length === 0 && (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  Kho đầy đủ 👍
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bán chạy */}
      <Card className="border-border/60">
        <CardContent className="p-5">
          <h2 className="mb-3 font-display font-bold">🔥 Sản phẩm bán chạy</h2>
          <div className="space-y-2">
            {bestSellers.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3 text-sm">
                <span className="grid size-7 place-items-center rounded-lg bg-muted font-bold text-muted-foreground">
                  {i + 1}
                </span>
                <p className="line-clamp-1 flex-1 font-medium">{p.name}</p>
                <span className="text-muted-foreground">
                  Đã bán {formatNumber(p.soldCount)}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
