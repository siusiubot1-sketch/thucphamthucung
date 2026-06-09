import type { Species } from "@prisma/client";

/** Dạng dữ liệu gọn (serializable) để truyền cho ProductCard ở client. */
export interface ProductCardData {
  id: string;
  slug: string;
  name: string;
  image: string;
  brandName: string | null;
  rating: number;
  reviewCount: number;
  soldCount: number;
  minPrice: number;
  compareAtPrice: number | null;
  species: Species[];
  cheapestVariant: {
    id: string;
    name: string;
    sku: string;
    price: number;
    stock: number;
  } | null;
}

interface MappableProduct {
  id: string;
  slug: string;
  name: string;
  images: string[];
  rating: number;
  reviewCount: number;
  soldCount: number;
  species: Species[];
  brand?: { name: string } | null;
  variants: {
    id: string;
    name: string;
    sku: string;
    price: number;
    compareAtPrice: number | null;
    stock: number;
  }[];
}

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=800&q=80";

/** Chuyển Product (Prisma) -> dữ liệu thẻ sản phẩm. */
export function toCardData(p: MappableProduct): ProductCardData {
  // Biến thể đã sort theo giá tăng dần -> phần tử đầu là rẻ nhất
  const cheapest = p.variants[0] ?? null;
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    image: p.images[0] ?? FALLBACK_IMG,
    brandName: p.brand?.name ?? null,
    rating: p.rating,
    reviewCount: p.reviewCount,
    soldCount: p.soldCount,
    minPrice: cheapest?.price ?? 0,
    compareAtPrice: cheapest?.compareAtPrice ?? null,
    species: p.species,
    cheapestVariant: cheapest
      ? {
          id: cheapest.id,
          name: cheapest.name,
          sku: cheapest.sku,
          price: cheapest.price,
          stock: cheapest.stock,
        }
      : null,
  };
}
