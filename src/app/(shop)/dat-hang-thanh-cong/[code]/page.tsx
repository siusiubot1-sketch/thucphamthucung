import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CheckCircle2, Package, Home } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PAYMENT_LABELS } from "@/lib/payments";
import { formatVND } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Đặt hàng thành công" };

export default async function OrderSuccessPage({
  params,
}: {
  params: { code: string };
}) {
  const session = await auth();
  if (!session?.user) redirect("/dang-nhap");

  const order = await prisma.order.findFirst({
    where: { code: params.code, userId: session.user.id },
    include: { payment: true, address: true },
  });
  if (!order) notFound();

  return (
    <div className="container-app max-w-2xl py-12">
      <Card className="overflow-hidden border-border/60 text-center">
        <div className="bg-gradient-soft px-6 pt-10">
          <div className="mx-auto grid size-20 place-items-center rounded-full bg-success text-white shadow-soft animate-fade-up">
            <CheckCircle2 className="size-10" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-extrabold">
            Đặt hàng thành công! 🎉
          </h1>
          <p className="mt-1 pb-8 text-muted-foreground">
            Cảm ơn bạn đã tin tưởng PawFood. Bé cưng sắp có đồ ngon rồi! 🐾
          </p>
        </div>

        <CardContent className="space-y-4 p-6 text-left">
          <div className="flex items-center justify-between rounded-2xl bg-muted/40 px-4 py-3">
            <span className="text-sm text-muted-foreground">Mã đơn hàng</span>
            <span className="font-display font-extrabold text-primary">
              {order.code}
            </span>
          </div>

          <div className="space-y-2 text-sm">
            <Row label="Tổng thanh toán" value={formatVND(order.total)} bold />
            <Row
              label="Thanh toán"
              value={PAYMENT_LABELS[order.payment?.method ?? "COD"].label}
            />
            {order.address && (
              <Row
                label="Giao đến"
                value={`${order.address.street}, ${order.address.ward}, ${order.address.district}, ${order.address.province}`}
              />
            )}
          </div>

          <div className="flex flex-col gap-2 pt-2 sm:flex-row">
            <Button asChild variant="gradient" className="flex-1">
              <Link href={`/tai-khoan/don-hang/${order.code}`}>
                <Package className="size-4" /> Theo dõi đơn hàng
              </Link>
            </Button>
            <Button asChild variant="outline" className="flex-1">
              <Link href="/san-pham">
                <Home className="size-4" /> Tiếp tục mua sắm
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Row({
  label,
  value,
  bold,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className={`text-right ${bold ? "font-bold text-primary" : "font-medium"}`}>
        {value}
      </span>
    </div>
  );
}
