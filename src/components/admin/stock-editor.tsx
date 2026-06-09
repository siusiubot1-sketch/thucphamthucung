"use client";

import * as React from "react";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { updateStock } from "@/lib/actions/admin";

export function StockEditor({
  variantId,
  stock,
}: {
  variantId: string;
  stock: number;
}) {
  const [value, setValue] = React.useState(stock);
  const [saving, setSaving] = React.useState(false);
  const dirty = value !== stock;

  async function save() {
    setSaving(true);
    const res = await updateStock(variantId, value);
    setSaving(false);
    if (res.ok) toast.success("Đã cập nhật tồn kho");
    else toast.error("Không cập nhật được");
  }

  return (
    <div className="flex items-center gap-2">
      <Input
        type="number"
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        className="h-9 w-24"
      />
      <Button
        size="icon-sm"
        variant={dirty ? "default" : "ghost"}
        onClick={save}
        disabled={!dirty || saving}
        aria-label="Lưu"
      >
        {saving ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
      </Button>
    </div>
  );
}
