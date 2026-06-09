"use client";

import * as React from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import {
  Search,
  ShoppingBag,
  Heart,
  Menu,
  User,
  LogOut,
  LayoutDashboard,
  PawPrint,
  Package,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NotificationBell } from "@/components/layout/notification-bell";
import { SPECIES, NEEDS } from "@/lib/nav";
import { useCartCount } from "@/store/cart";

export function Header() {
  const { data: session } = useSession();
  const cartCount = useCartCount();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const user = session?.user;
  const isAdmin = (user as { role?: string } | undefined)?.role === "ADMIN";

  return (
    <header className="glass sticky top-0 z-50">
      <div className="container-app flex h-16 items-center gap-3 md:h-18">
        {/* Mobile: nút menu */}
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          aria-label="Mở menu"
          onClick={() => setMobileOpen(true)}
        >
          <Menu className="size-5" />
        </Button>

        <Logo />

        {/* Thanh tìm kiếm — ẩn trên mobile */}
        <form
          action="/san-pham"
          className="relative ml-2 hidden flex-1 items-center md:flex"
        >
          <Search className="pointer-events-none absolute left-4 size-4 text-muted-foreground" />
          <Input
            name="q"
            placeholder="Tìm thức ăn, snack, phụ kiện cho thú cưng…"
            className="h-11 rounded-full pl-11"
          />
        </form>

        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle />

          <Button
            variant="ghost"
            size="icon"
            asChild
            aria-label="Yêu thích"
            className="hidden sm:inline-flex"
          >
            <Link href="/yeu-thich">
              <Heart className="size-5" />
            </Link>
          </Button>

          {user && <NotificationBell />}

          {/* Giỏ hàng có badge số lượng */}
          <Button
            variant="ghost"
            size="icon"
            asChild
            aria-label="Giỏ hàng"
            className="relative"
          >
            <Link href="/gio-hang">
              <ShoppingBag className="size-5" />
              <AnimatePresence>
                {cartCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -right-0.5 -top-0.5 grid size-5 place-items-center rounded-full bg-secondary text-[10px] font-bold text-secondary-foreground"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          </Button>

          {/* Tài khoản */}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="ml-1 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label="Tài khoản"
                >
                  <Avatar>
                    {user.image && <AvatarImage src={user.image} alt="" />}
                    <AvatarFallback>
                      {user.name?.charAt(0).toUpperCase() ?? "U"}
                    </AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="font-semibold text-foreground">
                    {user.name}
                  </div>
                  <div className="truncate text-xs font-normal text-muted-foreground">
                    {user.email}
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/tai-khoan">
                    <User /> Hồ sơ của tôi
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/tai-khoan/thu-cung">
                    <PawPrint /> Hồ sơ thú cưng
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/tai-khoan/don-hang">
                    <Package /> Đơn hàng của tôi
                  </Link>
                </DropdownMenuItem>
                {isAdmin && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/admin">
                        <LayoutDashboard /> Trang quản trị
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="text-destructive focus:bg-destructive/10"
                >
                  <LogOut className="!text-destructive" /> Đăng xuất
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild size="sm" className="ml-1 hidden sm:inline-flex">
              <Link href="/dang-nhap">Đăng nhập</Link>
            </Button>
          )}
        </div>
      </div>

      {/* Thanh danh mục theo loài — desktop */}
      <nav className="hidden border-t border-border/50 lg:block">
        <div className="container-app flex h-12 items-center gap-1 text-sm">
          {SPECIES.map((s) => (
            <Link
              key={s.slug}
              href={`/san-pham?loai=${s.slug}`}
              className="chip hover:bg-primary/10 hover:text-primary"
            >
              <span aria-hidden>{s.emoji}</span>
              {s.label}
            </Link>
          ))}
          <span className="mx-1 h-5 w-px bg-border" />
          {NEEDS.map((n) => (
            <Link
              key={n.slug}
              href={`/san-pham?nhu-cau=${n.slug}`}
              className="chip text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <n.icon className="size-4" />
              {n.label}
            </Link>
          ))}
          <Link
            href="/dang-ky-dinh-ky"
            className="chip ml-auto bg-secondary/15 text-secondary-foreground hover:bg-secondary/25"
          >
            🔄 Giao định kỳ • giảm 10%
          </Link>
        </div>
      </nav>

      {/* Drawer menu mobile */}
      <AnimatePresence>
        {mobileOpen && (
          <MobileMenu onClose={() => setMobileOpen(false)} isAdmin={isAdmin} />
        )}
      </AnimatePresence>
    </header>
  );
}

function MobileMenu({
  onClose,
  isAdmin,
}: {
  onClose: () => void;
  isAdmin: boolean;
}) {
  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-sm lg:hidden"
      />
      <motion.aside
        initial={{ x: "-100%" }}
        animate={{ x: 0 }}
        exit={{ x: "-100%" }}
        transition={{ type: "spring", damping: 28, stiffness: 280 }}
        className="fixed inset-y-0 left-0 z-50 w-[82%] max-w-sm overflow-y-auto bg-card p-5 shadow-soft-lg lg:hidden"
      >
        <div className="flex items-center justify-between">
          <Logo />
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Đóng">
            <X className="size-5" />
          </Button>
        </div>

        <form action="/san-pham" className="relative mt-5">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input name="q" placeholder="Tìm kiếm…" className="rounded-full pl-11" />
        </form>

        <p className="mt-6 mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Theo loài
        </p>
        <div className="grid grid-cols-2 gap-2">
          {SPECIES.map((s) => (
            <Link
              key={s.slug}
              href={`/san-pham?loai=${s.slug}`}
              onClick={onClose}
              className="flex items-center gap-2 rounded-2xl bg-muted/60 px-3 py-2.5 font-medium"
            >
              <span className="text-lg">{s.emoji}</span>
              {s.label}
            </Link>
          ))}
        </div>

        <p className="mt-6 mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Theo nhu cầu
        </p>
        <div className="flex flex-col gap-1">
          {NEEDS.map((n) => (
            <Link
              key={n.slug}
              href={`/san-pham?nhu-cau=${n.slug}`}
              onClick={onClose}
              className="flex items-center gap-3 rounded-2xl px-3 py-2.5 hover:bg-muted"
            >
              <n.icon className="size-4 text-primary" />
              {n.label}
            </Link>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-2">
          <Button asChild variant="gradient" className="w-full">
            <Link href="/dang-ky-dinh-ky" onClick={onClose}>
              🔄 Đăng ký giao định kỳ
            </Link>
          </Button>
          {isAdmin && (
            <Button asChild variant="outline" className="w-full">
              <Link href="/admin" onClick={onClose}>
                <LayoutDashboard className="size-4" /> Trang quản trị
              </Link>
            </Button>
          )}
        </div>
      </motion.aside>
    </>
  );
}
