import type { SubscriptionInterval } from "@prisma/client";

/** Số ngày tương ứng mỗi chu kỳ. */
export const INTERVAL_DAYS: Record<SubscriptionInterval, number> = {
  WEEK_2: 14,
  WEEK_4: 28,
  WEEK_6: 42,
};

export const INTERVAL_LABELS: Record<SubscriptionInterval, string> = {
  WEEK_2: "Mỗi 2 tuần",
  WEEK_4: "Mỗi 4 tuần",
  WEEK_6: "Mỗi 6 tuần",
};

export const INTERVAL_VALUES: SubscriptionInterval[] = [
  "WEEK_2",
  "WEEK_4",
  "WEEK_6",
];

/** Tính ngày giao kế tiếp từ một mốc. */
export function addInterval(from: Date, interval: SubscriptionInterval): Date {
  const d = new Date(from);
  d.setDate(d.getDate() + INTERVAL_DAYS[interval]);
  return d;
}
