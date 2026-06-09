"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Pause, Play, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { SubscriptionInterval } from "@prisma/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  pauseSubscription,
  resumeSubscription,
  cancelSubscription,
  updateSubscriptionInterval,
} from "@/lib/actions/subscriptions";
import { INTERVAL_LABELS, INTERVAL_VALUES } from "@/lib/subscription";
import { formatVND, formatDate } from "@/lib/format";

export interface SubscriptionData {
  id: string;
  status: "ACTIVE" | "PAUSED" | "CANCELLED";
  interval: SubscriptionInterval;
  quantity: number;
  nextDate: string;
  discountPercent: number;
  productName: string;
  variantName: string;
  slug: string;
  image: string;
  price: number;
}

const STATUS_BADGE: Record<
  SubscriptionData["status"],
  { label: string; cls: string }
> = {
  ACTIVE: { label: "Đang chạy", cls: "bg-success/15 text-success" },
  PAUSED: { label: "Tạm dừng", cls: "bg-accent/40 text-accent-foreground" },
  CANCELLED: { label: "Đã huỷ", cls: "bg-destructive/12 text-destructive" },
};

export function SubscriptionList({ subs }: { subs: SubscriptionData[] }) {
  return (
    <div className="space-y-4">
      {subs.map((sub) => (
        <SubscriptionCard key={sub.id} sub={sub} />
      ))}
    </div>
  );
}

function SubscriptionCard({ sub }: { sub: SubscriptionData }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);

  async function run(fn: () => Promise<{ ok: boolean; error?: string }>, msg: string) {
    setBusy(true);
    const res = await fn();
    setBusy(false);
    if (res.ok) {
      toast.success(msg);
      router.refresh();
    } else {
      toast.error(res.error ?? "Có lỗi xảy ra");
    }
  }

  const discounted = Math.round(
    sub.price * sub.quantity * (1 - sub.discountPercent / 100),
  );
  const cancelled = sub.status === "CANCELLED";

  return (
    <Card className="border-border/60">
      <CardContent className="p-5">
        <div className="flex gap-4">
          <Link
            href={`/san-pham/${sub.slug}`}
            className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-muted/40"
          >
            <Image src={sub.image} alt={sub.productName} fill sizes="80px" className="object-cover" />
          </Link>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <Link
                href={`/san-pham/${sub.slug}`}
                className="line-clamp-1 font-semibold hover:text-primary"
              >
                {sub.productName}
              </Link>
              <Badge className={STATUS_BADGE[sub.status].cls}>
                {STATUS_BADGE[sub.status].label}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {sub.variantName} × {sub.quantity}
            </p>
            <p className="mt-1 text-sm">
              <span className="font-bold text-primary">{formatVND(discounted)}</span>
              <span className="ml-1 text-xs text-muted-foreground">
                /lần • giảm {sub.discountPercent}%
              </span>
            </p>
            {!cancelled && (
              <p className="mt-0.5 text-xs text-muted-foreground">
                📅 Giao kế tiếp: {formatDate(sub.nextDate)}
              </p>
            )}
          </div>
        </div>

        {!cancelled && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/60 pt-4">
            <Select
              value={sub.interval}
              onValueChange={(v) =>
                run(
                  () => updateSubscriptionInterval(sub.id, v as SubscriptionInterval),
                  "Đã đổi chu kỳ giao",
                )
              }
            >
              <SelectTrigger className="h-9 w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {INTERVAL_VALUES.map((v) => (
                  <SelectItem key={v} value={v}>
                    {INTERVAL_LABELS[v]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {sub.status === "ACTIVE" ? (
              <Button
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => run(() => pauseSubscription(sub.id), "Đã tạm dừng gói")}
              >
                <Pause className="size-4" /> Tạm dừng
              </Button>
            ) : (
              <Button
                variant="soft"
                size="sm"
                disabled={busy}
                onClick={() => run(() => resumeSubscription(sub.id), "Đã kích hoạt lại gói")}
              >
                <Play className="size-4" /> Tiếp tục
              </Button>
            )}

            <Button
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={() => {
                if (confirm("Huỷ gói định kỳ này?"))
                  run(() => cancelSubscription(sub.id), "Đã huỷ gói định kỳ");
              }}
              className="text-muted-foreground hover:text-destructive"
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : <X className="size-4" />}
              Huỷ gói
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
