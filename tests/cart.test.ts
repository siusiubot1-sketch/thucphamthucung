import { describe, it, expect } from "vitest";
import { calculateCartTotals, countItems } from "@/lib/cart";

describe("calculateCartTotals — tính tổng giỏ hàng", () => {
  it("tính tạm tính & tổng số lượng đúng", () => {
    const r = calculateCartTotals({
      items: [
        { unitPrice: 100000, quantity: 2 },
        { unitPrice: 50000, quantity: 1 },
      ],
    });
    expect(r.subtotal).toBe(250000);
    expect(r.itemCount).toBe(3);
    expect(r.total).toBe(250000);
  });

  it("countItems cộng đúng số lượng", () => {
    expect(countItems([{ unitPrice: 1, quantity: 3 }, { unitPrice: 1, quantity: 4 }])).toBe(7);
  });

  it("áp phí ship khi dưới ngưỡng miễn phí", () => {
    const r = calculateCartTotals({
      items: [{ unitPrice: 100000, quantity: 1 }],
      shippingFee: 30000,
      freeShipThreshold: 300000,
    });
    expect(r.shipping).toBe(30000);
    expect(r.total).toBe(130000);
  });

  it("miễn phí ship khi đạt ngưỡng", () => {
    const r = calculateCartTotals({
      items: [{ unitPrice: 300000, quantity: 1 }],
      shippingFee: 30000,
      freeShipThreshold: 300000,
    });
    expect(r.shipping).toBe(0);
    expect(r.total).toBe(300000);
  });

  it("giảm giá theo % có giới hạn maxDiscount", () => {
    const r = calculateCartTotals({
      items: [{ unitPrice: 1000000, quantity: 1 }],
      coupon: { type: "PERCENT", value: 20, maxDiscount: 100000 },
    });
    // 20% của 1.000.000 = 200.000 nhưng bị chặn ở 100.000
    expect(r.couponDiscount).toBe(100000);
    expect(r.total).toBe(900000);
  });

  it("giảm giá cố định (FIXED) không vượt quá tạm tính", () => {
    const r = calculateCartTotals({
      items: [{ unitPrice: 50000, quantity: 1 }],
      coupon: { type: "FIXED", value: 80000 },
    });
    expect(r.couponDiscount).toBe(50000);
    expect(r.total).toBe(0);
  });

  it("không áp mã khi chưa đạt đơn tối thiểu", () => {
    const r = calculateCartTotals({
      items: [{ unitPrice: 100000, quantity: 1 }],
      coupon: { type: "FIXED", value: 50000, minOrder: 200000 },
    });
    expect(r.couponDiscount).toBe(0);
    expect(r.total).toBe(100000);
  });

  it("giảm giá subscription áp trước rồi mới tới mã giảm giá", () => {
    const r = calculateCartTotals({
      items: [{ unitPrice: 200000, quantity: 1, isSubscription: true }],
      subscriptionDiscountPercent: 10,
      coupon: { type: "PERCENT", value: 10 },
    });
    expect(r.subscriptionDiscount).toBe(20000); // 10% của 200k
    // sau subscription còn 180k -> mã 10% = 18k
    expect(r.couponDiscount).toBe(18000);
    expect(r.total).toBe(162000);
  });

  it("tổng không bao giờ âm", () => {
    const r = calculateCartTotals({
      items: [{ unitPrice: 10000, quantity: 1 }],
      coupon: { type: "FIXED", value: 999999 },
    });
    expect(r.total).toBe(0);
  });
});
