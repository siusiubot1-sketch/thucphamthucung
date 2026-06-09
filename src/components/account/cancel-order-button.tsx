"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cancelOrder } from "@/lib/actions/orders";

export function CancelOrderButton({ code }: { code: string }) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);

  async function onCancel() {
    if (!confirm("Bạn chắc chắn muốn huỷ đơn này?")) return;
    setLoading(true);
    const res = await cancelOrder(code);
    setLoading(false);
    if (res.ok) {
      toast.success("Đã huỷ đơn hàng");
      router.refresh();
    } else {
      toast.error(res.error ?? "Không huỷ được đơn");
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={onCancel}
      disabled={loading}
      className="text-destructive hover:bg-destructive/10"
    >
      {loading ? <Loader2 className="size-4 animate-spin" /> : <X className="size-4" />}
      Huỷ đơn
    </Button>
  );
}
