"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Loader2, TicketPercent } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { upsertCoupon, deleteCoupon } from "@/lib/actions/admin";
import { formatVND } from "@/lib/format";

export interface CouponData {
  id: string;
  code: string;
  description: string | null;
  type: "PERCENT" | "FIXED";
  value: number;
  maxDiscount: number | null;
  minOrder: number;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
}

export function CouponManager({ coupons }: { coupons: CouponData[] }) {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Mã giảm giá</h1>
          <p className="text-sm text-muted-foreground">{coupons.length} mã</p>
        </div>
        <CouponDialog />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {coupons.map((c) => (
          <CouponCard key={c.id} coupon={c} />
        ))}
      </div>
    </div>
  );
}

function CouponCard({ coupon }: { coupon: CouponData }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);

  async function onDelete() {
    if (!confirm(`Xoá mã ${coupon.code}?`)) return;
    setBusy(true);
    const res = await deleteCoupon(coupon.id);
    setBusy(false);
    if (res.ok) {
      toast.success("Đã xoá mã");
      router.refresh();
    } else toast.error("Không xoá được");
  }

  return (
    <Card className="border-border/60">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-xl bg-primary/12 text-primary">
              <TicketPercent className="size-5" />
            </span>
            <div>
              <p className="font-display font-bold">{coupon.code}</p>
              <Badge variant={coupon.isActive ? "success" : "outline"} className="text-[10px]">
                {coupon.isActive ? "Đang chạy" : "Tắt"}
              </Badge>
            </div>
          </div>
          <div className="flex gap-1">
            <CouponDialog
              coupon={coupon}
              trigger={
                <Button variant="ghost" size="icon-sm">
                  <Pencil className="size-4" />
                </Button>
              }
            />
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onDelete}
              disabled={busy}
              className="text-muted-foreground hover:text-destructive"
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
            </Button>
          </div>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">{coupon.description}</p>
        <div className="mt-2 text-sm">
          <span className="font-semibold text-primary">
            {coupon.type === "PERCENT" ? `Giảm ${coupon.value}%` : `Giảm ${formatVND(coupon.value)}`}
          </span>
          {coupon.minOrder > 0 && (
            <span className="text-muted-foreground"> • đơn từ {formatVND(coupon.minOrder)}</span>
          )}
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          Đã dùng {coupon.usedCount}
          {coupon.usageLimit ? `/${coupon.usageLimit}` : ""}
        </p>
      </CardContent>
    </Card>
  );
}

function CouponDialog({
  coupon,
  trigger,
}: {
  coupon?: CouponData;
  trigger?: React.ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState({
    code: coupon?.code ?? "",
    description: coupon?.description ?? "",
    type: coupon?.type ?? "PERCENT",
    value: coupon?.value ?? 10,
    maxDiscount: coupon?.maxDiscount ?? 0,
    minOrder: coupon?.minOrder ?? 0,
    usageLimit: coupon?.usageLimit ?? 0,
    isActive: coupon?.isActive ?? true,
  });

  function set<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function save() {
    setSaving(true);
    const res = await upsertCoupon({
      id: coupon?.id,
      code: form.code,
      description: form.description,
      type: form.type as "PERCENT" | "FIXED",
      value: form.value,
      maxDiscount: form.maxDiscount || null,
      minOrder: form.minOrder,
      usageLimit: form.usageLimit || null,
      isActive: form.isActive,
    });
    setSaving(false);
    if (res.ok) {
      toast.success(coupon ? "Đã cập nhật mã" : "Đã tạo mã 🎟️");
      setOpen(false);
      router.refresh();
    } else toast.error(res.error || "Không lưu được");
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button>
            <Plus className="size-4" /> Tạo mã
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{coupon ? "Sửa mã giảm giá" : "Tạo mã giảm giá"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label>Mã code *</Label>
            <Input
              value={form.code}
              onChange={(e) => set("code", e.target.value.toUpperCase())}
              placeholder="PAWFOOD10"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Mô tả</Label>
            <Input value={form.description} onChange={(e) => set("description", e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Loại</Label>
              <Select
                value={form.type}
                onValueChange={(v) => set("type", v as "PERCENT" | "FIXED")}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PERCENT">Phần trăm (%)</SelectItem>
                  <SelectItem value="FIXED">Số tiền (₫)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Giá trị</Label>
              <Input
                type="number"
                value={form.value}
                onChange={(e) => set("value", Number(e.target.value))}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Giảm tối đa (₫)</Label>
              <Input
                type="number"
                value={form.maxDiscount}
                onChange={(e) => set("maxDiscount", Number(e.target.value))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Đơn tối thiểu (₫)</Label>
              <Input
                type="number"
                value={form.minOrder}
                onChange={(e) => set("minOrder", Number(e.target.value))}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Giới hạn lượt (0 = ∞)</Label>
              <Input
                type="number"
                value={form.usageLimit}
                onChange={(e) => set("usageLimit", Number(e.target.value))}
              />
            </div>
            <div className="flex items-end justify-between rounded-2xl bg-muted/40 px-4 py-2.5">
              <Label>Kích hoạt</Label>
              <Switch checked={form.isActive} onCheckedChange={(v) => set("isActive", v)} />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={save} disabled={saving}>
            {saving && <Loader2 className="size-4 animate-spin" />}
            Lưu
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
