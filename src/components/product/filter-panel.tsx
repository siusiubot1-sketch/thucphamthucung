"use client";

import * as React from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SPECIES, NEEDS } from "@/lib/nav";
import { cn } from "@/lib/utils";

const STAGES = [
  { value: "PUPPY", label: "Con non" },
  { value: "ADULT", label: "Trưởng thành" },
  { value: "SENIOR", label: "Già" },
];
const PRICE_RANGES = [
  { label: "Dưới 100k", min: "0", max: "100000" },
  { label: "100k - 300k", min: "100000", max: "300000" },
  { label: "300k - 600k", min: "300000", max: "600000" },
  { label: "Trên 600k", min: "600000", max: "" },
];
const RATINGS = [5, 4, 3];

interface Brand {
  slug: string;
  name: string;
}

/** Bộ lọc sản phẩm — cập nhật URL searchParams. Dùng cả desktop & trong sheet mobile. */
function FilterContent({ brands }: { brands: Brand[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function setParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === null || params.get(key) === value) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  }

  function setPrice(min: string, max: string) {
    const params = new URLSearchParams(searchParams.toString());
    const active = params.get("gia-min") === min && params.get("gia-max") === max;
    if (active) {
      params.delete("gia-min");
      params.delete("gia-max");
    } else {
      params.set("gia-min", min);
      if (max) params.set("gia-max", max);
      else params.delete("gia-max");
    }
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  }

  const loai = searchParams.get("loai");
  const nhuCau = searchParams.get("nhu-cau");
  const brand = searchParams.get("brand");
  const stage = searchParams.get("stage");
  const rating = searchParams.get("rating");
  const giaMin = searchParams.get("gia-min");
  const giaMax = searchParams.get("gia-max");

  return (
    <Accordion
      type="multiple"
      defaultValue={["loai", "nhu-cau", "gia", "brand"]}
      className="w-full"
    >
      <AccordionItem value="loai">
        <AccordionTrigger>Loài thú cưng</AccordionTrigger>
        <AccordionContent>
          <div className="flex flex-wrap gap-2">
            {SPECIES.map((s) => (
              <FilterChip
                key={s.slug}
                active={loai === s.slug}
                onClick={() => setParam("loai", s.slug)}
              >
                {s.emoji} {s.label}
              </FilterChip>
            ))}
          </div>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="nhu-cau">
        <AccordionTrigger>Nhu cầu</AccordionTrigger>
        <AccordionContent>
          <div className="flex flex-wrap gap-2">
            {NEEDS.map((n) => (
              <FilterChip
                key={n.slug}
                active={nhuCau === n.slug}
                onClick={() => setParam("nhu-cau", n.slug)}
              >
                {n.label}
              </FilterChip>
            ))}
          </div>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="gia">
        <AccordionTrigger>Khoảng giá</AccordionTrigger>
        <AccordionContent>
          <div className="flex flex-col gap-2">
            {PRICE_RANGES.map((p) => (
              <FilterChip
                key={p.label}
                active={giaMin === p.min && (giaMax ?? "") === p.max}
                onClick={() => setPrice(p.min, p.max)}
                className="justify-start"
              >
                {p.label}
              </FilterChip>
            ))}
          </div>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="brand">
        <AccordionTrigger>Thương hiệu</AccordionTrigger>
        <AccordionContent>
          <div className="flex flex-wrap gap-2">
            {brands.map((b) => (
              <FilterChip
                key={b.slug}
                active={brand === b.slug}
                onClick={() => setParam("brand", b.slug)}
              >
                {b.name}
              </FilterChip>
            ))}
          </div>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="stage">
        <AccordionTrigger>Độ tuổi</AccordionTrigger>
        <AccordionContent>
          <div className="flex flex-wrap gap-2">
            {STAGES.map((s) => (
              <FilterChip
                key={s.value}
                active={stage === s.value}
                onClick={() => setParam("stage", s.value)}
              >
                {s.label}
              </FilterChip>
            ))}
          </div>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="rating">
        <AccordionTrigger>Đánh giá</AccordionTrigger>
        <AccordionContent>
          <div className="flex flex-wrap gap-2">
            {RATINGS.map((r) => (
              <FilterChip
                key={r}
                active={rating === String(r)}
                onClick={() => setParam("rating", String(r))}
              >
                ⭐ {r}+ sao
              </FilterChip>
            ))}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

function FilterChip({
  active,
  onClick,
  children,
  className,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "chip border text-sm transition-all",
        active
          ? "border-primary bg-primary/10 text-primary"
          : "border-border bg-card text-muted-foreground hover:border-primary/40",
        className,
      )}
    >
      {children}
    </button>
  );
}

/** Sidebar lọc (desktop). */
export function FilterSidebar({ brands }: { brands: Brand[] }) {
  return (
    <aside className="hidden w-64 shrink-0 lg:block">
      <div className="sticky top-32 rounded-3xl border border-border/60 bg-card p-5 shadow-soft">
        <h2 className="mb-2 flex items-center gap-2 font-display font-bold">
          <SlidersHorizontal className="size-4 text-primary" /> Bộ lọc
        </h2>
        <FilterContent brands={brands} />
      </div>
    </aside>
  );
}

/** Nút mở bộ lọc trong sheet (mobile). */
export function FilterSheet({
  brands,
  activeCount,
}: {
  brands: Brand[];
  activeCount: number;
}) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="lg:hidden">
          <SlidersHorizontal className="size-4" />
          Lọc
          {activeCount > 0 && (
            <Badge className="ml-1 h-5 px-1.5">{activeCount}</Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto pb-8">
        <SheetHeader>
          <SheetTitle>Bộ lọc sản phẩm</SheetTitle>
        </SheetHeader>
        <div className="px-6">
          <FilterContent brands={brands} />
        </div>
      </SheetContent>
    </Sheet>
  );
}

/** Hiển thị các filter đang áp + nút xoá. */
export function ActiveFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const entries: { key: string; label: string }[] = [];
  const loai = searchParams.get("loai");
  if (loai) {
    const s = SPECIES.find((x) => x.slug === loai);
    if (s) entries.push({ key: "loai", label: `${s.emoji} ${s.label}` });
  }
  const nhuCau = searchParams.get("nhu-cau");
  if (nhuCau) {
    const n = NEEDS.find((x) => x.slug === nhuCau);
    if (n) entries.push({ key: "nhu-cau", label: n.label });
  }
  if (searchParams.get("brand"))
    entries.push({ key: "brand", label: searchParams.get("brand")! });
  if (searchParams.get("rating"))
    entries.push({ key: "rating", label: `${searchParams.get("rating")}+ sao` });
  if (searchParams.get("gia-min"))
    entries.push({ key: "gia-min", label: "Khoảng giá" });

  function remove(key: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.delete(key);
    if (key === "gia-min") params.delete("gia-max");
    router.push(`${pathname}?${params.toString()}`);
  }

  if (!entries.length) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {entries.map((e) => (
        <button
          key={e.key}
          onClick={() => remove(e.key)}
          className="chip border border-primary/30 bg-primary/10 text-primary"
        >
          {e.label}
          <X className="size-3.5" />
        </button>
      ))}
      <button
        onClick={() => router.push(pathname)}
        className="text-sm font-medium text-muted-foreground hover:text-destructive"
      >
        Xoá tất cả
      </button>
    </div>
  );
}
