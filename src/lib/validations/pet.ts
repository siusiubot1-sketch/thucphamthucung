import { z } from "zod";

export const SPECIES_VALUES = [
  "DOG",
  "CAT",
  "HAMSTER",
  "BIRD",
  "FISH",
  "REPTILE",
] as const;
export const STAGE_VALUES = ["PUPPY", "ADULT", "SENIOR"] as const;

export const petSchema = z.object({
  name: z.string().min(1, "Vui lòng nhập tên bé").max(40),
  species: z.enum(SPECIES_VALUES),
  breed: z.string().max(60).optional().or(z.literal("")),
  ageMonths: z.coerce.number().int().min(0).max(600).optional(),
  lifeStage: z.enum(STAGE_VALUES),
  weightKg: z.coerce.number().min(0).max(200).optional(),
  neutered: z.coerce.boolean().optional(),
  note: z.string().max(300).optional().or(z.literal("")),
});

export type PetInput = z.infer<typeof petSchema>;

export const SPECIES_LABELS: Record<(typeof SPECIES_VALUES)[number], string> = {
  DOG: "Chó",
  CAT: "Mèo",
  HAMSTER: "Hamster",
  BIRD: "Chim",
  FISH: "Cá",
  REPTILE: "Bò sát",
};

export const STAGE_LABELS: Record<(typeof STAGE_VALUES)[number], string> = {
  PUPPY: "Con non",
  ADULT: "Trưởng thành",
  SENIOR: "Già",
};
