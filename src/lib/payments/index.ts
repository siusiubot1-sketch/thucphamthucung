/**
 * Adapter cổng thanh toán — ĐỂ SẴN cho nhiều cổng, bật qua env.
 * Hiện hỗ trợ COD đầy đủ; Stripe & cổng VN (MoMo/VNPay/ZaloPay) để khung sẵn,
 * điền key vào .env để kích hoạt ở môi trường thật.
 */
import type { PaymentMethod } from "@prisma/client";

export interface PaymentInitResult {
  /** URL chuyển hướng tới cổng thanh toán (nếu có). null nếu thanh toán nội bộ (COD). */
  redirectUrl: string | null;
  /** Cổng đã được cấu hình env hay chưa. */
  configured: boolean;
}

/** Kiểm tra cổng đã có cấu hình env chưa. */
export function isGatewayConfigured(method: PaymentMethod): boolean {
  switch (method) {
    case "COD":
      return true;
    case "STRIPE":
      return !!process.env.STRIPE_SECRET_KEY;
    case "MOMO":
      return !!process.env.MOMO_PARTNER_CODE && !!process.env.MOMO_SECRET_KEY;
    case "VNPAY":
      return !!process.env.VNPAY_TMN_CODE && !!process.env.VNPAY_HASH_SECRET;
    case "ZALOPAY":
      return !!process.env.ZALOPAY_APP_ID && !!process.env.ZALOPAY_KEY1;
    default:
      return false;
  }
}

/**
 * Khởi tạo phiên thanh toán cho 1 đơn.
 * - COD: không cần cổng, trả null (đơn ở trạng thái chờ thu tiền khi giao).
 * - Cổng online: nếu đã cấu hình, tạo phiên & trả redirectUrl (cần điền logic gọi API
 *   thực tế của từng cổng — đã chuẩn hoá interface để dễ cắm vào).
 */
export async function initiatePayment(
  method: PaymentMethod,
  _params: { orderCode: string; amount: number },
): Promise<PaymentInitResult> {
  if (method === "COD") return { redirectUrl: null, configured: true };

  const configured = isGatewayConfigured(method);
  if (!configured) {
    // Chưa cấu hình -> xử lý như đơn chờ thanh toán nội bộ
    return { redirectUrl: null, configured: false };
  }

  // TODO: cắm logic gọi API cổng tương ứng (Stripe Checkout / MoMo / VNPay / ZaloPay)
  // và trả về URL redirect. Hiện trả null để tạo đơn ở trạng thái chờ thanh toán.
  return { redirectUrl: null, configured: true };
}

export const PAYMENT_LABELS: Record<PaymentMethod, { label: string; desc: string; emoji: string }> = {
  COD: { label: "Thanh toán khi nhận hàng (COD)", desc: "Trả tiền mặt khi nhận", emoji: "💵" },
  STRIPE: { label: "Thẻ quốc tế (Stripe)", desc: "Visa, Mastercard, JCB", emoji: "💳" },
  MOMO: { label: "Ví MoMo", desc: "Quét mã QR MoMo", emoji: "📱" },
  VNPAY: { label: "VNPay", desc: "ATM nội địa / QR", emoji: "🏦" },
  ZALOPAY: { label: "ZaloPay", desc: "Ví ZaloPay", emoji: "💙" },
};
