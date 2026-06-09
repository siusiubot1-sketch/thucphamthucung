import { prisma } from "@/lib/prisma";
import { addInterval } from "@/lib/subscription";
import { SHIPPING_FEE, FREE_SHIP_THRESHOLD } from "@/lib/pricing";

function genOrderCode(): string {
  const d = new Date();
  const yy = String(d.getFullYear()).slice(2);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `PF-${yy}${mm}-${rand}`;
}

export interface RunResult {
  processed: number;
  ordersCreated: number;
  reminders: number;
  skipped: number;
}

/**
 * Xử lý các gói giao định kỳ tới hạn:
 * - Đến hạn (nextDate <= hôm nay) & còn hàng -> tự tạo đơn, dời ngày kế tiếp.
 * - Đến hạn nhưng hết hàng -> gửi thông báo nhắc, dời 3 ngày.
 * - Sắp tới hạn (trong 3 ngày) -> gửi thông báo "nhắc mua lại".
 *
 * Gọi định kỳ qua Vercel Cron (xem /api/cron/subscriptions).
 */
export async function processDueSubscriptions(): Promise<RunResult> {
  const now = new Date();
  const soon = new Date();
  soon.setDate(soon.getDate() + 3);

  const result: RunResult = {
    processed: 0,
    ordersCreated: 0,
    reminders: 0,
    skipped: 0,
  };

  const due = await prisma.subscription.findMany({
    where: { status: "ACTIVE", nextDate: { lte: now } },
    include: {
      variant: { include: { product: { select: { id: true, name: true, images: true } } } },
      user: {
        include: {
          addresses: { where: { isDefault: true }, take: 1 },
        },
      },
    },
  });

  for (const sub of due) {
    result.processed++;
    const variant = sub.variant;
    const address = sub.user.addresses[0];

    // Hết hàng hoặc chưa có địa chỉ -> nhắc & dời lại 3 ngày
    if (variant.stock < sub.quantity || !address) {
      await prisma.notification.create({
        data: {
          userId: sub.userId,
          type: "SUBSCRIPTION",
          title: "Gói định kỳ cần chú ý",
          body: !address
            ? `Hãy thêm địa chỉ mặc định để giao gói "${variant.product.name}".`
            : `"${variant.product.name}" tạm hết hàng, chúng tôi sẽ thử lại sau.`,
          link: "/tai-khoan/dinh-ky",
        },
      });
      const retry = new Date();
      retry.setDate(retry.getDate() + 3);
      await prisma.subscription.update({
        where: { id: sub.id },
        data: { nextDate: retry },
      });
      result.skipped++;
      continue;
    }

    // Tính giá (đã giảm theo % subscription)
    const lineTotal = variant.price * sub.quantity;
    const discount = Math.round((lineTotal * sub.discountPercent) / 100);
    const subtotal = lineTotal;
    const afterDiscount = subtotal - discount;
    const shipping = afterDiscount >= FREE_SHIP_THRESHOLD ? 0 : SHIPPING_FEE;
    const total = afterDiscount + shipping;
    const code = genOrderCode();

    await prisma.$transaction(async (tx) => {
      await tx.order.create({
        data: {
          code,
          userId: sub.userId,
          addressId: address.id,
          status: "PENDING",
          subtotal,
          shippingFee: shipping,
          discount,
          total,
          note: "Đơn giao định kỳ tự động 🔄",
          items: {
            create: {
              variantId: variant.id,
              productName: variant.product.name,
              variantName: variant.name,
              image: variant.product.images[0] ?? null,
              unitPrice: variant.price,
              quantity: sub.quantity,
            },
          },
          statusHistory: {
            create: { status: "PENDING", note: "Tạo tự động từ gói định kỳ" },
          },
          payment: { create: { method: "COD", status: "UNPAID", amount: total } },
        },
      });

      await tx.productVariant.update({
        where: { id: variant.id },
        data: { stock: { decrement: sub.quantity } },
      });
      await tx.product.update({
        where: { id: variant.product.id },
        data: { soldCount: { increment: sub.quantity } },
      });
      await tx.subscription.update({
        where: { id: sub.id },
        data: { nextDate: addInterval(now, sub.interval) },
      });
      await tx.notification.create({
        data: {
          userId: sub.userId,
          type: "SUBSCRIPTION",
          title: `Đơn định kỳ #${code} đã được tạo 🔄`,
          body: `"${variant.product.name}" sẽ sớm được giao tới bạn.`,
          link: `/tai-khoan/don-hang/${code}`,
        },
      });
    });

    result.ordersCreated++;
  }

  // Nhắc các gói sắp tới hạn (trong 3 ngày) chưa được nhắc gần đây
  const upcoming = await prisma.subscription.findMany({
    where: { status: "ACTIVE", nextDate: { gt: now, lte: soon } },
    include: { variant: { include: { product: { select: { name: true } } } } },
  });
  for (const sub of upcoming) {
    await prisma.notification.create({
      data: {
        userId: sub.userId,
        type: "SUBSCRIPTION",
        title: "Sắp tới ngày giao định kỳ 🐾",
        body: `"${sub.variant.product.name}" sẽ được giao trong vài ngày tới. Cần đổi gì không?`,
        link: "/tai-khoan/dinh-ky",
      },
    });
    result.reminders++;
  }

  return result;
}
