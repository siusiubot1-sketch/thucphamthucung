"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/product/star-rating";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { WishlistButton } from "@/components/product/wishlist-button";
import { formatVND, discountPercent, formatNumber } from "@/lib/format";
import type { ProductCardData } from "@/lib/product-helpers";

/** Thẻ sản phẩm — hover nâng nhẹ, ảnh zoom, nút thêm giỏ & yêu thích. */
export function ProductCard({
  product,
  wished = false,
  index = 0,
}: {
  product: ProductCardData;
  wished?: boolean;
  index?: number;
}) {
  const discount = product.compareAtPrice
    ? discountPercent(product.compareAtPrice, product.minPrice)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.3) }}
    >
      <Card className="group relative h-full overflow-hidden border-border/60 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-soft-lg">
        <div className="absolute right-3 top-3 z-10">
          <WishlistButton productId={product.id} initialWished={wished} />
        </div>

        <Link href={`/san-pham/${product.slug}`} className="block">
          <div className="relative aspect-square overflow-hidden bg-muted/40">
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width:768px) 50vw, 25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-110"
            />
            {discount > 0 && (
              <Badge
                variant="destructive"
                className="absolute left-3 top-3 shadow-soft"
              >
                -{discount}%
              </Badge>
            )}
            {product.cheapestVariant &&
              product.cheapestVariant.stock <= 0 && (
                <div className="absolute inset-0 grid place-items-center bg-background/60 backdrop-blur-sm">
                  <Badge variant="outline" className="bg-card">
                    Tạm hết hàng
                  </Badge>
                </div>
              )}
          </div>

          <div className="flex flex-col gap-1.5 p-4">
            {product.brandName && (
              <span className="text-xs font-medium text-muted-foreground">
                {product.brandName}
              </span>
            )}
            <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug transition-colors group-hover:text-primary">
              {product.name}
            </h3>

            <div className="flex items-center gap-2">
              <StarRating value={product.rating} />
              <span className="text-xs text-muted-foreground">
                Đã bán {formatNumber(product.soldCount)}
              </span>
            </div>

            <div className="mt-1 flex items-end gap-2">
              <span className="font-display text-lg font-extrabold text-primary">
                {formatVND(product.minPrice)}
              </span>
              {discount > 0 && product.compareAtPrice && (
                <span className="text-sm text-muted-foreground line-through">
                  {formatVND(product.compareAtPrice)}
                </span>
              )}
            </div>
          </div>
        </Link>

        <div className="px-4 pb-4">
          {product.cheapestVariant && (
            <AddToCartButton
              variant="soft"
              size="sm"
              className="w-full"
              item={{
                variantId: product.cheapestVariant.id,
                productId: product.id,
                name: product.name,
                variantLabel: product.cheapestVariant.name,
                image: product.image,
                slug: product.slug,
                unitPrice: product.cheapestVariant.price,
                maxStock: product.cheapestVariant.stock,
              }}
            />
          )}
        </div>
      </Card>
    </motion.div>
  );
}

/** Lưới sản phẩm chuẩn. */
export function ProductGrid({
  products,
  wishedIds = [],
}: {
  products: ProductCardData[];
  wishedIds?: string[];
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p, i) => (
        <ProductCard
          key={p.id}
          product={p}
          index={i}
          wished={wishedIds.includes(p.id)}
        />
      ))}
    </div>
  );
}
