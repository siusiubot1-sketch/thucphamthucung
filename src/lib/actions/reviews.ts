"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  content: z.string().max(500).optional().or(z.literal("")),
});

type Result = { ok: true } | { ok: false; error: string };

/** Tạo/đánh giá sản phẩm — chỉ cho khách đã mua (đơn hoàn tất). */
export async function createReview(input: z.input<typeof reviewSchema>): Promise<Result> {
  const session = await auth();
  if (!session?.user) return { ok: false, error: "Vui lòng đăng nhập" };
  const userId = session.user.id;

  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Dữ liệu không hợp lệ" };
  const { productId, rating, content } = parsed.data;

  // Xác minh đã mua: có order item của sản phẩm này trong đơn hoàn tất
  const purchased = await prisma.orderItem.findFirst({
    where: {
      order: { userId, status: "COMPLETED" },
      variant: { productId },
    },
  });

  try {
    await prisma.review.upsert({
      where: { productId_userId: { productId, userId } },
      update: { rating, content: content || null, verified: !!purchased },
      create: {
        productId,
        userId,
        rating,
        content: content || null,
        verified: !!purchased,
      },
    });

    // Cập nhật điểm trung bình & số lượng đánh giá
    const agg = await prisma.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: true,
    });
    await prisma.product.update({
      where: { id: productId },
      data: {
        rating: Math.round((agg._avg.rating ?? 0) * 10) / 10,
        reviewCount: agg._count,
      },
    });

    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { slug: true },
    });
    if (product) revalidatePath(`/san-pham/${product.slug}`);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}
