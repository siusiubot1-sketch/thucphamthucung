"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { ArrowUpDown } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const OPTIONS = [
  { value: "moi", label: "Mới nhất" },
  { value: "ban-chay", label: "Bán chạy" },
  { value: "gia-tang", label: "Giá: thấp → cao" },
  { value: "gia-giam", label: "Giá: cao → thấp" },
  { value: "danh-gia", label: "Đánh giá cao" },
];

export function SortSelect({ current }: { current?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function onChange(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort", value);
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <Select value={current ?? "moi"} onValueChange={onChange}>
      <SelectTrigger className="h-10 w-[180px] rounded-full">
        <span className="flex items-center gap-2">
          <ArrowUpDown className="size-4 text-muted-foreground" />
          <SelectValue placeholder="Sắp xếp" />
        </span>
      </SelectTrigger>
      <SelectContent>
        {OPTIONS.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
