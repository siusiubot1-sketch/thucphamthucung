"use server";

import { prisma } from "@/lib/prisma";

export interface ValidatedCoupon {
  code: string;
  type: "PERCENT" | "FIXED";
  value: number;
  maxDiscount?: number;
  minOrder?: number;
  description?: string | null;
}

type Result =
  | { ok: true; coupon: ValidatedCoupon }
  | { ok: false; error: string };

/** Kiểm tra mã giảm giá hợp lệ với tạm tính hiện tại. */
export async function validateCoupon(
  code: string,
  subtotal: number,
): Promise<Result> {
  const coupon = await prisma.coupon.findUnique({
    where: { code: code.trim().toUpperCase() },
  });

  if (!coupon || !coupon.isActive) {
    return { ok: false, error: "Mã giảm giá không tồn tại" };
  }
  const now = new Date();
  if (coupon.startsAt && coupon.startsAt > now) {
    return { ok: false, error: "Mã chưa đến thời gian áp dụng" };
  }
  if (coupon.expiresAt && coupon.expiresAt < now) {
    return { ok: false, error: "Mã đã hết hạn" };
  }
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    return { ok: false, error: "Mã đã hết lượt sử dụng" };
  }
  if (subtotal < coupon.minOrder) {
    return {
      ok: false,
      error: `Đơn tối thiểu ${coupon.minOrder.toLocaleString("vi-VN")}₫ để dùng mã này`,
    };
  }

  return {
    ok: true,
    coupon: {
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      maxDiscount: coupon.maxDiscount ?? undefined,
      minOrder: coupon.minOrder,
      description: coupon.description,
    },
  };
}
