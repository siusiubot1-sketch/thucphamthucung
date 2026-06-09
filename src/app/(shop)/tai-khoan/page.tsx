import type { Metadata } from "next";
import Link from "next/link";
import { PawPrint, Package, RefreshCw, Heart } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Hồ sơ của tôi" };

export default async function ProfilePage() {
  const session = await auth();
  const user = session!.user;

  const [petCount, orderCount, subCount, wishCount] = await Promise.all([
    prisma.pet.count({ where: { userId: user.id } }),
    prisma.order.count({ where: { userId: user.id } }),
    prisma.subscription.count({
      where: { userId: user.id, status: "ACTIVE" },
    }),
    prisma.wishlist.count({ where: { userId: user.id } }),
  ]);

  const stats = [
    { icon: PawPrint, label: "Thú cưng", value: petCount, href: "/tai-khoan/thu-cung" },
    { icon: Package, label: "Đơn hàng", value: orderCount, href: "/tai-khoan/don-hang" },
    { icon: RefreshCw, label: "Gói định kỳ", value: subCount, href: "/tai-khoan/dinh-ky" },
    { icon: Heart, label: "Yêu thích", value: wishCount, href: "/yeu-thich" },
  ];

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden">
        <div className="h-24 bg-gradient-warm" />
        <CardContent className="-mt-12 p-6">
          <Avatar className="size-24 ring-4 ring-card">
            {user.image && <AvatarImage src={user.image} alt="" />}
            <AvatarFallback className="text-2xl">
              {user.name?.charAt(0).toUpperCase() ?? "U"}
            </AvatarFallback>
          </Avatar>
          <h2 className="mt-3 font-display text-xl font-extrabold">
            {user.name}
          </h2>
          <p className="text-sm text-muted-foreground">{user.email}</p>
          {user.role === "ADMIN" && (
            <Link
              href="/admin"
              className="mt-2 inline-block text-sm font-semibold text-primary hover:underline"
            >
              → Vào trang quản trị
            </Link>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href}>
            <Card className="border-border/60 text-center transition-all hover:-translate-y-1 hover:shadow-soft-lg">
              <CardContent className="flex flex-col items-center gap-1 p-5">
                <s.icon className="size-6 text-primary" />
                <span className="font-display text-2xl font-extrabold">
                  {s.value}
                </span>
                <span className="text-xs text-muted-foreground">{s.label}</span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
