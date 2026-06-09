"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { addressSchema, type AddressInput } from "@/lib/validations/checkout";

async function requireUser() {
  const session = await auth();
  if (!session?.user) throw new Error("UNAUTHENTICATED");
  return session.user.id;
}

type Result = { ok: true; id?: string } | { ok: false; error: string };

export async function createAddress(input: AddressInput): Promise<Result> {
  try {
    const userId = await requireUser();
    const data = addressSchema.parse(input);

    // Nếu đặt làm mặc định -> bỏ mặc định các địa chỉ khác
    if (data.isDefault) {
      await prisma.address.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }
    // Nếu là địa chỉ đầu tiên -> tự đặt mặc định
    const count = await prisma.address.count({ where: { userId } });

    const address = await prisma.address.create({
      data: {
        userId,
        fullName: data.fullName,
        phone: data.phone,
        province: data.province,
        district: data.district,
        ward: data.ward,
        street: data.street,
        note: data.note || null,
        isDefault: data.isDefault || count === 0,
      },
    });
    revalidatePath("/tai-khoan/dia-chi");
    revalidatePath("/thanh-toan");
    return { ok: true, id: address.id };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export async function updateAddress(
  id: string,
  input: AddressInput,
): Promise<Result> {
  try {
    const userId = await requireUser();
    const data = addressSchema.parse(input);
    const existing = await prisma.address.findFirst({ where: { id, userId } });
    if (!existing) return { ok: false, error: "NOT_FOUND" };

    if (data.isDefault) {
      await prisma.address.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }
    await prisma.address.update({
      where: { id },
      data: {
        fullName: data.fullName,
        phone: data.phone,
        province: data.province,
        district: data.district,
        ward: data.ward,
        street: data.street,
        note: data.note || null,
        isDefault: data.isDefault ?? existing.isDefault,
      },
    });
    revalidatePath("/tai-khoan/dia-chi");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export async function deleteAddress(id: string): Promise<Result> {
  try {
    const userId = await requireUser();
    await prisma.address.deleteMany({ where: { id, userId } });
    revalidatePath("/tai-khoan/dia-chi");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export async function setDefaultAddress(id: string): Promise<Result> {
  try {
    const userId = await requireUser();
    await prisma.address.updateMany({
      where: { userId },
      data: { isDefault: false },
    });
    await prisma.address.updateMany({
      where: { id, userId },
      data: { isDefault: true },
    });
    revalidatePath("/tai-khoan/dia-chi");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}
