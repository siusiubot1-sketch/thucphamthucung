"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, ShoppingBag, User, RefreshCw } from "lucide-react";
import { useCartCount } from "@/store/cart";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Trang chủ", icon: Home, exact: true },
  { href: "/san-pham", label: "Sản phẩm", icon: LayoutGrid },
  { href: "/dang-ky-dinh-ky", label: "Định kỳ", icon: RefreshCw },
  { href: "/gio-hang", label: "Giỏ hàng", icon: ShoppingBag, badge: true },
  { href: "/tai-khoan", label: "Tài khoản", icon: User },
];

/** Thanh điều hướng dưới cùng cho mobile (xu hướng 2026). */
export function MobileBottomNav() {
  const pathname = usePathname();
  const cartCount = useCartCount();

  return (
    <nav className="glass fixed inset-x-0 bottom-0 z-40 border-t border-border/60 lg:hidden">
      <div className="grid grid-cols-5">
        {items.map((it) => {
          const active = it.exact
            ? pathname === it.href
            : pathname.startsWith(it.href);
          return (
            <Link
              key={it.href}
              href={it.href}
              className={cn(
                "relative flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium transition-colors",
                active ? "text-primary" : "text-muted-foreground",
              )}
            >
              <span className="relative">
                <it.icon className={cn("size-5", active && "scale-110")} />
                {it.badge && cartCount > 0 && (
                  <span className="absolute -right-2 -top-1.5 grid size-4 place-items-center rounded-full bg-secondary text-[9px] font-bold text-secondary-foreground">
                    {cartCount}
                  </span>
                )}
              </span>
              {it.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
