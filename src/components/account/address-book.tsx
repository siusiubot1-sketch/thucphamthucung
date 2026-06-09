"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, MapPin, Star, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AddressFormDialog } from "@/components/account/address-form-dialog";
import { deleteAddress, setDefaultAddress } from "@/lib/actions/address";

interface Address {
  id: string;
  fullName: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  street: string;
  note: string | null;
  isDefault: boolean;
}

export function AddressBook({ addresses }: { addresses: Address[] }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState<string | null>(null);

  async function onDelete(id: string) {
    if (!confirm("Xoá địa chỉ này?")) return;
    setBusy(id);
    const res = await deleteAddress(id);
    setBusy(null);
    if (res.ok) {
      toast.success("Đã xoá địa chỉ");
      router.refresh();
    } else toast.error("Không xoá được");
  }

  async function onSetDefault(id: string) {
    setBusy(id);
    const res = await setDefaultAddress(id);
    setBusy(null);
    if (res.ok) {
      toast.success("Đã đặt làm mặc định");
      router.refresh();
    }
  }

  return (
    <div className="space-y-4">
      {addresses.map((a) => (
        <Card key={a.id} className="border-border/60">
          <CardContent className="flex items-start gap-3 p-5">
            <MapPin className="mt-0.5 size-5 shrink-0 text-primary" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{a.fullName}</span>
                <span className="text-sm text-muted-foreground">{a.phone}</span>
                {a.isDefault && (
                  <Badge variant="secondary" className="text-[10px]">
                    Mặc định
                  </Badge>
                )}
              </div>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {a.street}, {a.ward}, {a.district}, {a.province}
              </p>
              {a.note && (
                <p className="mt-0.5 text-xs text-muted-foreground">📝 {a.note}</p>
              )}
              <div className="mt-2 flex flex-wrap gap-2">
                {!a.isDefault && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onSetDefault(a.id)}
                    disabled={busy === a.id}
                  >
                    <Star className="size-3.5" /> Đặt mặc định
                  </Button>
                )}
                <AddressFormDialog
                  address={a}
                  onSaved={() => router.refresh()}
                  trigger={
                    <Button variant="ghost" size="sm">
                      <Pencil className="size-3.5" /> Sửa
                    </Button>
                  }
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDelete(a.id)}
                  disabled={busy === a.id}
                  className="text-muted-foreground hover:text-destructive"
                >
                  {busy === a.id ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="size-3.5" />
                  )}
                  Xoá
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
