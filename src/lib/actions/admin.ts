"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { OrderStatus } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** Bảo vệ: chỉ admin được thực thi. */
async function requireAdmin() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("FORBIDDEN");
  return session.user.id;
}

type Result = { ok: true } | { ok: false; error: string };

// ----------------------------- Đơn hàng -----------------------------

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  note?: string,
): Promise<Result> {
  try {
    await requireAdmin();
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true, payment: true },
    });
    if (!order) return { ok: false, error: "NOT_FOUND" };

    await prisma.$transaction(async (tx) => {
      await tx.order.update({ where: { id: orderId }, data: { status } });
      await tx.orderStatusHistory.create({
        data: { orderId, status, note: note ?? null },
      });
      // Hoàn tất + COD -> đánh dấu đã thanh toán
      if (status === "COMPLETED" && order.payment) {
        await tx.payment.update({
          where: { orderId },
          data: { status: "PAID", paidAt: new Date() },
        });
      }
      // Huỷ -> hoàn kho
      if (status === "CANCELLED") {
        for (const it of order.items) {
          if (it.variantId) {
            await tx.productVariant.update({
              where: { id: it.variantId },
              data: { stock: { increment: it.quantity } },
            });
          }
        }
      }
    });

    revalidatePath("/admin/don-hang");
    revalidatePath(`/admin/don-hang/${order.code}`);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

// ----------------------------- Sản phẩm -----------------------------

const variantInput = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  sku: z.string().min(1),
  price: z.coerce.number().int().min(0),
  compareAtPrice: z.coerce.number().int().min(0).optional().nullable(),
  stock: z.coerce.number().int().min(0),
  weightGram: z.coerce.number().int().min(0).optional().nullable(),
  flavor: z.string().optional().nullable(),
  kcalPer100g: z.coerce.number().int().min(0).optional().nullable(),
});

const productInput = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Nhập tên sản phẩm"),
  slug: z.string().min(1, "Nhập slug"),
  description: z.string().min(1, "Nhập mô tả"),
  ingredients: z.string().optional().nullable(),
  feedingGuide: z.string().optional().nullable(),
  nutrition: z.record(z.string()).optional(),
  brandId: z.string().optional().nullable(),
  categoryIds: z.array(z.string()).default([]),
  species: z.array(z.string()).default([]),
  lifeStage: z.array(z.string()).default([]),
  images: z.array(z.string()).default([]),
  minWeight: z.coerce.number().optional().nullable(),
  maxWeight: z.coerce.number().optional().nullable(),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  variants: z.array(variantInput).min(1, "Cần ít nhất 1 biến thể"),
});

export type ProductFormInput = z.input<typeof productInput>;

export async function upsertProduct(input: ProductFormInput): Promise<
  { ok: true; id: string } | { ok: false; error: string }
> {
  try {
    await requireAdmin();
    const data = productInput.parse(input);

    const base = {
      name: data.name,
      slug: data.slug,
      description: data.description,
      ingredients: data.ingredients || null,
      feedingGuide: data.feedingGuide || null,
      nutrition: data.nutrition ?? {},
      brandId: data.brandId || null,
      species: data.species as never[],
      lifeStage: data.lifeStage as never[],
      images: data.images,
      minWeight: data.minWeight ?? null,
      maxWeight: data.maxWeight ?? null,
      isActive: data.isActive,
      isFeatured: data.isFeatured,
    };

    let productId = data.id;

    if (productId) {
      await prisma.product.update({
        where: { id: productId },
        data: {
          ...base,
          categories: { set: data.categoryIds.map((id) => ({ id })) },
        },
      });
      // Cập nhật biến thể: upsert theo id, tạo mới nếu chưa có
      for (const v of data.variants) {
        if (v.id) {
          await prisma.productVariant.update({
            where: { id: v.id },
            data: {
              name: v.name,
              sku: v.sku,
              price: v.price,
              compareAtPrice: v.compareAtPrice ?? null,
              stock: v.stock,
              weightGram: v.weightGram ?? null,
              flavor: v.flavor || null,
              kcalPer100g: v.kcalPer100g ?? null,
            },
          });
        } else {
          await prisma.productVariant.create({
            data: {
              productId,
              name: v.name,
              sku: v.sku,
              price: v.price,
              compareAtPrice: v.compareAtPrice ?? null,
              stock: v.stock,
              weightGram: v.weightGram ?? null,
              flavor: v.flavor || null,
              kcalPer100g: v.kcalPer100g ?? null,
            },
          });
        }
      }
    } else {
      const created = await prisma.product.create({
        data: {
          ...base,
          categories: { connect: data.categoryIds.map((id) => ({ id })) },
          variants: {
            create: data.variants.map((v) => ({
              name: v.name,
              sku: v.sku,
              price: v.price,
              compareAtPrice: v.compareAtPrice ?? null,
              stock: v.stock,
              weightGram: v.weightGram ?? null,
              flavor: v.flavor || null,
              kcalPer100g: v.kcalPer100g ?? null,
            })),
          },
        },
      });
      productId = created.id;
    }

    revalidatePath("/admin/san-pham");
    revalidatePath(`/san-pham/${data.slug}`);
    return { ok: true, id: productId! };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export async function toggleProductActive(id: string, isActive: boolean): Promise<Result> {
  try {
    await requireAdmin();
    await prisma.product.update({ where: { id }, data: { isActive } });
    revalidatePath("/admin/san-pham");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export async function deleteProduct(id: string): Promise<Result> {
  try {
    await requireAdmin();
    // Nếu sản phẩm đã có đơn -> chỉ ẩn để tránh hỏng lịch sử
    const sold = await prisma.orderItem.findFirst({
      where: { variant: { productId: id } },
    });
    if (sold) {
      await prisma.product.update({ where: { id }, data: { isActive: false } });
      return { ok: false, error: "Sản phẩm đã có đơn — đã chuyển sang ẩn thay vì xoá." };
    }
    await prisma.product.delete({ where: { id } });
    revalidatePath("/admin/san-pham");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export async function updateStock(variantId: string, stock: number): Promise<Result> {
  try {
    await requireAdmin();
    await prisma.productVariant.update({
      where: { id: variantId },
      data: { stock: Math.max(0, Math.floor(stock)) },
    });
    revalidatePath("/admin/kho");
    revalidatePath("/admin/san-pham");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

// ----------------------------- Coupon -----------------------------

const couponInput = z.object({
  id: z.string().optional(),
  code: z.string().min(2).transform((s) => s.toUpperCase()),
  description: z.string().optional().nullable(),
  type: z.enum(["PERCENT", "FIXED"]),
  value: z.coerce.number().int().min(0),
  maxDiscount: z.coerce.number().int().min(0).optional().nullable(),
  minOrder: z.coerce.number().int().min(0).default(0),
  usageLimit: z.coerce.number().int().min(0).optional().nullable(),
  isActive: z.boolean().default(true),
});

export type CouponFormInput = z.input<typeof couponInput>;

export async function upsertCoupon(input: CouponFormInput): Promise<Result> {
  try {
    await requireAdmin();
    const data = couponInput.parse(input);
    const payload = {
      code: data.code,
      description: data.description || null,
      type: data.type,
      value: data.value,
      maxDiscount: data.maxDiscount ?? null,
      minOrder: data.minOrder,
      usageLimit: data.usageLimit ?? null,
      isActive: data.isActive,
    };
    if (data.id) {
      await prisma.coupon.update({ where: { id: data.id }, data: payload });
    } else {
      await prisma.coupon.create({ data: payload });
    }
    revalidatePath("/admin/ma-giam-gia");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export async function deleteCoupon(id: string): Promise<Result> {
  try {
    await requireAdmin();
    await prisma.coupon.delete({ where: { id } });
    revalidatePath("/admin/ma-giam-gia");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

// ----------------------------- Đánh giá -----------------------------

export async function deleteReview(id: string): Promise<Result> {
  try {
    await requireAdmin();
    const review = await prisma.review.findUnique({ where: { id } });
    if (!review) return { ok: false, error: "NOT_FOUND" };
    await prisma.review.delete({ where: { id } });
    // Cập nhật lại điểm sản phẩm
    const agg = await prisma.review.aggregate({
      where: { productId: review.productId },
      _avg: { rating: true },
      _count: true,
    });
    await prisma.product.update({
      where: { id: review.productId },
      data: {
        rating: Math.round((agg._avg.rating ?? 0) * 10) / 10,
        reviewCount: agg._count,
      },
    });
    revalidatePath("/admin/danh-gia");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

// ----------------------------- Người dùng -----------------------------

export async function updateUserRole(
  userId: string,
  role: "CUSTOMER" | "ADMIN",
): Promise<Result> {
  try {
    await requireAdmin();
    await prisma.user.update({ where: { id: userId }, data: { role } });
    revalidatePath("/admin/nguoi-dung");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

// ----------------------------- Blog -----------------------------

const blogInput = z.object({
  id: z.string().optional(),
  title: z.string().min(1),
  slug: z.string().min(1),
  excerpt: z.string().optional().nullable(),
  content: z.string().min(1),
  cover: z.string().optional().nullable(),
  tags: z.array(z.string()).default([]),
  published: z.boolean().default(true),
});

export type BlogFormInput = z.input<typeof blogInput>;

export async function upsertBlogPost(input: BlogFormInput): Promise<Result> {
  try {
    await requireAdmin();
    const data = blogInput.parse(input);
    const payload = {
      title: data.title,
      slug: data.slug,
      excerpt: data.excerpt || null,
      content: data.content,
      cover: data.cover || null,
      tags: data.tags,
      published: data.published,
    };
    if (data.id) {
      await prisma.blogPost.update({ where: { id: data.id }, data: payload });
    } else {
      await prisma.blogPost.create({ data: payload });
    }
    revalidatePath("/admin/blog");
    revalidatePath("/cam-nang");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export async function deleteBlogPost(id: string): Promise<Result> {
  try {
    await requireAdmin();
    await prisma.blogPost.delete({ where: { id } });
    revalidatePath("/admin/blog");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}
