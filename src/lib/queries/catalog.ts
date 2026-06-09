import type { Prisma, Species, LifeStage } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/** Tham số lọc/sắp xếp danh sách sản phẩm (từ searchParams). */
export interface ProductFilter {
  q?: string;
  loai?: string; // slug danh mục loài
  nhuCau?: string; // slug danh mục nhu cầu
  brand?: string; // slug thương hiệu
  stage?: LifeStage;
  minPrice?: number;
  maxPrice?: number;
  rating?: number; // tối thiểu
  weight?: number; // cân nặng thú cưng (kg) -> phù hợp minWeight/maxWeight
  sort?: "moi" | "ban-chay" | "gia-tang" | "gia-giam" | "danh-gia";
  page?: number;
}

const PAGE_SIZE = 12;

// Ánh xạ slug loài -> enum Species
const SPECIES_BY_SLUG: Record<string, Species> = {
  cho: "DOG",
  meo: "CAT",
  hamster: "HAMSTER",
  chim: "BIRD",
  ca: "FISH",
  "bo-sat": "REPTILE",
};

/** Lấy danh sách sản phẩm theo bộ lọc, kèm biến thể rẻ nhất để hiển thị giá. */
export async function getProducts(filter: ProductFilter) {
  const where: Prisma.ProductWhereInput = { isActive: true };
  const and: Prisma.ProductWhereInput[] = [];

  if (filter.q) {
    and.push({
      OR: [
        { name: { contains: filter.q, mode: "insensitive" } },
        { description: { contains: filter.q, mode: "insensitive" } },
      ],
    });
  }
  if (filter.loai && SPECIES_BY_SLUG[filter.loai]) {
    and.push({ species: { has: SPECIES_BY_SLUG[filter.loai] } });
  }
  if (filter.nhuCau) {
    and.push({ categories: { some: { slug: filter.nhuCau, type: "NEED" } } });
  }
  if (filter.brand) {
    and.push({ brand: { slug: filter.brand } });
  }
  if (filter.stage) {
    and.push({ lifeStage: { has: filter.stage } });
  }
  if (filter.rating) {
    and.push({ rating: { gte: filter.rating } });
  }
  // Phù hợp cân nặng: sản phẩm có khoảng [minWeight,maxWeight] chứa cân nặng bé
  if (filter.weight && filter.weight > 0) {
    and.push({
      OR: [
        { minWeight: null, maxWeight: null },
        {
          AND: [
            { OR: [{ minWeight: null }, { minWeight: { lte: filter.weight } }] },
            { OR: [{ maxWeight: null }, { maxWeight: { gte: filter.weight } }] },
          ],
        },
      ],
    });
  }
  // Lọc theo giá dựa trên biến thể
  if (filter.minPrice || filter.maxPrice) {
    and.push({
      variants: {
        some: {
          price: {
            gte: filter.minPrice ?? 0,
            lte: filter.maxPrice ?? 99999999,
          },
        },
      },
    });
  }
  if (and.length) where.AND = and;

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    filter.sort === "ban-chay"
      ? { soldCount: "desc" }
      : filter.sort === "danh-gia"
        ? { rating: "desc" }
        : { createdAt: "desc" };

  const page = Math.max(1, filter.page ?? 1);

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        brand: { select: { name: true, slug: true } },
        variants: { orderBy: { price: "asc" } },
      },
    }),
    prisma.product.count({ where }),
  ]);

  // Sắp xếp theo giá min cần xử lý sau khi lấy biến thể
  let result = items;
  if (filter.sort === "gia-tang" || filter.sort === "gia-giam") {
    result = [...items].sort((a, b) => {
      const pa = a.variants[0]?.price ?? 0;
      const pb = b.variants[0]?.price ?? 0;
      return filter.sort === "gia-tang" ? pa - pb : pb - pa;
    });
  }

  return {
    items: result,
    total,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.ceil(total / PAGE_SIZE),
  };
}

export type ProductListItem = Awaited<
  ReturnType<typeof getProducts>
>["items"][number];

/** Chi tiết 1 sản phẩm theo slug. */
export async function getProductBySlug(slug: string) {
  return prisma.product.findUnique({
    where: { slug },
    include: {
      brand: true,
      categories: true,
      variants: { orderBy: { price: "asc" } },
      reviews: {
        include: { user: { select: { name: true, image: true } } },
        orderBy: { createdAt: "desc" },
        take: 20,
      },
    },
  });
}

export type ProductDetail = NonNullable<
  Awaited<ReturnType<typeof getProductBySlug>>
>;

/** Sản phẩm nổi bật cho trang chủ. */
export async function getFeaturedProducts(take = 8) {
  return prisma.product.findMany({
    where: { isActive: true, isFeatured: true },
    take,
    orderBy: { soldCount: "desc" },
    include: {
      brand: { select: { name: true, slug: true } },
      variants: { orderBy: { price: "asc" } },
    },
  });
}

/** Sản phẩm bán chạy. */
export async function getBestSellers(take = 8) {
  return prisma.product.findMany({
    where: { isActive: true },
    take,
    orderBy: { soldCount: "desc" },
    include: {
      brand: { select: { name: true, slug: true } },
      variants: { orderBy: { price: "asc" } },
    },
  });
}

/** Gợi ý "thường mua kèm" — cùng loài, khác sản phẩm hiện tại. */
export async function getRelatedProducts(
  productId: string,
  species: Species[],
  take = 4,
) {
  return prisma.product.findMany({
    where: {
      isActive: true,
      id: { not: productId },
      species: { hasSome: species },
    },
    take,
    orderBy: { soldCount: "desc" },
    include: {
      brand: { select: { name: true, slug: true } },
      variants: { orderBy: { price: "asc" } },
    },
  });
}

/** Danh sách thương hiệu (cho bộ lọc). */
export async function getBrands() {
  return prisma.brand.findMany({ orderBy: { name: "asc" } });
}

/**
 * Gợi ý sản phẩm phù hợp cho 1 thú cưng: đúng loài, đúng giai đoạn sống,
 * và phù hợp khoảng cân nặng (nếu sản phẩm có quy định).
 */
export async function getRecommendedProducts(
  species: Species,
  stage: LifeStage,
  weightKg: number | null,
  take = 4,
) {
  const where: Prisma.ProductWhereInput = {
    isActive: true,
    species: { has: species },
    lifeStage: { has: stage },
  };
  if (weightKg && weightKg > 0) {
    where.AND = [
      { OR: [{ minWeight: null }, { minWeight: { lte: weightKg } }] },
      { OR: [{ maxWeight: null }, { maxWeight: { gte: weightKg } }] },
    ];
  }
  return prisma.product.findMany({
    where,
    take,
    orderBy: { soldCount: "desc" },
    include: {
      brand: { select: { name: true, slug: true } },
      variants: { orderBy: { price: "asc" } },
    },
  });
}
