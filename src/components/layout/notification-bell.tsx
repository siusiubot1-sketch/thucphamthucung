"use client";

import * as React from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getUnreadCount } from "@/lib/actions/notifications";

/** Chuông thông báo với số chưa đọc (poll nhẹ mỗi 60s). */
export function NotificationBell() {
  const [count, setCount] = React.useState(0);

  React.useEffect(() => {
    let active = true;
    const load = () => getUnreadCount().then((c) => active && setCount(c));
    load();
    const t = setInterval(load, 60000);
    return () => {
      active = false;
      clearInterval(t);
    };
  }, []);

  return (
    <Button
      variant="ghost"
      size="icon"
      asChild
      aria-label="Thông báo"
      className="relative hidden sm:inline-flex"
    >
      <Link href="/tai-khoan/thong-bao">
        <Bell className="size-5" />
        {count > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid size-5 place-items-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </Link>
    </Button>
  );
}
