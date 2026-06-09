"use server";

import { revalidatePath } from "next/cache";
import type { SubscriptionInterval } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { addInterval } from "@/lib/subscription";

async function requireUser() {
  const session = await auth();
  if (!session?.user) throw new Error("UNAUTHENTICATED");
  return session.user.id;
}

type Result = { ok: true } | { ok: false; error: string };

/** Tạm dừng gói định kỳ. */
export async function pauseSubscription(id: string): Promise<Result> {
  try {
    const userId = await requireUser();
    await prisma.subscription.updateMany({
      where: { id, userId },
      data: { status: "PAUSED" },
    });
    revalidatePath("/tai-khoan/dinh-ky");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

/** Kích hoạt lại gói + dời ngày giao kế tiếp theo chu kỳ. */
export async function resumeSubscription(id: string): Promise<Result> {
  try {
    const userId = await requireUser();
    const sub = await prisma.subscription.findFirst({ where: { id, userId } });
    if (!sub) return { ok: false, error: "NOT_FOUND" };
    await prisma.subscription.update({
      where: { id },
      data: { status: "ACTIVE", nextDate: addInterval(new Date(), sub.interval) },
    });
    revalidatePath("/tai-khoan/dinh-ky");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

/** Huỷ gói định kỳ. */
export async function cancelSubscription(id: string): Promise<Result> {
  try {
    const userId = await requireUser();
    await prisma.subscription.updateMany({
      where: { id, userId },
      data: { status: "CANCELLED" },
    });
    revalidatePath("/tai-khoan/dinh-ky");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

/** Đổi chu kỳ giao. */
export async function updateSubscriptionInterval(
  id: string,
  interval: SubscriptionInterval,
): Promise<Result> {
  try {
    const userId = await requireUser();
    const sub = await prisma.subscription.findFirst({ where: { id, userId } });
    if (!sub) return { ok: false, error: "NOT_FOUND" };
    await prisma.subscription.update({
      where: { id },
      data: { interval, nextDate: addInterval(new Date(), interval) },
    });
    revalidatePath("/tai-khoan/dinh-ky");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}
