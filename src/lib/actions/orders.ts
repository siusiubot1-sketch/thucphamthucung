"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateCartTotals } from "@/lib/cart";
import {
  SHIPPING_FEE,
  FREE_SHIP_THRESHOLD,
  SUBSCRIPTION_DISCOUNT_PERCENT,
} from "@/lib/pricing";
import { createOrderSchema, type CreateOrderInput } from "@/lib/validations/checkout";
import { validateCoupon } from "@/lib/actions/coupon";

/** Sinh mã đơn dễ đọc: PF-YYMM-XXXX. */
function genOrderCode(): string {
  const d = new Date();
  const yy = String(d.getFullYear()).slice(2);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `PF-${yy}${mm}-${rand}`;
}

type Result =
  | { ok: true; code: string }
  | { ok: false; error: string };

/** Tạo đơn hàng — tính giá lại từ DB để chống gian lận giá. */
export async function createOrder(input: CreateOrderInput): Promise<Result> {
  const session = await auth();
  if (!session?.user) return { ok: false, error: "Vui lòng đăng nhập" };
  const userId = session.user.id;

  const parsed = createOrderSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" };
  }
  const data = parsed.data;

  // Lấy biến thể thật từ DB
  const variantIds = data.items.map((i) => i.variantId);
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: variantIds } },
    include: { product: { select: { id: true, name: true, images: true } } },
  });

  // Kiểm tra tồn kho + dựng dòng hàng
  const lines: { variant: (typeof variants)[number]; item: (typeof data.items)[number] }[] = [];
  for (const item of data.items) {
    const v = variants.find((x) => x.id === item.variantId);
    if (!v) return { ok: false, error: "Một sản phẩm không còn tồn tại" };
    if (v.stock < item.quantity) {
      return { ok: false, error: `"${v.product.name}" không đủ hàng (còn ${v.stock})` };
    }
    lines.push({ variant: v, item });
  }

  // Địa chỉ thuộc về user
  const address = await prisma.address.findFirst({
    where: { id: data.addressId, userId },
  });
  if (!address) return { ok: false, error: "Địa chỉ không hợp lệ" };

  // Tính toán giá phía server
  const cartLines = lines.map((l) => ({
    unitPrice: l.variant.price,
    quantity: l.item.quantity,
    isSubscription: l.item.isSubscription ?? false,
  }));

  let validatedCoupon = null;
  const subtotalRaw = cartLines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  if (data.couponCode) {
    const res = await validateCoupon(data.couponCode, subtotalRaw);
    if (res.ok) validatedCoupon = res.coupon;
  }

  const totals = calculateCartTotals({
    items: cartLines,
    coupon: validatedCoupon,
    shippingFee: SHIPPING_FEE,
    freeShipThreshold: FREE_SHIP_THRESHOLD,
    subscriptionDiscountPercent: SUBSCRIPTION_DISCOUNT_PERCENT,
  });

  const code = genOrderCode();
  const totalDiscount = totals.couponDiscount + totals.subscriptionDiscount;

  // Giao dịch: tạo đơn + trừ kho + cập nhật thống kê + subscription + thông báo
  try {
    await prisma.$transaction(async (tx) => {
      await tx.order.create({
        data: {
          code,
          userId,
          addressId: address.id,
          status: "PENDING",
          subtotal: totals.subtotal,
          shippingFee: totals.shipping,
          discount: totalDiscount,
          total: totals.total,
          couponCode: validatedCoupon?.code ?? null,
          note: data.note || null,
          items: {
            create: lines.map((l) => ({
              variantId: l.variant.id,
              productName: l.variant.product.name,
              variantName: l.variant.name,
              image: l.variant.product.images[0] ?? null,
              unitPrice: l.variant.price,
              quantity: l.item.quantity,
            })),
          },
          statusHistory: {
            create: { status: "PENDING", note: "Đơn hàng được tạo" },
          },
          payment: {
            create: {
              method: data.paymentMethod,
              status: "UNPAID",
              amount: totals.total,
            },
          },
        },
      });

      // Trừ kho + tăng số đã bán
      for (const l of lines) {
        await tx.productVariant.update({
          where: { id: l.variant.id },
          data: { stock: { decrement: l.item.quantity } },
        });
        await tx.product.update({
          where: { id: l.variant.product.id },
          data: { soldCount: { increment: l.item.quantity } },
        });
      }

      // Tăng lượt dùng coupon
      if (validatedCoupon) {
        await tx.coupon.update({
          where: { code: validatedCoupon.code },
          data: { usedCount: { increment: 1 } },
        });
      }

      // Tạo subscription cho các dòng đăng ký định kỳ (mặc định 4 tuần)
      const nextDate = new Date();
      nextDate.setDate(nextDate.getDate() + 28);
      for (const l of lines) {
        if (l.item.isSubscription) {
          await tx.subscription.create({
            data: {
              userId,
              productId: l.variant.product.id,
              variantId: l.variant.id,
              quantity: l.item.quantity,
              interval: "WEEK_4",
              status: "ACTIVE",
              nextDate,
              discountPercent: SUBSCRIPTION_DISCOUNT_PERCENT,
            },
          });
        }
      }

      // Thông báo cho khách
      await tx.notification.create({
        data: {
          userId,
          type: "ORDER",
          title: `Đặt hàng thành công #${code}`,
          body: `Đơn ${totals.total.toLocaleString("vi-VN")}₫ đang chờ xác nhận.`,
          link: `/tai-khoan/don-hang/${code}`,
        },
      });
    });
  } catch (e) {
    console.error("[createOrder]", e);
    return { ok: false, error: "Không tạo được đơn, vui lòng thử lại" };
  }

  revalidatePath("/tai-khoan/don-hang");
  return { ok: true, code };
}

/** Lấy lại các sản phẩm của 1 đơn dưới dạng item giỏ hàng (để "đặt lại"). */
export async function getReorderItems(code: string) {
  const session = await auth();
  if (!session?.user) return [];
  const order = await prisma.order.findFirst({
    where: { code, userId: session.user.id },
    include: { items: true },
  });
  if (!order) return [];

  const variantIds = order.items
    .map((i) => i.variantId)
    .filter((v): v is string => !!v);
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: variantIds } },
    include: { product: { select: { id: true, name: true, slug: true, images: true } } },
  });

  return order.items
    .map((it) => {
      const v = variants.find((x) => x.id === it.variantId);
      if (!v || v.stock <= 0) return null;
      return {
        variantId: v.id,
        productId: v.product.id,
        name: v.product.name,
        variantLabel: v.name,
        image: v.product.images[0] ?? "",
        slug: v.product.slug,
        unitPrice: v.price,
        maxStock: v.stock,
        quantity: it.quantity,
      };
    })
    .filter(Boolean);
}

/** Khách tự huỷ đơn khi còn ở trạng thái chờ xác nhận. */
export async function cancelOrder(code: string): Promise<{ ok: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user) return { ok: false, error: "UNAUTHENTICATED" };

  const order = await prisma.order.findFirst({
    where: { code, userId: session.user.id },
    include: { items: true },
  });
  if (!order) return { ok: false, error: "NOT_FOUND" };
  if (order.status !== "PENDING") {
    return { ok: false, error: "Chỉ huỷ được đơn đang chờ xác nhận" };
  }

  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: order.id },
      data: { status: "CANCELLED" },
    });
    await tx.orderStatusHistory.create({
      data: { orderId: order.id, status: "CANCELLED", note: "Khách huỷ đơn" },
    });
    // Hoàn kho
    for (const it of order.items) {
      if (it.variantId) {
        await tx.productVariant.update({
          where: { id: it.variantId },
          data: { stock: { increment: it.quantity } },
        });
      }
    }
  });

  revalidatePath(`/tai-khoan/don-hang/${code}`);
  revalidatePath("/tai-khoan/don-hang");
  return { ok: true };
}
