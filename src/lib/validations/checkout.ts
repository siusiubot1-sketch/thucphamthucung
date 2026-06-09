import { z } from "zod";

export const addressSchema = z.object({
  fullName: z.string().min(2, "Vui lòng nhập họ tên").max(60),
  phone: z
    .string()
    .regex(/^0\d{9}$/, "Số điện thoại không hợp lệ (VD: 0901234567)"),
  province: z.string().min(1, "Chọn tỉnh/thành"),
  district: z.string().min(1, "Chọn quận/huyện"),
  ward: z.string().min(1, "Chọn phường/xã"),
  street: z.string().min(3, "Nhập địa chỉ chi tiết").max(200),
  note: z.string().max(200).optional().or(z.literal("")),
  isDefault: z.boolean().optional(),
});

export type AddressInput = z.infer<typeof addressSchema>;

export const PAYMENT_METHODS = [
  "COD",
  "STRIPE",
  "MOMO",
  "VNPAY",
  "ZALOPAY",
] as const;

// Dòng hàng gửi lên server khi đặt đơn (server sẽ tự lấy giá thật từ DB)
export const checkoutItemSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(99),
  isSubscription: z.boolean().optional(),
});

export const createOrderSchema = z.object({
  items: z.array(checkoutItemSchema).min(1, "Giỏ hàng trống"),
  addressId: z.string().min(1, "Vui lòng chọn địa chỉ giao hàng"),
  paymentMethod: z.enum(PAYMENT_METHODS),
  couponCode: z.string().optional().nullable(),
  note: z.string().max(300).optional().or(z.literal("")),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
