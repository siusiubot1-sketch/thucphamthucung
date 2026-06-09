"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  petSchema,
  type PetInput,
  SPECIES_LABELS,
  STAGE_LABELS,
  SPECIES_VALUES,
  STAGE_VALUES,
} from "@/lib/validations/pet";
import { createPet, updatePet } from "@/lib/actions/pets";

interface PetFormDialogProps {
  pet?: {
    id: string;
    name: string;
    species: string;
    breed: string | null;
    ageMonths: number | null;
    lifeStage: string;
    weightKg: number | null;
    neutered: boolean;
    note: string | null;
  };
  trigger?: React.ReactNode;
}

/** Dialog thêm/sửa hồ sơ thú cưng. */
export function PetFormDialog({ pet, trigger }: PetFormDialogProps) {
  const [open, setOpen] = React.useState(false);
  const isEdit = !!pet;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PetInput>({
    resolver: zodResolver(petSchema),
    defaultValues: {
      name: pet?.name ?? "",
      species: (pet?.species as PetInput["species"]) ?? "DOG",
      breed: pet?.breed ?? "",
      ageMonths: pet?.ageMonths ?? undefined,
      lifeStage: (pet?.lifeStage as PetInput["lifeStage"]) ?? "ADULT",
      weightKg: pet?.weightKg ?? undefined,
      neutered: pet?.neutered ?? false,
      note: pet?.note ?? "",
    },
  });

  async function onSubmit(data: PetInput) {
    const res = isEdit
      ? await updatePet(pet!.id, data)
      : await createPet(data);
    if (!res.ok) {
      toast.error("Không lưu được, vui lòng thử lại");
      return;
    }
    toast.success(isEdit ? "Đã cập nhật hồ sơ 🐾" : "Đã thêm bé cưng 🐾");
    setOpen(false);
    if (!isEdit) reset();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button>
            <Plus className="size-4" /> Thêm thú cưng
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Sửa hồ sơ thú cưng" : "Thêm bé cưng mới"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Tên bé *</Label>
            <Input id="name" placeholder="VD: Milu" {...register("name")} />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Loài *</Label>
              <Select
                value={watch("species")}
                onValueChange={(v) => setValue("species", v as PetInput["species"])}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SPECIES_VALUES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {SPECIES_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Giai đoạn *</Label>
              <Select
                value={watch("lifeStage")}
                onValueChange={(v) =>
                  setValue("lifeStage", v as PetInput["lifeStage"])
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STAGE_VALUES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {STAGE_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="breed">Giống (tuỳ chọn)</Label>
            <Input id="breed" placeholder="VD: Corgi, Anh lông ngắn…" {...register("breed")} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="ageMonths">Tuổi (tháng)</Label>
              <Input
                id="ageMonths"
                type="number"
                placeholder="VD: 24"
                {...register("ageMonths")}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="weightKg">Cân nặng (kg)</Label>
              <Input
                id="weightKg"
                type="number"
                step="0.1"
                placeholder="VD: 11"
                {...register("weightKg")}
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-muted/40 px-4 py-3">
            <Label htmlFor="neutered" className="cursor-pointer">
              Đã triệt sản
            </Label>
            <Switch
              id="neutered"
              checked={watch("neutered")}
              onCheckedChange={(v) => setValue("neutered", v)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="note">Ghi chú (tuỳ chọn)</Label>
            <Textarea
              id="note"
              placeholder="VD: kén ăn, dị ứng gà…"
              {...register("note")}
            />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
              {isSubmitting && <Loader2 className="size-4 animate-spin" />}
              {isEdit ? "Lưu thay đổi" : "Thêm bé cưng"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
