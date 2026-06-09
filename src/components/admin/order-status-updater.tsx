"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { OrderStatus } from "@prisma/client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateOrderStatus } from "@/lib/actions/admin";
import { ORDER_STATUS_LABELS } from "@/lib/order-status";

const STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PACKING",
  "SHIPPING",
  "COMPLETED",
  "CANCELLED",
  "REFUNDED",
];

export function OrderStatusUpdater({
  orderId,
  current,
}: {
  orderId: string;
  current: OrderStatus;
}) {
  const router = useRouter();
  const [saving, setSaving] = React.useState(false);

  async function onChange(value: string) {
    setSaving(true);
    const res = await updateOrderStatus(orderId, value as OrderStatus);
    setSaving(false);
    if (res.ok) {
      toast.success("Đã cập nhật trạng thái");
      router.refresh();
    } else {
      toast.error(res.error ?? "Lỗi cập nhật");
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Select value={current} onValueChange={onChange} disabled={saving}>
        <SelectTrigger className="w-[180px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {STATUSES.map((s) => (
            <SelectItem key={s} value={s}>
              {ORDER_STATUS_LABELS[s]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {saving && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
    </div>
  );
}
