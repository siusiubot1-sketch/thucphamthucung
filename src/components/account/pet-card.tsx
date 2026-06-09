"use client";

import * as React from "react";
import { Pencil, Trash2, Utensils, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PetFormDialog } from "@/components/account/pet-form-dialog";
import { deletePet } from "@/lib/actions/pets";
import { suggestRation, type Species, type LifeStage } from "@/lib/ration";
import {
  SPECIES_LABELS,
  STAGE_LABELS,
} from "@/lib/validations/pet";

const SPECIES_EMOJI: Record<string, string> = {
  DOG: "🐶",
  CAT: "🐱",
  HAMSTER: "🐹",
  BIRD: "🐦",
  FISH: "🐠",
  REPTILE: "🦎",
};

export interface PetData {
  id: string;
  name: string;
  species: string;
  breed: string | null;
  ageMonths: number | null;
  lifeStage: string;
  weightKg: number | null;
  neutered: boolean;
  note: string | null;
}

export function PetCard({ pet }: { pet: PetData }) {
  const [deleting, startDelete] = React.useTransition();

  // Gợi ý khẩu phần (tính client từ hàm thuần đã test)
  const ration =
    pet.weightKg && pet.weightKg > 0
      ? suggestRation({
          species: pet.species as Species,
          weightKg: pet.weightKg,
          lifeStage: pet.lifeStage as LifeStage,
          neutered: pet.neutered,
        })
      : null;

  function onDelete() {
    if (!confirm(`Xoá hồ sơ "${pet.name}"?`)) return;
    startDelete(async () => {
      const res = await deletePet(pet.id);
      if (res.ok) toast.success("Đã xoá hồ sơ");
      else toast.error("Không xoá được");
    });
  }

  const ageText = pet.ageMonths
    ? pet.ageMonths >= 12
      ? `${Math.floor(pet.ageMonths / 12)} tuổi${pet.ageMonths % 12 ? ` ${pet.ageMonths % 12} tháng` : ""}`
      : `${pet.ageMonths} tháng`
    : null;

  return (
    <Card className="overflow-hidden border-border/60">
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          <span className="grid size-16 shrink-0 place-items-center rounded-3xl bg-gradient-soft text-4xl">
            {SPECIES_EMOJI[pet.species] ?? "🐾"}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-display text-lg font-bold">{pet.name}</h3>
              {pet.neutered && (
                <Badge variant="secondary" className="text-[10px]">
                  Đã triệt sản
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              {SPECIES_LABELS[pet.species as keyof typeof SPECIES_LABELS]}
              {pet.breed ? ` • ${pet.breed}` : ""} •{" "}
              {STAGE_LABELS[pet.lifeStage as keyof typeof STAGE_LABELS]}
            </p>
            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              {ageText && <span>🎂 {ageText}</span>}
              {pet.weightKg && <span>⚖️ {pet.weightKg} kg</span>}
            </div>
          </div>
          <div className="flex shrink-0 gap-1">
            <PetFormDialog
              pet={pet}
              trigger={
                <Button variant="ghost" size="icon-sm" aria-label="Sửa">
                  <Pencil className="size-4" />
                </Button>
              }
            />
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onDelete}
              disabled={deleting}
              aria-label="Xoá"
              className="text-muted-foreground hover:text-destructive"
            >
              {deleting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Trash2 className="size-4" />
              )}
            </Button>
          </div>
        </div>

        {pet.note && (
          <p className="mt-3 rounded-xl bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
            📝 {pet.note}
          </p>
        )}

        {/* Gợi ý khẩu phần */}
        {ration && ration.gramsPerDay > 0 && (
          <div className="mt-4 rounded-2xl border border-primary/20 bg-primary/5 p-4">
            <p className="mb-2 flex items-center gap-2 text-sm font-bold text-primary">
              <Utensils className="size-4" /> Gợi ý khẩu phần mỗi ngày
            </p>
            <div className="grid grid-cols-3 gap-2 text-center">
              <RationStat value={`${ration.gramsPerDay}g`} label="Mỗi ngày" />
              <RationStat
                value={`${ration.mealsPerDay} bữa`}
                label={`~${ration.gramsPerMeal}g/bữa`}
              />
              <RationStat
                value={ration.der > 0 ? `${ration.der}` : "—"}
                label="kcal/ngày"
              />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              * Ước tính tham khảo (thức ăn ~350 kcal/100g). Điều chỉnh theo mức
              vận động & thể trạng thực tế của bé.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function RationStat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-xl bg-card p-2.5 shadow-soft">
      <p className="font-display text-lg font-extrabold text-foreground">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
