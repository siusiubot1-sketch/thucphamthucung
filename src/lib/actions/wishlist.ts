"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** Bật/tắt sản phẩm trong danh sách yêu thích. Trả về trạng thái mới. */
export async function toggleWishlist(productId: string) {
  const session = await auth();
  if (!session?.user) {
    return { ok: false, error: "UNAUTHENTICATED" as const };
  }
  const userId = session.user.id;

  const existing = await prisma.wishlist.findUnique({
    where: { userId_productId: { userId, productId } },
  });

  if (existing) {
    await prisma.wishlist.delete({ where: { id: existing.id } });
    revalidatePath("/yeu-thich");
    return { ok: true, wished: false };
  }

  await prisma.wishlist.create({ data: { userId, productId } });
  revalidatePath("/yeu-thich");
  return { ok: true, wished: true };
}

/** Lấy tập productId đã yêu thích của người dùng hiện tại. */
export async function getWishlistIds(): Promise<string[]> {
  const session = await auth();
  if (!session?.user) return [];
  const items = await prisma.wishlist.findMany({
    where: { userId: session.user.id },
    select: { productId: true },
  });
  return items.map((i) => i.productId);
}
