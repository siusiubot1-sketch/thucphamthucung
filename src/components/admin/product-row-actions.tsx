"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toggleProductActive, deleteProduct } from "@/lib/actions/admin";

export function ProductRowActions({
  id,
  isActive,
}: {
  id: string;
  isActive: boolean;
}) {
  const router = useRouter();
  const [active, setActive] = React.useState(isActive);
  const [busy, setBusy] = React.useState(false);

  async function onToggle(v: boolean) {
    setActive(v);
    const res = await toggleProductActive(id, v);
    if (!res.ok) {
      setActive(!v);
      toast.error("Không cập nhật được");
    }
  }

  async function onDelete() {
    if (!confirm("Xoá sản phẩm này?")) return;
    setBusy(true);
    const res = await deleteProduct(id);
    setBusy(false);
    if (res.ok) {
      toast.success("Đã xoá sản phẩm");
      router.refresh();
    } else {
      toast.error(res.error);
      router.refresh();
    }
  }

  return (
    <div className="flex items-center justify-end gap-1">
      <Switch checked={active} onCheckedChange={onToggle} aria-label="Đang bán" />
      <Button asChild variant="ghost" size="icon-sm">
        <Link href={`/admin/san-pham/${id}`} aria-label="Sửa">
          <Pencil className="size-4" />
        </Link>
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={onDelete}
        disabled={busy}
        className="text-muted-foreground hover:text-destructive"
        aria-label="Xoá"
      >
        {busy ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
      </Button>
    </div>
  );
}
