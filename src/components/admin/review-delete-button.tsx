"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteReview } from "@/lib/actions/admin";

export function ReviewDeleteButton({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);

  async function onDelete() {
    if (!confirm("Xoá đánh giá này?")) return;
    setBusy(true);
    const res = await deleteReview(id);
    setBusy(false);
    if (res.ok) {
      toast.success("Đã xoá đánh giá");
      router.refresh();
    } else toast.error("Không xoá được");
  }

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={onDelete}
      disabled={busy}
      className="text-muted-foreground hover:text-destructive"
    >
      {busy ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
    </Button>
  );
}
