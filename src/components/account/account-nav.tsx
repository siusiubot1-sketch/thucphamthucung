"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  User,
  PawPrint,
  Package,
  MapPin,
  RefreshCw,
  Bell,
  Heart,
  LogOut,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/tai-khoan", label: "Hồ sơ của tôi", icon: User, exact: true },
  { href: "/tai-khoan/thu-cung", label: "Hồ sơ thú cưng", icon: PawPrint },
  { href: "/tai-khoan/don-hang", label: "Đơn hàng", icon: Package },
  { href: "/tai-khoan/dinh-ky", label: "Giao định kỳ", icon: RefreshCw },
  { href: "/tai-khoan/dia-chi", label: "Sổ địa chỉ", icon: MapPin },
  { href: "/yeu-thich", label: "Yêu thích", icon: Heart },
  { href: "/tai-khoan/thong-bao", label: "Thông báo", icon: Bell },
];

export function AccountNav() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-2 overflow-x-auto rounded-2xl border border-border/60 bg-card p-2 no-scrollbar lg:flex-col lg:overflow-visible">
      {items.map((it) => {
        const active = it.exact
          ? pathname === it.href
          : pathname.startsWith(it.href);
        return (
          <Link
            key={it.href}
            href={it.href}
            className={cn(
              "flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors lg:shrink",
              active
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <it.icon className="size-[18px]" />
            <span className="whitespace-nowrap">{it.label}</span>
          </Link>
        );
      })}
      <button
        onClick={() => signOut({ callbackUrl: "/" })}
        className="flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive lg:shrink"
      >
        <LogOut className="size-[18px]" />
        <span className="whitespace-nowrap">Đăng xuất</span>
      </button>
    </nav>
  );
}
