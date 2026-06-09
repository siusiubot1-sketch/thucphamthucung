/** Tiện ích định dạng tiếng Việt: tiền VND, ngày tháng, số. */

/** Định dạng số tiền sang VND, ví dụ: 125000 -> "125.000₫". */
export function formatVND(amount: number): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Định dạng số có dấu phân tách hàng nghìn kiểu VN. */
export function formatNumber(n: number): string {
  return new Intl.NumberFormat("vi-VN").format(n);
}

/** Định dạng ngày kiểu Việt Nam: 09/06/2026. */
export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}

/** Phần trăm giảm giá giữa giá gốc và giá bán. */
export function discountPercent(original: number, sale: number): number {
  if (original <= 0 || sale >= original) return 0;
  return Math.round(((original - sale) / original) * 100);
}

/** Rút gọn chuỗi dài thành dạng "abc…". */
export function truncate(text: string, max = 80): string {
  return text.length > max ? text.slice(0, max).trimEnd() + "…" : text;
}
