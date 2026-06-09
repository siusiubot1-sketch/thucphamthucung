/**
 * Logic tính toán giỏ hàng — TÁCH RIÊNG khỏi UI để dễ test & tái sử dụng
 * ở cả client (Zustand) lẫn server (checkout).
 */

export interface CartLine {
  /** Giá đơn vị (VND) đã chốt tại thời điểm thêm vào giỏ. */
  unitPrice: number;
  quantity: number;
  /** Sản phẩm này có thuộc gói giao định kỳ không (để áp giảm giá subscription). */
  isSubscription?: boolean;
}

export interface CartTotalsInput {
  items: CartLine[];
  /** Mã giảm giá đã áp (đã validate ở nơi khác). */
  coupon?: {
    type: "PERCENT" | "FIXED";
    value: number;
    /** Giảm tối đa (VND) với loại PERCENT. 0 = không giới hạn. */
    maxDiscount?: number;
    /** Đơn tối thiểu để áp mã. */
    minOrder?: number;
  } | null;
  /** Phí vận chuyển cơ bản (VND). */
  shippingFee?: number;
  /** Ngưỡng miễn phí ship (VND). 0 = không áp dụng. */
  freeShipThreshold?: number;
  /** % giảm cho hàng đăng ký định kỳ. */
  subscriptionDiscountPercent?: number;
}

export interface CartTotals {
  subtotal: number;
  subscriptionDiscount: number;
  couponDiscount: number;
  shipping: number;
  total: number;
  itemCount: number;
}

/** Tổng số lượng món trong giỏ. */
export function countItems(items: CartLine[]): number {
  return items.reduce((sum, i) => sum + i.quantity, 0);
}

/**
 * Tính toàn bộ giá trị giỏ hàng.
 * Thứ tự: tạm tính -> giảm subscription -> giảm theo mã -> phí ship -> tổng.
 */
export function calculateCartTotals({
  items,
  coupon = null,
  shippingFee = 0,
  freeShipThreshold = 0,
  subscriptionDiscountPercent = 0,
}: CartTotalsInput): CartTotals {
  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  // Giảm giá cho các dòng đăng ký định kỳ
  const subscriptionDiscount = Math.round(
    items
      .filter((i) => i.isSubscription)
      .reduce(
        (sum, i) =>
          sum + (i.unitPrice * i.quantity * subscriptionDiscountPercent) / 100,
        0,
      ),
  );

  const afterSubscription = subtotal - subscriptionDiscount;

  // Giảm theo mã (chỉ áp nếu đạt đơn tối thiểu)
  let couponDiscount = 0;
  if (coupon && afterSubscription >= (coupon.minOrder ?? 0)) {
    if (coupon.type === "PERCENT") {
      couponDiscount = Math.round((afterSubscription * coupon.value) / 100);
      if (coupon.maxDiscount && coupon.maxDiscount > 0) {
        couponDiscount = Math.min(couponDiscount, coupon.maxDiscount);
      }
    } else {
      couponDiscount = Math.min(coupon.value, afterSubscription);
    }
  }

  const afterCoupon = afterSubscription - couponDiscount;

  // Phí ship: miễn phí nếu đạt ngưỡng
  const shipping =
    freeShipThreshold > 0 && afterCoupon >= freeShipThreshold ? 0 : shippingFee;

  const total = Math.max(0, afterCoupon + shipping);

  return {
    subtotal,
    subscriptionDiscount,
    couponDiscount,
    shipping,
    total,
    itemCount: countItems(items),
  };
}
