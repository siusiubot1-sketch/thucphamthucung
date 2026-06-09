import {
  Dog,
  Cat,
  Bird,
  Fish,
  Bone,
  Pill,
  Cookie,
  PackageOpen,
  Rabbit,
  type LucideIcon,
} from "lucide-react";

/** Danh mục theo LOÀI. */
export interface NavSpecies {
  slug: string;
  label: string;
  icon: LucideIcon;
  emoji: string;
}

export const SPECIES: NavSpecies[] = [
  { slug: "cho", label: "Chó", icon: Dog, emoji: "🐶" },
  { slug: "meo", label: "Mèo", icon: Cat, emoji: "🐱" },
  { slug: "hamster", label: "Hamster", icon: Rabbit, emoji: "🐹" },
  { slug: "chim", label: "Chim", icon: Bird, emoji: "🐦" },
  { slug: "ca", label: "Cá", icon: Fish, emoji: "🐠" },
];

/** Danh mục theo NHU CẦU. */
export interface NavNeed {
  slug: string;
  label: string;
  icon: LucideIcon;
}

export const NEEDS: NavNeed[] = [
  { slug: "thuc-an-hat", label: "Thức ăn hạt", icon: Bone },
  { slug: "pate", label: "Pate & ướt", icon: PackageOpen },
  { slug: "snack", label: "Snack", icon: Cookie },
  { slug: "vitamin", label: "Vitamin", icon: Pill },
  { slug: "phu-kien", label: "Phụ kiện", icon: PackageOpen },
];
