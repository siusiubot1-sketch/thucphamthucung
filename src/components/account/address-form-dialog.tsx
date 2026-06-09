"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { addressSchema, type AddressInput } from "@/lib/validations/checkout";
import { createAddress, updateAddress } from "@/lib/actions/address";

interface AddressData {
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

export function AddressFormDialog({
  address,
  trigger,
  onSaved,
}: {
  address?: AddressData;
  trigger?: React.ReactNode;
  onSaved?: () => void;
}) {
  const [open, setOpen] = React.useState(false);
  const isEdit = !!address;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddressInput>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      fullName: address?.fullName ?? "",
      phone: address?.phone ?? "",
      province: address?.province ?? "",
      district: address?.district ?? "",
      ward: address?.ward ?? "",
      street: address?.street ?? "",
      note: address?.note ?? "",
      isDefault: address?.isDefault ?? false,
    },
  });

  async function onSubmit(data: AddressInput) {
    const res = isEdit
      ? await updateAddress(address!.id, data)
      : await createAddress(data);
    if (!res.ok) {
      toast.error("Không lưu được địa chỉ");
      return;
    }
    toast.success(isEdit ? "Đã cập nhật địa chỉ" : "Đã thêm địa chỉ 📍");
    setOpen(false);
    if (!isEdit) reset();
    onSaved?.();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="outline">
            <Plus className="size-4" /> Thêm địa chỉ
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Sửa địa chỉ" : "Thêm địa chỉ mới"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="fullName">Họ tên *</Label>
              <Input id="fullName" {...register("fullName")} />
              {errors.fullName && (
                <p className="text-xs text-destructive">{errors.fullName.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">Số điện thoại *</Label>
              <Input id="phone" placeholder="0901234567" {...register("phone")} />
              {errors.phone && (
                <p className="text-xs text-destructive">{errors.phone.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="province">Tỉnh/Thành *</Label>
              <Input id="province" placeholder="TP. HCM" {...register("province")} />
              {errors.province && (
                <p className="text-xs text-destructive">{errors.province.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="district">Quận/Huyện *</Label>
              <Input id="district" placeholder="Quận 1" {...register("district")} />
              {errors.district && (
                <p className="text-xs text-destructive">{errors.district.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ward">Phường/Xã *</Label>
              <Input id="ward" placeholder="Bến Nghé" {...register("ward")} />
              {errors.ward && (
                <p className="text-xs text-destructive">{errors.ward.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="street">Địa chỉ chi tiết *</Label>
            <Input
              id="street"
              placeholder="Số nhà, tên đường…"
              {...register("street")}
            />
            {errors.street && (
              <p className="text-xs text-destructive">{errors.street.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="note">Ghi chú (tuỳ chọn)</Label>
            <Textarea id="note" placeholder="VD: giao giờ hành chính" {...register("note")} />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5">
            <Checkbox
              checked={watch("isDefault")}
              onCheckedChange={(v) => setValue("isDefault", !!v)}
            />
            <span className="text-sm">Đặt làm địa chỉ mặc định</span>
          </label>

          <DialogFooter>
            <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
              {isSubmitting && <Loader2 className="size-4 animate-spin" />}
              Lưu địa chỉ
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
