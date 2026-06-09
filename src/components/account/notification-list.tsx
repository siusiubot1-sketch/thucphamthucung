"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Package,
  Tag,
  RefreshCw,
  Bell,
  CheckCheck,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { markRead, markAllRead } from "@/lib/actions/notifications";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface Notification {
  id: string;
  type: "ORDER" | "PROMOTION" | "SUBSCRIPTION" | "SYSTEM";
  title: string;
  body: string | null;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

const ICONS: Record<Notification["type"], LucideIcon> = {
  ORDER: Package,
  PROMOTION: Tag,
  SUBSCRIPTION: RefreshCw,
  SYSTEM: Bell,
};

export function NotificationList({ items }: { items: Notification[] }) {
  const router = useRouter();
  const hasUnread = items.some((i) => !i.isRead);

  async function onClickItem(n: Notification) {
    if (!n.isRead) await markRead(n.id);
    if (n.link) router.push(n.link);
    else router.refresh();
  }

  return (
    <div className="space-y-3">
      {hasUnread && (
        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={async () => {
              await markAllRead();
              router.refresh();
            }}
          >
            <CheckCheck className="size-4" /> Đánh dấu tất cả đã đọc
          </Button>
        </div>
      )}
      {items.map((n) => {
        const Icon = ICONS[n.type];
        return (
          <button
            key={n.id}
            onClick={() => onClickItem(n)}
            className={cn(
              "flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-colors",
              n.isRead
                ? "border-border/60 bg-card hover:bg-muted/40"
                : "border-primary/30 bg-primary/5 hover:bg-primary/10",
            )}
          >
            <span
              className={cn(
                "grid size-10 shrink-0 place-items-center rounded-xl",
                n.isRead ? "bg-muted text-muted-foreground" : "bg-primary/15 text-primary",
              )}
            >
              <Icon className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className={cn("text-sm", !n.isRead && "font-semibold")}>
                  {n.title}
                </p>
                {!n.isRead && <span className="size-2 shrink-0 rounded-full bg-primary" />}
              </div>
              {n.body && (
                <p className="mt-0.5 text-sm text-muted-foreground">{n.body}</p>
              )}
              <p className="mt-1 text-xs text-muted-foreground">
                {formatDate(n.createdAt)}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
