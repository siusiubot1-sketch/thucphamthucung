"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** Đếm số thông báo chưa đọc. */
export async function getUnreadCount(): Promise<number> {
  const session = await auth();
  if (!session?.user) return 0;
  return prisma.notification.count({
    where: { userId: session.user.id, isRead: false },
  });
}

/** Đánh dấu 1 thông báo đã đọc. */
export async function markRead(id: string) {
  const session = await auth();
  if (!session?.user) return { ok: false };
  await prisma.notification.updateMany({
    where: { id, userId: session.user.id },
    data: { isRead: true },
  });
  revalidatePath("/tai-khoan/thong-bao");
  return { ok: true };
}

/** Đánh dấu tất cả đã đọc. */
export async function markAllRead() {
  const session = await auth();
  if (!session?.user) return { ok: false };
  await prisma.notification.updateMany({
    where: { userId: session.user.id, isRead: false },
    data: { isRead: true },
  });
  revalidatePath("/tai-khoan/thong-bao");
  return { ok: true };
}
