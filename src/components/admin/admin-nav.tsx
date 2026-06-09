"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingCart,
  TicketPercent,
  Star,
  Users,
  Newspaper,
  Store,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const items: { href: string; label: string; icon: LucideIcon; exact?: boolean }[] = [
  { href: "/admin", label: "Tổng quan", icon: LayoutDashboard, exact: true },
  { href: "/admin/san-pham", label: "Sản phẩm", icon: Package },
  { href: "/admin/kho", label: "Quản lý kho", icon: Boxes },
  { href: "/admin/don-hang", label: "Đơn hàng", icon: ShoppingCart },
  { href: "/admin/ma-giam-gia", label: "Mã giảm giá", icon: TicketPercent },
  { href: "/admin/danh-gia", label: "Đánh giá", icon: Star },
  { href: "/admin/nguoi-dung", label: "Người dùng", icon: Users },
  { href: "/admin/blog", label: "Blog", icon: Newspaper },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1.5 overflow-x-auto p-3 no-scrollbar lg:flex-col lg:overflow-visible">
      {items.map((it) => {
        const active = it.exact
          ? pathname === it.href
          : pathname.startsWith(it.href);
        return (
          <Link
            key={it.href}
            href={it.href}
            className={cn(
              "flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-primary text-primary-foreground shadow-soft"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <it.icon className="size-[18px]" />
            <span className="whitespace-nowrap">{it.label}</span>
          </Link>
        );
      })}
      <Link
        href="/"
        className="flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted"
      >
        <Store className="size-[18px]" />
        <span className="whitespace-nowrap">Về cửa hàng</span>
      </Link>
    </nav>
  );
}
