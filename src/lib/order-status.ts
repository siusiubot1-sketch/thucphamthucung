import type { OrderStatus } from "@prisma/client";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Chờ xác nhận",
  CONFIRMED: "Đã xác nhận",
  PACKING: "Đang đóng gói",
  SHIPPING: "Đang giao",
  COMPLETED: "Hoàn tất",
  CANCELLED: "Đã huỷ",
  REFUNDED: "Đã hoàn tiền",
};

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  PENDING: "bg-accent/40 text-accent-foreground",
  CONFIRMED: "bg-primary/15 text-primary",
  PACKING: "bg-primary/15 text-primary",
  SHIPPING: "bg-secondary/20 text-secondary-foreground",
  COMPLETED: "bg-success/15 text-success",
  CANCELLED: "bg-destructive/12 text-destructive",
  REFUNDED: "bg-muted text-muted-foreground",
};

/** Các bước trạng thái chính của một đơn (để vẽ timeline theo dõi). */
export const ORDER_FLOW: { status: OrderStatus; label: string; emoji: string }[] = [
  { status: "PENDING", label: "Chờ xác nhận", emoji: "📝" },
  { status: "CONFIRMED", label: "Đã xác nhận", emoji: "✅" },
  { status: "PACKING", label: "Đóng gói", emoji: "📦" },
  { status: "SHIPPING", label: "Đang giao", emoji: "🚚" },
  { status: "COMPLETED", label: "Hoàn tất", emoji: "🎉" },
];

/** Vị trí (index) của trạng thái hiện tại trong luồng. */
export function flowIndex(status: OrderStatus): number {
  return ORDER_FLOW.findIndex((s) => s.status === status);
}
