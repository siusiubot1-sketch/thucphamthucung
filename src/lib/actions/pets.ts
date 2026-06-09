"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { petSchema, type PetInput } from "@/lib/validations/pet";

type ActionResult = { ok: true } | { ok: false; error: string };

async function requireUser() {
  const session = await auth();
  if (!session?.user) throw new Error("UNAUTHENTICATED");
  return session.user.id;
}

/** Thêm hồ sơ thú cưng. */
export async function createPet(input: PetInput): Promise<ActionResult> {
  try {
    const userId = await requireUser();
    const data = petSchema.parse(input);
    await prisma.pet.create({
      data: {
        userId,
        name: data.name,
        species: data.species,
        breed: data.breed || null,
        ageMonths: data.ageMonths ?? null,
        lifeStage: data.lifeStage,
        weightKg: data.weightKg ?? null,
        neutered: data.neutered ?? false,
        note: data.note || null,
      },
    });
    revalidatePath("/tai-khoan/thu-cung");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

/** Cập nhật hồ sơ thú cưng. */
export async function updatePet(
  id: string,
  input: PetInput,
): Promise<ActionResult> {
  try {
    const userId = await requireUser();
    const data = petSchema.parse(input);
    // Chỉ cho sửa thú cưng của chính mình
    const pet = await prisma.pet.findFirst({ where: { id, userId } });
    if (!pet) return { ok: false, error: "NOT_FOUND" };

    await prisma.pet.update({
      where: { id },
      data: {
        name: data.name,
        species: data.species,
        breed: data.breed || null,
        ageMonths: data.ageMonths ?? null,
        lifeStage: data.lifeStage,
        weightKg: data.weightKg ?? null,
        neutered: data.neutered ?? false,
        note: data.note || null,
      },
    });
    revalidatePath("/tai-khoan/thu-cung");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

/** Xoá hồ sơ thú cưng. */
export async function deletePet(id: string): Promise<ActionResult> {
  try {
    const userId = await requireUser();
    await prisma.pet.deleteMany({ where: { id, userId } });
    revalidatePath("/tai-khoan/thu-cung");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}
